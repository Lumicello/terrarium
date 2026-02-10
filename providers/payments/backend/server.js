const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Database = require('better-sqlite3');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3005;
const HOST = process.env.HOST || '0.0.0.0';
const JWT_SECRET = process.env.JWT_SECRET || 'terrarium-payments-secret-dev';

// Database setup
const dbPath = path.join(__dirname, '../state/payments.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    business_name TEXT,
    verified BOOLEAN DEFAULT 0,
    verification_code TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS api_keys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    key_prefix TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    mode TEXT NOT NULL, -- 'test' or 'live'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS webhooks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    url TEXT NOT NULL,
    events TEXT NOT NULL,
    enabled BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Helper: Auth middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const session = db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > datetime("now")').get(token);
    
    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    req.userId = payload.userId;
    req.user = db.prepare('SELECT id, email, business_name, verified FROM users WHERE id = ?').get(payload.userId);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Helper: Generate verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper: Generate API key
const generateApiKey = (mode) => {
  const prefix = mode === 'live' ? 'sk_live_' : 'sk_test_';
  const randomPart = require('crypto').randomBytes(24).toString('hex');
  return `${prefix}${randomPart}`;
};

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// POST /api/signup - Create new account
app.post('/api/signup', async (req, res) => {
  const { email, password, businessName } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Check if user exists
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existingUser) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  const userId = uuidv4();
  const verificationCode = generateVerificationCode();

  try {
    db.prepare(`
      INSERT INTO users (id, email, password_hash, business_name, verification_code)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, email, passwordHash, businessName || null, verificationCode);

    res.json({
      success: true,
      userId,
      message: 'Verification code sent to email',
      verificationCode: verificationCode // Only for testing!
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/verify - Verify account with code
app.post('/api/verify', (req, res) => {
  const { email, code } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ? AND verification_code = ?').get(email, code);
  
  if (!user) {
    return res.status(400).json({ error: 'Invalid verification code' });
  }

  db.prepare('UPDATE users SET verified = 1, verification_code = NULL WHERE id = ?').run(user.id);

  // Create session
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const sessionId = uuidv4();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(sessionId, user.id, token, expiresAt);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      businessName: user.business_name
    }
  });
});

// POST /api/login - Authenticate existing user
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (!user.verified) {
    return res.status(403).json({ error: 'Account not verified' });
  }

  // Create session
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const sessionId = uuidv4();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(sessionId, user.id, token, expiresAt);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      businessName: user.business_name
    }
  });
});

// GET /api/user - Get current user
app.get('/api/user', authenticate, (req, res) => {
  res.json(req.user);
});

// GET /api/keys - List API keys
app.get('/api/keys', authenticate, (req, res) => {
  const keys = db.prepare(`
    SELECT id, name, key_prefix, mode, created_at
    FROM api_keys
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(req.userId);

  res.json({ keys });
});

// POST /api/keys - Create API key
app.post('/api/keys', authenticate, async (req, res) => {
  const { name, mode } = req.body;

  if (!name || !mode || !['test', 'live'].includes(mode)) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }

  const apiKey = generateApiKey(mode);
  const keyPrefix = apiKey.substring(0, 12) + '...';
  const keyHash = await bcrypt.hash(apiKey, 10);
  const keyId = uuidv4();

  db.prepare(`
    INSERT INTO api_keys (id, user_id, key_prefix, key_hash, name, mode)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(keyId, req.userId, keyPrefix, keyHash, name, mode);

  res.json({
    success: true,
    key: {
      id: keyId,
      name,
      mode,
      key: apiKey // Return full key only on creation
    }
  });
});

// Test endpoint: Reset database
app.post('/api/test/reset', (req, res) => {
  db.exec(`
    DELETE FROM webhooks;
    DELETE FROM api_keys;
    DELETE FROM sessions;
    DELETE FROM users;
  `);
  res.json({ success: true, message: 'Database reset' });
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`\n🌿 Terrarium Payments Provider`);
  console.log(`   Running on: http://${HOST}:${PORT}`);
  console.log(`   Database: ${dbPath}`);
  console.log(`   Ready for testing!\n`);
});

module.exports = app;

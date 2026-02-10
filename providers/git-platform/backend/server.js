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
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'terrarium-gh-secret-dev';

// Database setup
const dbPath = path.join(__dirname, '../state/git-platform.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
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

  CREATE TABLE IF NOT EXISTS ssh_keys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    key_data TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS repositories (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    private BOOLEAN DEFAULT 0,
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
    req.user = db.prepare('SELECT id, username, email, verified FROM users WHERE id = ?').get(payload.userId);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Helper: Generate verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper: Generate SSH key fingerprint (simplified)
const generateFingerprint = (keyData) => {
  const crypto = require('crypto');
  return crypto.createHash('md5').update(keyData).digest('hex')
    .match(/.{1,2}/g).join(':');
};

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// POST /api/signup - Create new account
app.post('/api/signup', async (req, res) => {
  const { email, password, username } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Check if user exists
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
  if (existingUser) {
    return res.status(409).json({ error: 'Email or username already exists' });
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  const userId = uuidv4();
  const verificationCode = generateVerificationCode();

  try {
    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, verification_code)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, username, email, passwordHash, verificationCode);

    // Simulate email delivery (expose code via window for testing)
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
      username: user.username,
      email: user.email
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
      username: user.username,
      email: user.email
    }
  });
});

// GET /api/user - Get current user
app.get('/api/user', authenticate, (req, res) => {
  res.json(req.user);
});

// GET /api/user/keys - List SSH keys
app.get('/api/user/keys', authenticate, (req, res) => {
  const keys = db.prepare(`
    SELECT id, title, fingerprint, created_at
    FROM ssh_keys
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(req.userId);

  res.json({ keys });
});

// POST /api/user/keys - Add SSH key
app.post('/api/user/keys', authenticate, (req, res) => {
  const { title, key } = req.body;

  if (!title || !key) {
    return res.status(400).json({ error: 'Missing title or key' });
  }

  // Basic validation (real implementation would parse SSH key format)
  if (!key.startsWith('ssh-')) {
    return res.status(400).json({ error: 'Invalid SSH key format' });
  }

  const keyId = uuidv4();
  const fingerprint = generateFingerprint(key);

  db.prepare(`
    INSERT INTO ssh_keys (id, user_id, title, key_data, fingerprint)
    VALUES (?, ?, ?, ?, ?)
  `).run(keyId, req.userId, title, key, fingerprint);

  res.json({
    success: true,
    key: {
      id: keyId,
      title,
      fingerprint
    }
  });
});

// DELETE /api/user/keys/:keyId - Delete SSH key
app.delete('/api/user/keys/:keyId', authenticate, (req, res) => {
  const { keyId } = req.params;

  const result = db.prepare('DELETE FROM ssh_keys WHERE id = ? AND user_id = ?')
    .run(keyId, req.userId);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Key not found' });
  }

  res.json({ success: true });
});

// GET /api/repositories - List user repositories
app.get('/api/repositories', authenticate, (req, res) => {
  const repos = db.prepare(`
    SELECT id, name, description, private, created_at
    FROM repositories
    WHERE user_id = ?
    ORDER BY created_at DESC
  `).all(req.userId);

  res.json({ repositories: repos });
});

// POST /api/repositories - Create new repository
app.post('/api/repositories', authenticate, (req, res) => {
  const { name, description, private: isPrivate } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Repository name required' });
  }

  const repoId = uuidv4();

  db.prepare(`
    INSERT INTO repositories (id, user_id, name, description, private)
    VALUES (?, ?, ?, ?, ?)
  `).run(repoId, req.userId, name, description || '', isPrivate ? 1 : 0);

  res.json({
    success: true,
    repository: {
      id: repoId,
      name,
      description,
      private: isPrivate || false
    }
  });
});

// Test endpoint: Reset database
app.post('/api/test/reset', (req, res) => {
  db.exec(`
    DELETE FROM repositories;
    DELETE FROM ssh_keys;
    DELETE FROM sessions;
    DELETE FROM users;
  `);
  res.json({ success: true, message: 'Database reset' });
});

// Start server
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`\n🌿 Terrarium Git Platform Provider`);
  console.log(`   Running on: http://${HOST}:${PORT}`);
  console.log(`   Database: ${dbPath}`);
  console.log(`   Ready for testing!\n`);
});

module.exports = app;

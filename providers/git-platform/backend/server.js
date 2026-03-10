const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Database = require('better-sqlite3');
const path = require('path');
const { sendEmail } = require('./email-service');
const { setup2FA, validate2FA, generateRecoveryCodes, hashRecoveryCode } = require('./twofa-service');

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
    verification_token TEXT,
    verification_token_expires DATETIME,
    reset_token TEXT,
    reset_token_expires DATETIME,
    twofa_secret TEXT,
    twofa_enabled BOOLEAN DEFAULT 0,
    recovery_codes TEXT,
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

// Helper: Generate verification token
const generateVerificationToken = () => {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
};

// Helper: Get base URL for email links
const getBaseUrl = () => {
  return process.env.TERRARIUM_BASE_URL || 'http://100.103.135.11:3002';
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
  const verificationToken = generateVerificationToken();
  const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

  try {
    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, verification_token, verification_token_expires)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, username, email, passwordHash, verificationToken, tokenExpires);

    // Send verification email
    const verifyUrl = `${getBaseUrl()}/verify-email?token=${verificationToken}`;
    await sendEmail(email, 'verifyEmail', {
      username,
      verifyUrl
    });

    res.json({
      success: true,
      userId,
      message: 'Verification email sent. Please check your inbox.',
      // For testing/development: include token in response
      ...(process.env.NODE_ENV === 'development' && { verificationToken })
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/verify-email - Verify account with token
app.post('/api/verify-email', (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Verification token required' });
  }

  const user = db.prepare(`
    SELECT * FROM users 
    WHERE verification_token = ? 
      AND verification_token_expires > datetime('now')
  `).get(token);
  
  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired verification token' });
  }

  db.prepare(`
    UPDATE users 
    SET verified = 1, 
        verification_token = NULL, 
        verification_token_expires = NULL 
    WHERE id = ?
  `).run(user.id);

  // Create session
  const sessionToken = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const sessionId = uuidv4();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(sessionId, user.id, sessionToken, expiresAt);

  res.json({
    success: true,
    token: sessionToken,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      verified: true
    }
  });
});

// POST /api/login - Authenticate existing user
app.post('/api/login', async (req, res) => {
  const { email, password, twoFactorCode } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (!user.verified) {
    return res.status(403).json({ error: 'Email not verified. Please check your inbox.' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Check if 2FA is enabled
  if (user.twofa_enabled) {
    if (!twoFactorCode) {
      // First step: credentials valid, but need 2FA
      return res.json({
        success: false,
        requiresTwoFactor: true,
        message: 'Two-factor authentication required'
      });
    }

    // Verify 2FA code
    const recoveryCodes = user.recovery_codes ? JSON.parse(user.recovery_codes) : [];
    const validation = validate2FA(twoFactorCode, user.twofa_secret, recoveryCodes);

    if (!validation.success) {
      return res.status(401).json({ error: 'Invalid two-factor code' });
    }

    // If recovery code was used, remove it from the list
    if (validation.type === 'recovery' && validation.usedRecoveryCode !== null) {
      recoveryCodes.splice(validation.usedRecoveryCode, 1);
      db.prepare('UPDATE users SET recovery_codes = ? WHERE id = ?')
        .run(JSON.stringify(recoveryCodes), user.id);
    }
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

// POST /api/auth/2fa/setup - Initialize 2FA setup
app.post('/api/auth/2fa/setup', authenticate, async (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
    
    if (user.twofa_enabled) {
      return res.status(400).json({ error: 'Two-factor authentication already enabled' });
    }

    // Generate 2FA secret and QR code
    const { secret, qrCodeDataUrl, recoveryCodes, hashedRecoveryCodes } = await setup2FA(user.username);

    // Store secret temporarily (not enabled until verified)
    db.prepare('UPDATE users SET twofa_secret = ? WHERE id = ?')
      .run(secret, user.id);

    res.json({
      success: true,
      secret,
      qrCodeDataUrl,
      recoveryCodes,
      message: 'Scan the QR code with your authenticator app, then verify with a code to enable 2FA'
    });
  } catch (err) {
    console.error('2FA setup error:', err);
    res.status(500).json({ error: 'Failed to setup two-factor authentication' });
  }
});

// POST /api/auth/2fa/enable - Enable 2FA after verification
app.post('/api/auth/2fa/enable', authenticate, async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Verification code required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);

  if (user.twofa_enabled) {
    return res.status(400).json({ error: 'Two-factor authentication already enabled' });
  }

  if (!user.twofa_secret) {
    return res.status(400).json({ error: 'Please setup 2FA first' });
  }

  // Verify the code
  const validation = validate2FA(code, user.twofa_secret, []);
  
  if (!validation.success || validation.type !== 'totp') {
    return res.status(401).json({ error: 'Invalid verification code' });
  }

  // Generate and store recovery codes
  const recoveryCodes = generateRecoveryCodes();
  const hashedCodes = recoveryCodes.map(code => hashRecoveryCode(code));

  db.prepare(`
    UPDATE users 
    SET twofa_enabled = 1, 
        recovery_codes = ? 
    WHERE id = ?
  `).run(JSON.stringify(hashedCodes), user.id);

  // Send email notification
  await sendEmail(user.email, 'twoFactorEnabled', {
    username: user.username,
    recoveryCodes
  });

  res.json({
    success: true,
    recoveryCodes,
    message: 'Two-factor authentication enabled successfully. Save your recovery codes!'
  });
});

// POST /api/auth/2fa/disable - Disable 2FA
app.post('/api/auth/2fa/disable', authenticate, async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: 'Password required to disable 2FA' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);

  if (!user.twofa_enabled) {
    return res.status(400).json({ error: 'Two-factor authentication not enabled' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  db.prepare(`
    UPDATE users 
    SET twofa_enabled = 0, 
        twofa_secret = NULL, 
        recovery_codes = NULL 
    WHERE id = ?
  `).run(user.id);

  res.json({
    success: true,
    message: 'Two-factor authentication disabled'
  });
});

// POST /api/auth/2fa/regenerate-codes - Generate new recovery codes
app.post('/api/auth/2fa/regenerate-codes', authenticate, async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: 'Password required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);

  if (!user.twofa_enabled) {
    return res.status(400).json({ error: 'Two-factor authentication not enabled' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  const recoveryCodes = generateRecoveryCodes();
  const hashedCodes = recoveryCodes.map(code => hashRecoveryCode(code));

  db.prepare('UPDATE users SET recovery_codes = ? WHERE id = ?')
    .run(JSON.stringify(hashedCodes), user.id);

  res.json({
    success: true,
    recoveryCodes,
    message: 'Recovery codes regenerated. Previous codes are now invalid.'
  });
});

// POST /api/auth/reset-password/request - Request password reset
app.post('/api/auth/reset-password/request', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  // Always return success even if user doesn't exist (security best practice)
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been sent.'
    });
  }

  const resetToken = generateVerificationToken();
  const tokenExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

  db.prepare(`
    UPDATE users 
    SET reset_token = ?, 
        reset_token_expires = ? 
    WHERE id = ?
  `).run(resetToken, tokenExpires, user.id);

  const resetUrl = `${getBaseUrl()}/reset-password?token=${resetToken}`;
  await sendEmail(user.email, 'resetPassword', {
    username: user.username,
    resetUrl
  });

  res.json({
    success: true,
    message: 'If an account exists with that email, a password reset link has been sent.',
    // For testing/development
    ...(process.env.NODE_ENV === 'development' && { resetToken })
  });
});

// POST /api/auth/reset-password/confirm - Confirm password reset
app.post('/api/auth/reset-password/confirm', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password required' });
  }

  const user = db.prepare(`
    SELECT * FROM users 
    WHERE reset_token = ? 
      AND reset_token_expires > datetime('now')
  `).get(token);

  if (!user) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  db.prepare(`
    UPDATE users 
    SET password_hash = ?,
        reset_token = NULL,
        reset_token_expires = NULL
    WHERE id = ?
  `).run(passwordHash, user.id);

  res.json({
    success: true,
    message: 'Password reset successfully'
  });
});

// GET /api/user - Get current user
app.get('/api/user', authenticate, (req, res) => {
  const user = db.prepare(`
    SELECT id, username, email, verified, twofa_enabled, created_at
    FROM users
    WHERE id = ?
  `).get(req.userId);

  res.json(user);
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

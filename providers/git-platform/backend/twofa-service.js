/**
 * Two-Factor Authentication (2FA) Service
 * 
 * Implements TOTP-based 2FA using speakeasy:
 * - Secret generation
 * - QR code generation for authenticator apps
 * - Token verification
 * - Recovery code generation and validation
 */

const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Generate a new 2FA secret for a user
 * @param {string} username - User's username
 * @param {string} issuer - Issuer name (e.g., "Terrarium Git Platform")
 * @returns {object} Secret data with base32 encoding
 */
function generateSecret(username, issuer = 'Terrarium Git Platform') {
  const secret = speakeasy.generateSecret({
    name: `${issuer} (${username})`,
    issuer: issuer,
    length: 32
  });

  return {
    secret: secret.base32,
    otpauthUrl: secret.otpauth_url
  };
}

/**
 * Generate QR code data URL for the secret
 * @param {string} otpauthUrl - OTP auth URL from generateSecret
 * @returns {Promise<string>} Data URL for QR code image
 */
async function generateQRCode(otpauthUrl) {
  try {
    return await QRCode.toDataURL(otpauthUrl);
  } catch (error) {
    console.error('QR code generation failed:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Verify a TOTP token against a secret
 * @param {string} token - 6-digit token from authenticator app
 * @param {string} secret - Base32-encoded secret
 * @param {number} window - Time window for validation (default 1 = ±30 seconds)
 * @returns {boolean} True if token is valid
 */
function verifyToken(token, secret, window = 1) {
  try {
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: window
    });
  } catch (error) {
    console.error('Token verification failed:', error);
    return false;
  }
}

/**
 * Generate recovery codes for 2FA backup
 * @param {number} count - Number of recovery codes to generate (default 10)
 * @returns {array} Array of recovery code strings
 */
function generateRecoveryCodes(count = 10) {
  const codes = [];
  for (let i = 0; i < count; i++) {
    // Generate 8-character alphanumeric code
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    // Format as XXXX-XXXX for readability
    codes.push(`${code.slice(0, 4)}-${code.slice(4)}`);
  }
  return codes;
}

/**
 * Hash a recovery code for secure storage
 * @param {string} code - Recovery code to hash
 * @returns {string} SHA256 hash of the code
 */
function hashRecoveryCode(code) {
  // Remove hyphens before hashing
  const normalized = code.replace(/-/g, '');
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

/**
 * Verify a recovery code against its hash
 * @param {string} code - Recovery code to verify
 * @param {string} hash - Stored hash to compare against
 * @returns {boolean} True if code matches hash
 */
function verifyRecoveryCode(code, hash) {
  return hashRecoveryCode(code) === hash;
}

/**
 * Setup 2FA for a user (complete flow)
 * @param {string} username - User's username
 * @param {string} issuer - Issuer name
 * @returns {Promise<object>} Setup data including secret, QR code, and recovery codes
 */
async function setup2FA(username, issuer = 'Terrarium Git Platform') {
  const { secret, otpauthUrl } = generateSecret(username, issuer);
  const qrCodeDataUrl = await generateQRCode(otpauthUrl);
  const recoveryCodes = generateRecoveryCodes();

  // Hash recovery codes for storage
  const hashedRecoveryCodes = recoveryCodes.map(code => ({
    code: code,
    hash: hashRecoveryCode(code)
  }));

  return {
    secret,
    qrCodeDataUrl,
    recoveryCodes,
    hashedRecoveryCodes: hashedRecoveryCodes.map(c => c.hash)
  };
}

/**
 * Validate a 2FA token or recovery code
 * @param {string} input - Token or recovery code
 * @param {string} secret - Base32-encoded TOTP secret
 * @param {array} recoveryCodeHashes - Array of hashed recovery codes
 * @returns {object} Validation result with success status and type
 */
function validate2FA(input, secret, recoveryCodeHashes = []) {
  // Remove spaces and hyphens from input
  const normalized = input.replace(/[\s-]/g, '');

  // Check if it's a 6-digit TOTP token
  if (/^\d{6}$/.test(normalized)) {
    const isValid = verifyToken(normalized, secret);
    return {
      success: isValid,
      type: 'totp',
      usedRecoveryCode: null
    };
  }

  // Check if it's a recovery code (8 hex chars)
  if (/^[0-9A-F]{8}$/i.test(normalized)) {
    const inputHash = hashRecoveryCode(input);
    const matchIndex = recoveryCodeHashes.findIndex(hash => hash === inputHash);
    
    if (matchIndex !== -1) {
      return {
        success: true,
        type: 'recovery',
        usedRecoveryCode: matchIndex
      };
    }
  }

  return {
    success: false,
    type: 'unknown',
    usedRecoveryCode: null
  };
}

module.exports = {
  generateSecret,
  generateQRCode,
  verifyToken,
  generateRecoveryCodes,
  hashRecoveryCode,
  verifyRecoveryCode,
  setup2FA,
  validate2FA
};

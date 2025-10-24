// backend/utils/encryption.js
const crypto = require('crypto');

const algorithm = 'aes-256-gcm';
const secretKey = process.env.ENCRYPTION_KEY; // 32 bytes
const iv = crypto.randomBytes(16);

// Encrypt sensitive data
exports.encrypt = (text) => {
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(secretKey), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  
  return {
    iv: iv.toString('hex'),
    encryptedData: encrypted,
    authTag: authTag.toString('hex')
  };
};

// Decrypt sensitive data
exports.decrypt = (encryption) => {
  const decipher = crypto.createDecipheriv(
    algorithm,
    Buffer.from(secretKey),
    Buffer.from(encryption.iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(encryption.authTag, 'hex'));
  let decrypted = decipher.update(encryption.encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

// Hash sensitive data
exports.hash = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};
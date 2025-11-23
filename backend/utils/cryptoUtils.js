const crypto = require('crypto');
const CryptoJS = require('crypto-js');

const PHONE_SECRET = process.env.PHONE_SECRET; // change this to your phone secret and  keep it in .env file
const EMAIL_SECRET = process.env.EMAIL_SECRET; // change this to your email secret and  keep it in .env file

const IV = CryptoJS.enc.Hex.parse('00000000000000000000000000000000'); // A fixed IV (not secure, but necessary for consistent output)
const algorithm = 'aes-256-ctr';
const secretKey = Buffer.from(process.env.KYC_SECRET || 'your_secret_key', 'utf-8'); // Ensure your key is a Buffer
const keyLength = 32; // Length for AES-256

if (secretKey.length !== keyLength) {
    throw new Error(`Invalid key length. Expected ${keyLength} bytes but got ${secretKey.length} bytes.`);
}

// Function to encrypt data
const encrypt = (text) => {
    if (typeof text !== 'string') {
        text = JSON.stringify(text);
    }
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
};

// Function to decrypt data
const decrypt = (hash) => {
    if (!hash) {
        return null; // Return null if no hash is provided
    }
    const parts = hash.split(':');
    if (parts.length !== 2) {
        throw new Error('Invalid encrypted data format');
    }
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = Buffer.from(parts[1], 'hex');
    const decipher = crypto.createDecipheriv(algorithm, secretKey, iv);
    const decrypted = Buffer.concat([decipher.update(encryptedText), decipher.final()]);
    return decrypted.toString('utf8');
};

// Function to encrypt email
function encryptEmail(email) {
  const encrypted = CryptoJS.AES.encrypt(
    email,
    CryptoJS.enc.Utf8.parse(EMAIL_SECRET),
    {
      iv: IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );
  return encrypted.toString();
}

// Function to decrypt email
function decryptEmail(encryptedEmail) {
  const decrypted = CryptoJS.AES.decrypt(
    encryptedEmail,
    CryptoJS.enc.Utf8.parse(EMAIL_SECRET),
    {
      iv: IV,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );
  return decrypted.toString(CryptoJS.enc.Utf8);
}

// Function to decrypt phone
function decryptPhone(encryptedPhone) {
  return CryptoJS.AES.decrypt(encryptedPhone, PHONE_SECRET).toString(CryptoJS.enc.Utf8);
}

module.exports = { 
    encrypt, 
    decrypt,
    encryptEmail, 
    decryptEmail,
    decryptPhone
};

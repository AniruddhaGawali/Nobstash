import CryptoJS from 'crypto-js';

const algorithm = 'aes';

export const encrypt = (text, salt) => {
  const key = CryptoJS.enc.Utf8.parse(salt);
  const iv = CryptoJS.lib.WordArray.random(16);

  const cipherText = CryptoJS.AES.encrypt(text, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  // Concatenate IV and ciphertext
  const ivAndCipherText = iv.concat(cipherText.ciphertext);
  return ivAndCipherText.toString(CryptoJS.enc.Base64);
};

export const decrypt = (encryptedText, salt) => {
  const key = CryptoJS.enc.Utf8.parse(salt);
  
  // Decode the base64 encoded string
  const ivAndCipherText = CryptoJS.enc.Base64.parse(encryptedText);

  // Extract IV and ciphertext
  const iv = CryptoJS.lib.WordArray.create(ivAndCipherText.words.slice(0, 4));
  const cipherText = CryptoJS.lib.WordArray.create(ivAndCipherText.words.slice(4));

  const decrypted = CryptoJS.AES.decrypt({ ciphertext: cipherText }, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  return decrypted.toString(CryptoJS.enc.Utf8);
};

export const generateSalt = (id, receiverId) => {
  const ids = [id.toString(), receiverId.toString()].sort();
  return ids.join('');
};

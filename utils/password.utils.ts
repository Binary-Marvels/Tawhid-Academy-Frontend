import CryptoJS from 'crypto-js';

function encryptPassword({
  password,
  secretKey,
}: {
  password: string;
  secretKey: any;
}) {
  if (secretKey) {
    return CryptoJS.AES.encrypt(password, secretKey).toString();
  }
  return false;
}

export default encryptPassword;

const encodeBase64Url = (value: string) => btoa(unescape(encodeURIComponent(value)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const decodeBase64Url = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');

  return decodeURIComponent(escape(atob(base64)));
};

export const encryptReferData = (data: {
  userId: string;
  referrerName: string;
}) => encodeBase64Url(`${data.userId}|${data.referrerName}`);

export const decryptReferData = (encryptedData: string) => {
  const [userId, ...nameParts] = decodeBase64Url(encryptedData).split('|');

  return {
    userId,
    referrerName: nameParts.join('|'),
  };
};

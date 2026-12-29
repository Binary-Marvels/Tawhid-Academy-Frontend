/* eslint-disable import/prefer-default-export */
 // Extract filename from URL
 export const getFileName = (url: string) => {
    const parts = url.split('/');
    const fileName = parts[parts.length - 1];
    // Remove the timestamp prefix if it exists (format: timestamp-filename)
    const cleanName = fileName.replace(/^\d+-/, '');
    return cleanName;
  };

const getCroppedImg = (
  imageSrc: string,
  pixelCrop: any,
): Promise<Blob> => new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      if (!ctx) {
        reject(new Error('No canvas context'));
        return;
      }

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height,
      );

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to convert to blob'));
          return;
        }
        resolve(blob);
      }, 'image/jpeg');
    };
    image.onerror = () => {
      reject(new Error('Image load error'));
    };
  });

export default getCroppedImg;

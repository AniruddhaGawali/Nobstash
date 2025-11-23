function validateImageAspectRatio(file, targetRatio = 16 / 9, ratio = "16:9") {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
      const width = img.width;
      const height = img.height;
      const aspectRatio = width / height;

      // Clean up the object URL
      URL.revokeObjectURL(img.src);

      console.log(aspectRatio, 4 / 1);

      if (Math.abs(aspectRatio - targetRatio) < 0.05) {
        resolve(null);
      } else {
        resolve(`Image aspect ratio must ${ratio} `);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };
  });
}

export default validateImageAspectRatio;

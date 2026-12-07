export function compressImageFile(
  file,
  { maxDimension = 720, quality = 0.82, maxInputBytes = 10 * 1024 * 1024 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Please select an image file."));
      return;
    }

    if (!file.type || !file.type.startsWith("image/")) {
      reject(new Error("Only image files (JPG, PNG, WebP) are supported."));
      return;
    }

    if (file.size > maxInputBytes) {
      reject(new Error("Image is too large. Please choose a file under 10 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid or corrupted image file."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

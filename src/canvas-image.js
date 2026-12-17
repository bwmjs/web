// Implements the raw pixel I/O used by bwm's image module.
export default function canvasImage(input, { raw: info } = {}) {
  let canvas;
  let pixels;
  const decode = async () => {
    if (pixels) return pixels;
    const bitmap = await createImageBitmap(new Blob([input]), { imageOrientation: 'none' });
    try {
      canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d');
      context.drawImage(bitmap, 0, 0);
      const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      pixels = { data, info: { width: bitmap.width, height: bitmap.height, channels: 4 } };
      return pixels;
    } finally {
      bitmap.close();
    }
  };

  const image = {
    async metadata() {
      await decode();
      return { pages: 1 };
    },
    toColourspace() { return image; },
    raw() { return image; },
    png() { return image; },
    async toBuffer({ resolveWithObject } = {}) {
      if (resolveWithObject) return decode();
      const { width, height, channels } = info;
      const output = new OffscreenCanvas(width, height);
      const context = output.getContext('2d');
      const rgba = context.createImageData(width, height);
      if (channels === 4) {
        rgba.data.set(input);
      } else {
        for (let pixel = 0; pixel < input.length; pixel++) {
          const offset = pixel * 4;
          rgba.data.fill(input[pixel], offset, offset + 3);
          rgba.data[offset + 3] = 255;
        }
      }
      context.putImageData(rgba, 0, 0);
      const blob = await output.convertToBlob({ type: 'image/png' });
      return new Uint8Array(await blob.arrayBuffer());
    },
  };
  return image;
}

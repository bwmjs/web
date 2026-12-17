import { Buffer } from 'buffer';
import { embed, extract } from 'bwm';

globalThis.Buffer = Buffer;

export async function runWatermark(action, carrier, watermark, options) {
  const input = new Uint8Array(await carrier.arrayBuffer());
  if (action === 'embed') {
    const payload = options.mode === 'image'
      ? new Uint8Array(await watermark.arrayBuffer())
      : watermark;
    const { image, wmShape } = await embed(input, payload, options);
    return { shape: wmShape, image: new Blob([image], { type: 'image/png' }) };
  }

  const result = await extract(input, options);
  if (options.mode === 'image') {
    return { image: new Blob([result], { type: 'image/png' }) };
  }
  return { text: typeof result === 'string' ? result : result.map(Number).join('') };
}

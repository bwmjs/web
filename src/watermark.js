import { Buffer } from 'buffer';
import { embed, extract } from 'bwm';

globalThis.Buffer = Buffer;

export async function runWatermark(action, carrier, watermark, options) {
  const input = new Uint8Array(await carrier.arrayBuffer());
  if (action === 'embed') {
    const payload = options.mode === 'image'
      ? new Uint8Array(await watermark.arrayBuffer())
      : watermark;
    const embedOptions = options.mode === 'text' ? { ...options, textEncoding: 'utf8' } : options;
    const { image, wmShape } = await embed(input, payload, embedOptions);
    return { shape: wmShape, image: new Blob([image], { type: 'image/png' }) };
  }

  if (options.mode === 'text') {
    if (!Number.isSafeInteger(options.wmShape) || options.wmShape < 8 || options.wmShape % 8 !== 0) {
      throw new RangeError('utf8Length');
    }
    const bits = await extract(input, { ...options, mode: 'bits' });
    const bytes = new Uint8Array(bits.length / 8);
    for (let index = 0; index < bits.length; index++) {
      if (bits[index]) bytes[index >>> 3] |= 1 << (7 - (index % 8));
    }
    try {
      return { text: new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes) };
    } catch {
      throw new Error('utf8Decode');
    }
  }

  const result = await extract(input, options);
  if (options.mode === 'image') {
    return { image: new Blob([result], { type: 'image/png' }) };
  }
  return { text: result.map(Number).join('') };
}

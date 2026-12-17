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
      throw new RangeError('UTF-8 文字水印的位数必须是 8 的正整数倍。');
    }
    const bits = await extract(input, { ...options, mode: 'bits' });
    const bytes = new Uint8Array(bits.length / 8);
    for (let index = 0; index < bits.length; index++) {
      if (bits[index]) bytes[index >>> 3] |= 1 << (7 - (index % 8));
    }
    try {
      return { text: new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes) };
    } catch {
      throw new Error('提取出的字节无法按 UTF-8 解码。请核对密码、水印位数和图片是否为嵌入后的原图。');
    }
  }

  const result = await extract(input, options);
  if (options.mode === 'image') {
    return { image: new Blob([result], { type: 'image/png' }) };
  }
  return { text: result.map(Number).join('') };
}

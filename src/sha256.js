import { Buffer } from 'buffer';
import { sha256 } from 'js-sha256';

// bwm derives its password seeds through Node's synchronous SHA-256 API.
export function createHash(algorithm) {
  if (algorithm !== 'sha256') throw new Error('Only SHA-256 is supported');
  const hash = sha256.create();
  const adapter = {
    update(value) {
      hash.update(Buffer.from(value, 'utf8'));
      return adapter;
    },
    digest() {
      return Buffer.from(hash.array());
    },
  };
  return adapter;
}

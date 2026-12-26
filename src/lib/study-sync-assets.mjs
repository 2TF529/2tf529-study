import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const assets = new Map();
export function studySyncAsset(name) {
  if (!assets.has(name)) {
    const bytes = readFileSync(resolve('public', 'js', name + '.js'));
    const fingerprint = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assets.set(name, `/js/${name}.js?v=sync-${fingerprint}`);
  }
  return assets.get(name);
}

import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const source = resolve('data');
const destination = resolve('dist', 'data');

// public/data is a local junction and Git cannot preserve it on Cloudflare's
// Linux build host. Always materialize the canonical data directory in dist.
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });

// Exclude bulk image directories. The small, tracked HSA set is copied separately.
// Chỉ copy JSON và các file index để giữ số lượng static asset < 20,000.
const assetsSegment = `${sep}assets${sep}`;
await cp(source, destination, {
  recursive: true,
  force: true,
  filter: (src) => {
    // Cho phép thư mục gốc và các thư mục không phải assets
    // Chặn bất kỳ path nào chứa /assets/ hoặc \assets\
    return !src.includes(assetsSegment) && !src.endsWith(`${sep}assets`);
  },
});

await cp(resolve(source, 'l12/tong-hop/hsa/assets'), resolve('dist/assets/hsa'), {
  recursive: true,
  filter: async path => path.endsWith('.webp') || (await stat(path)).isDirectory(),
});
console.log('Copied exam data and HSA images');

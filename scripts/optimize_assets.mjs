import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ASSETS = path.resolve(__dirname, '../public/assets');
const MANIFEST_PATH = path.join(PUBLIC_ASSETS, 'manifest.json');

// Preserve photogrammetry 1K surface textures from heavy boulder/cliff models as lightweight PBR sets
// BEFORE deleting the multi-MB 66k-102k tri .bin meshes!
const EXTRACT_TEX = [
  {
    srcDir: 'models/env/boulder_01/textures',
    destId: 'boulder_rock',
    diff: 'boulder_01_diff_1k.jpg',
    nor: 'boulder_01_nor_gl_1k.jpg',
    rough: 'boulder_01_arm_1k.jpg',
  },
  {
    srcDir: 'models/env/namaqualand_cliff_01/textures',
    destId: 'canyon_cliff_rock',
    diff: 'namaqualand_cliff_01_diff_1k.jpg',
    nor: 'namaqualand_cliff_01_nor_gl_1k.jpg',
    rough: 'namaqualand_cliff_01_arm_1k.jpg',
  },
];

for (const item of EXTRACT_TEX) {
  const srcBase = path.join(PUBLIC_ASSETS, item.srcDir);
  if (!fs.existsSync(srcBase)) continue;
  const destDir = path.join(PUBLIC_ASSETS, 'textures', item.destId);
  fs.mkdirSync(destDir, { recursive: true });
  for (const [key, fname] of [['diff', item.diff], ['nor', item.nor], ['rough', item.rough]]) {
    const src = path.join(srcBase, fname);
    const dst = path.join(destDir, `${key}.jpg`);
    if (fs.existsSync(src) && !fs.existsSync(dst)) {
      fs.copyFileSync(src, dst);
      console.log(`[extract] ${item.destId}/${key}.jpg`);
    }
  }
}

// Convert all textures/*.jpg -> 1K WebP (q=80) and remove original JPGs!
const pyScript = `
import os, glob, json
from PIL import Image

base = ${JSON.stringify(PUBLIC_ASSETS)}
tex_root = os.path.join(base, 'textures')
saved_bytes = 0
converted = 0

for jpg in sorted(glob.glob(os.path.join(tex_root, '*', '*.jpg'))):
    webp = jpg[:-4] + '.webp'
    orig_sz = os.path.getsize(jpg)
    im = Image.open(jpg)
    q = 82 if 'nor' in os.path.basename(jpg) else 78
    im.save(webp, format='WEBP', quality=q, method=4)
    new_sz = os.path.getsize(webp)
    saved_bytes += (orig_sz - new_sz)
    os.remove(jpg)
    converted += 1

print(f'[webp] Converted {converted} textures, saved {saved_bytes/1048576:.2f} MB')

# Update manifest.json to reference .webp + extracted rock sets + clean lightweight envModels
mpath = os.path.join(base, 'manifest.json')
m = json.load(open(mpath))
textures = {}
for tid in sorted(os.listdir(tex_root)):
    tdir = os.path.join(tex_root, tid)
    if not os.path.isdir(tdir): continue
    entry = {}
    for k in ('diff', 'nor', 'rough'):
        wp = os.path.join(tdir, f'{k}.webp')
        entry[k] = f'./assets/textures/{tid}/{k}.webp' if os.path.exists(wp) else None
    if any(entry.values()):
        textures[tid] = entry
m['textures'] = textures

# Keep ONLY lightweight GLTF models (<1 MB each!)
env_keep = {}
for eid in ['Barrel_01', 'Barrel_02', 'old_military_crate', 'shrub_03']:
    gp = os.path.join(base, 'models', 'env', eid, f'{eid}_1k.gltf')
    if os.path.exists(gp):
        env_keep[eid] = f'./assets/models/env/{eid}/{eid}_1k.gltf'
m['envModels'] = env_keep
json.dump(m, open(mpath, 'w'), indent=2)
print(f'[manifest] Updated with {len(textures)} WebP PBR sets and {len(env_keep)} lightweight envModels')
`;

execFileSync('python3', ['-c', pyScript], { stdio: 'inherit' });

// Remove unused / bloated models (>2 MB raw Cycles .bin files & Soldier.glb & blue industrial barrel_03)
const toRemove = [
  'models/Soldier.glb',
  'models/env/Lantern_01',
  'models/env/WoodenChair_01',
  'models/env/barrel_03',
  'models/env/boulder_01',
  'models/env/dead_tree_trunk',
  'models/env/namaqualand_cliff_01',
  'models/env/namaqualand_boulder_02',
];
for (const rel of toRemove) {
  const full = path.join(PUBLIC_ASSETS, rel);
  if (fs.existsSync(full)) {
    fs.rmSync(full, { recursive: true, force: true });
    console.log(`[clean] Removed ${rel}`);
  }
}

console.log('[done] Asset optimization complete.');

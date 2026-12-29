import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ASSETS = path.resolve(__dirname, '../public/assets');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'winnetou-rdr2-asset-fetcher/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 256) {
    console.log(`  [skip] ${path.relative(PUBLIC_ASSETS, dest)}`);
    return;
  }
  ensureDir(path.dirname(dest));
  const res = await fetch(url, { headers: { 'User-Agent': 'winnetou-rdr2-asset-fetcher/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`  [ok]   ${path.relative(PUBLIC_ASSETS, dest)} (${(buf.length / 1024).toFixed(1)} KB)`);
}

async function fetchThreeModels() {
  console.log('\n=== Three.js Official Rigged GLB Models ===');
  const models = [
    ['Horse.glb', 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Horse.glb'],
    ['Stork.glb', 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Stork.glb'],
  ];
  for (const [name, url] of models) {
    await downloadFile(url, path.join(PUBLIC_ASSETS, 'models', name));
  }
}

async function fetchHdris() {
  console.log('\n=== Poly Haven 1K HDRI Sky & IBL Maps ===');
  const ids = [
    'rustig_koppie_puresky',
    'kloofendal_48d_partly_cloudy_puresky',
    'belfast_sunset_puresky',
    'dikhololo_sunset',
    'alps_field',
    'autumn_field_puresky',
  ];
  for (const id of ids) {
    try {
      const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
      const url = files?.hdri?.['1k']?.hdr?.url;
      if (!url) {
        console.warn(`  [warn] no 1k hdr for ${id}`);
        continue;
      }
      await downloadFile(url, path.join(PUBLIC_ASSETS, 'hdri', `${id}_1k.hdr`));
    } catch (err) {
      console.warn(`  [warn] failed HDRI ${id}: ${err.message}`);
    }
  }
}

async function fetchPbrTextures() {
  console.log('\n=== Poly Haven 1K PBR Texture Sets ===');
  const textureIds = [
    'aerial_grass_rock',
    'aerial_rocks_02',
    'brown_mud_dry',
    'brown_mud_leaves_01',
    'aerial_sand',
    'brown_planks_03',
    'weathered_plank_siding',
    'distressed_painted_planks',
    'red_brick_03',
    'knotted_pine_bark',
    'roof_slates_03',
    'red_plaster_weathered',
    'red_sandstone_wall',
    'cracked_red_ground',
    'rough_linen',
    'brown_leather',
    'thatch_roof_angled',
  ];
  const snowCandidates = ['snow_02', 'asphalt_snow', 'snow_03'];
  const wallCandidates = ['plastered_wall_02', 'plastered_wall', 'red_brick', 'red_brick_03', 'stone_wall'];

  const allTextureAssets = await fetchJson('https://api.polyhaven.com/assets?t=textures');
  const snowId = snowCandidates.find((c) => allTextureAssets[c]);
  const wallId = wallCandidates.find((c) => allTextureAssets[c]);
  if (snowId) textureIds.push(snowId);
  if (wallId) textureIds.push(wallId);
  console.log(`  Selected textures: ${textureIds.join(', ')}`);

  const manifest = { textures: {}, snowId: snowId || null, wallId: wallId || null };

  for (const id of textureIds) {
    try {
      const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
      const diffUrl = files?.Diffuse?.['1k']?.jpg?.url || files?.Diffuse?.['1k']?.png?.url;
      const norUrl = files?.nor_gl?.['1k']?.jpg?.url || files?.nor_gl?.['1k']?.png?.url;
      const roughUrl = files?.Rough?.['1k']?.jpg?.url || files?.Rough?.['1k']?.png?.url;
      const dir = path.join(PUBLIC_ASSETS, 'textures', id);

      if (diffUrl) await downloadFile(diffUrl, path.join(dir, 'diff.jpg'));
      if (norUrl) await downloadFile(norUrl, path.join(dir, 'nor.jpg'));
      if (roughUrl) await downloadFile(roughUrl, path.join(dir, 'rough.jpg'));

      manifest.textures[id] = {
        diff: diffUrl ? `./assets/textures/${id}/diff.jpg` : null,
        nor: norUrl ? `./assets/textures/${id}/nor.jpg` : null,
        rough: roughUrl ? `./assets/textures/${id}/rough.jpg` : null,
      };
    } catch (err) {
      console.warn(`  [warn] failed texture ${id}: ${err.message}`);
    }
  }
  return manifest;
}

async function fetchEnvModels() {
  console.log('\n=== Poly Haven 1K Lightweight Models (Oak Barrels, Crates, Shrubs) ===');
  const ids = [
    'Barrel_01',
    'Barrel_02',
    'old_military_crate',
    'shrub_03',
  ];
  const modelsMeta = {};

  for (const id of ids) {
    try {
      const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
      const gltfEntry = files?.gltf?.['1k']?.gltf;
      if (!gltfEntry?.url) {
        console.warn(`  [warn] no 1k gltf for ${id}`);
        continue;
      }
      const dir = path.join(PUBLIC_ASSETS, 'models', 'env', id);
      const gltfName = `${id}_1k.gltf`;
      await downloadFile(gltfEntry.url, path.join(dir, gltfName));

      const include = gltfEntry.include || {};
      for (const [relPath, info] of Object.entries(include)) {
        if (info?.url) {
          await downloadFile(info.url, path.join(dir, relPath));
        }
      }
      modelsMeta[id] = `./assets/models/env/${id}/${gltfName}`;
    } catch (err) {
      console.warn(`  [warn] failed to fetch ${id}: ${err.message}`);
    }
  }
  return modelsMeta;
}

async function main() {
  ensureDir(PUBLIC_ASSETS);
  await fetchThreeModels();
  await fetchHdris();
  const texManifest = await fetchPbrTextures();
  const envModels = await fetchEnvModels();

  const fullManifest = {
    generatedAt: new Date().toISOString(),
    ...texManifest,
    envModels,
  };
  fs.writeFileSync(
    path.join(PUBLIC_ASSETS, 'manifest.json'),
    JSON.stringify(fullManifest, null, 2)
  );
  console.log('\nDone! Wrote public/assets/manifest.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

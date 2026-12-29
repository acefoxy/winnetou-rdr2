import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TextureFactory } from '../engine/TextureFactory';

/**
 * Merges static THREE.Mesh children under `root` grouped by material reference,
 * collapsing thousands of individual draw calls into ~1 draw call per unique material.
 * Any object (or subtree) tagged `userData.dynamic = true` is left untouched.
 */
export function batchStaticGroup(root: THREE.Group, castShadowDefault = true): THREE.Group {
  root.updateWorldMatrix(true, true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();

  const buckets = new Map<
    THREE.Material,
    { geos: THREE.BufferGeometry[]; castShadow: boolean; receiveShadow: boolean }
  >();
  const dynamicKeep: THREE.Object3D[] = [];
  const toRemove: THREE.Mesh[] = [];
  const relMat = new THREE.Matrix4();

  const isDynamicAncestor = (obj: THREE.Object3D): boolean => {
    let cur: THREE.Object3D | null = obj;
    while (cur && cur !== root) {
      if (cur.userData?.dynamic) return true;
      cur = cur.parent;
    }
    return false;
  };

  root.traverse((obj) => {
    if (obj === root) return;
    if (isDynamicAncestor(obj)) {
      if (obj.userData?.dynamic && obj.parent !== root) {
        dynamicKeep.push(obj);
      }
      return;
    }
    if ((obj as THREE.Mesh).isMesh && !(obj as THREE.InstancedMesh).isInstancedMesh) {
      const m = obj as THREE.Mesh;
      if (Array.isArray(m.material)) return;
      const mat = m.material;
      if (!m.geometry || !m.geometry.attributes.position) return;

      let g = m.geometry.clone();
      if (g.index) g = g.toNonIndexed();
      // Keep only standard compatible attributes so mergeGeometries never fails
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv' && attrName !== 'uv1') {
          g.deleteAttribute(attrName);
        }
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) {
        const count = g.attributes.position.count;
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }
      TextureFactory.ensureAOChannel(g);

      relMat.multiplyMatrices(rootInv, m.matrixWorld);
      g.applyMatrix4(relMat);

      let b = buckets.get(mat);
      if (!b) {
        b = { geos: [], castShadow: false, receiveShadow: false };
        buckets.set(mat, b);
      }
      b.geos.push(g);
      b.castShadow = b.castShadow || (m.castShadow && castShadowDefault);
      b.receiveShadow = b.receiveShadow || m.receiveShadow;
      toRemove.push(m);
    }
  });

  // Preserve dynamic objects (lights, animated flames, sprites, windmill sails) at correct relative transforms
  for (const dyn of dynamicKeep) {
    const worldMat = dyn.matrixWorld.clone();
    dyn.parent?.remove(dyn);
    root.add(dyn);
    relMat.multiplyMatrices(rootInv, worldMat);
    relMat.decompose(dyn.position, dyn.quaternion, dyn.scale);
  }

  for (const m of toRemove) {
    m.parent?.remove(m);
  }

  // Also promote lights / sprites whose parents are now empty (or just keep non-mesh objects)
  const keepNonMesh: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (
      o !== root &&
      !isDynamicAncestor(o) &&
      ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite || (o as THREE.Line).isLine)
    ) {
      keepNonMesh.push(o);
    }
  });
  for (const k of keepNonMesh) {
    if (k.parent !== root) {
      const worldMat = k.matrixWorld.clone();
      k.parent?.remove(k);
      root.add(k);
      relMat.multiplyMatrices(rootInv, worldMat);
      relMat.decompose(k.position, k.quaternion, k.scale);
    }
  }

  // Remove empty group shells to keep scene graph ultra-lean
  for (let i = root.children.length - 1; i >= 0; i--) {
    const child = root.children[i];
    if (child.type === 'Group' && !child.userData?.dynamic && child.children.length === 0) {
      root.remove(child);
    }
  }

  for (const [mat, b] of buckets.entries()) {
    if (b.geos.length === 0) continue;
    const merged = mergeGeometries(b.geos, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = b.castShadow;
    mesh.receiveShadow = b.receiveShadow;
    root.add(mesh);
    for (const g of b.geos) g.dispose();
  }

  return root;
}

/**
 * Generates an organic low-poly displaced boulder geometry (~480–1,200 tris)
 * replacing 66k–102k tri offline Cycles .bin meshes while keeping real 1K PBR rock normal maps!
 */
export function buildOrganicBoulderGeometry(seed = 1, detail = 2, sx = 1.0, sy = 0.72, sz = 1.15): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 2.1 + seed) * Math.cos(y * 1.9 + seed * 0.7) * Math.sin(z * 2.3 - seed * 0.4);
    const n2 = Math.cos(x * 4.3 - y * 3.1 + seed * 1.3) * 0.12;
    const r = 0.88 + n1 * 0.24 + n2;
    // Slight flat base so rocks sit naturally into ground
    const fy = y < -0.35 ? y * 0.55 : y;
    pos.setXYZ(i, x * r * sx, fy * r * sy, z * r * sz);
  }
  geo.computeVertexNormals();
  TextureFactory.ensureAOChannel(geo);
  return geo;
}

/**
 * Generates a dramatic stratified flat-topped desert cliff / rock mesa geometry (~960 tris)
 * replacing 94k-tri namaqualand_cliff_01.bin!
 */
export function buildMesaCliffGeometry(seed = 1, radius = 14, height = 18): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius * 0.68, radius, height, 18, 6);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const hNorm = (y + height * 0.5) / height;
    const strataStep = Math.sin(hNorm * Math.PI * 6.0) * 0.08;
    const ridge = Math.sin(ang * 3 + seed) * 0.18 + Math.cos(ang * 5 - seed * 0.6) * 0.11;
    const radialScale = 1.0 + ridge + strataStep;
    pos.setXYZ(i, x * radialScale, y + (hNorm > 0.9 ? Math.sin(ang * 4 + seed) * 1.1 : 0), z * radialScale);
  }
  geo.translate(0, height * 0.45, 0);
  geo.computeVertexNormals();
  TextureFactory.ensureAOChannel(geo);
  return geo;
}

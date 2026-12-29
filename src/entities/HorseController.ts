import * as THREE from 'three';
import { AssetLibrary } from '../engine/AssetLibrary';
import { TextureFactory } from '../engine/TextureFactory';
import type { HorseTier } from '../types';
import { HorseState } from './HorseLogic';

export class HorseController {
  public readonly group = new THREE.Group();
  public readonly state = new HorseState();
  public readonly position = this.group.position;
  public heading = Math.PI;
  public speed = 0;
  public name: string;
  public tier: HorseTier = 'mustang';
  public speedMultiplier = 1.0;
  private coatMat: THREE.MeshStandardMaterial;
  private blanketMat: THREE.MeshStandardMaterial;
  private blazeMesh: THREE.Mesh | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private gallopAction: THREE.AnimationAction | null = null;
  private animTime = 0;

  constructor(name: string, coatColor = '#3f2618', hasWhiteBlaze = true) {
    this.name = name;
    const horseGltf = AssetLibrary.instance.horseGltf;

    // Rich glossy warm chestnut-bay coat so Hatatitla gleams unmistakably in golden-hour light!
    const coatHex = coatColor === '#1e1612' || coatColor === '#1a1716' || coatColor === '#402719' ? '#4f2816' : coatColor;
    this.coatMat = new THREE.MeshStandardMaterial({
      color: coatHex,
      roughness: 0.34,
      metalness: 0.06,
      envMapIntensity: 2.0,
      vertexColors: false,
    });
    const barkTex = AssetLibrary.instance.getTextureSet('brown_mud_dry');
    if (barkTex?.normalMap) {
      this.coatMat.normalMap = barkTex.normalMap;
      this.coatMat.normalScale = new THREE.Vector2(0.18, 0.18);
    }

    this.blanketMat = new THREE.MeshStandardMaterial({
      color: 0x6b2820,
      aoMap: TextureFactory.getWeatheredAOMap('fabric'),
      aoMapIntensity: 0.5,
      roughness: 0.96,
      side: THREE.DoubleSide,
    });

    if (horseGltf) {
      const model = horseGltf.scene.clone(true);
      model.scale.setScalar(0.0118);
      model.position.set(0, 0, 0);

      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry.hasAttribute('color')) {
            m.geometry.deleteAttribute('color');
          }
          m.geometry.computeVertexNormals();
          m.castShadow = true;
          m.receiveShadow = true;
          m.material = this.coatMat;
        }
      });
      this.group.add(model);

      // Detailed Western worn leather saddle, Apache blanket, saddlebags, bridle & brushed steel stirrups
      // Ground-truth Horse.glb (scale 0.0118): spineTopY=1.65m at z=-0.04, halfWidth=0.33m, muzzle z=1.38
      const leatherTex = AssetLibrary.instance.getTextureSet('brown_leather');
      const leatherMat = new THREE.MeshStandardMaterial({
        color: leatherTex ? 0xb57c52 : 0x7d4520,
        aoMap: TextureFactory.getWeatheredAOMap('leather'),
        aoMapIntensity: 0.55,
        roughness: 0.58,
        metalness: 0.06,
      });
      if (leatherTex?.map) leatherMat.map = leatherTex.map;
      if (leatherTex?.normalMap) leatherMat.normalMap = leatherTex.normalMap;
      if (leatherTex?.roughnessMap) leatherMat.roughnessMap = leatherTex.roughnessMap;

      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9aa4c, metalness: 0.85, roughness: 0.25 });
      const brushed = TextureFactory.getBrushedSteelMaps();
      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x8f969e,
        map: brushed.map,
        normalMap: brushed.normalMap,
        roughnessMap: brushed.roughnessMap,
        metalnessMap: brushed.metalnessMap,
        metalness: 0.9,
        roughness: 0.3,
      });

      const saddleGroup = new THREE.Group();
      const blanketGeo = new THREE.CylinderGeometry(
        0.37,
        0.37,
        0.84,
        16,
        1,
        true,
        -Math.PI * 0.44,
        Math.PI * 0.88
      );
      blanketGeo.rotateX(-Math.PI * 0.5);
      const blanket = new THREE.Mesh(blanketGeo, this.blanketMat);
      blanket.scale.set(0.96, 0.98, 1.0);
      blanket.position.set(0, 1.31, -0.04); // crest y = 1.673 right on top of spine (1.65m)!
      blanket.castShadow = true;
      blanket.receiveShadow = true;

      const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.34, 8, 14), leatherMat);
      seat.rotation.x = Math.PI * 0.5;
      seat.scale.set(1.18, 0.62, 1.0);
      seat.position.set(0, 1.7, -0.04);
      const cantle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.038, 8, 16, Math.PI), leatherMat);
      cantle.position.set(0, 1.79, -0.26);
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.048, 0.16, 10), brassMat);
      horn.position.set(0, 1.84, 0.24);

      // Saddlebags, stirrup straps & brushed steel stirrups hugging flanks tightly (lengthwise along Z)
      for (const side of [-1, 1]) {
        const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 6, 10), leatherMat);
        bag.rotation.x = Math.PI * 0.5;
        bag.rotation.z = side * -0.18;
        bag.scale.set(0.65, 1.0, 1.0);
        bag.position.set(side * 0.305, 1.46, -0.34);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.56, 0.055), leatherMat);
        strap.position.set(side * 0.38, 1.36, 0.03);
        const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 6, 12), ironMat);
        stirrup.position.set(side * 0.39, 1.06, 0.03);
        // Leather reins stretching from bit at muzzle (z=1.34) back to rider's hands / horn
        const reinCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.13, 1.74, 1.34),
          new THREE.Vector3(side * 0.25, 1.76, 0.82),
          new THREE.Vector3(side * 0.12, 1.92, 0.26),
        ]);
        const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 10, 0.014, 5, false), leatherMat);
        saddleGroup.add(bag, strap, stirrup, rein);
      }
      // Leather noseband / headstall bridle ring fitted to actual muzzle (z=1.38)
      const noseband = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 14), leatherMat);
      noseband.position.set(0, 1.78, 1.38);
      noseband.rotation.x = 0.42;
      saddleGroup.add(blanket, seat, cantle, horn, noseband);
      this.group.add(saddleGroup);

      // White forehead blaze (toggled per horse tier)
      this.blazeMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.038, 0.22, 5, 10),
        new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.65 })
      );
      this.blazeMesh.position.set(0, 1.88, 1.34);
      this.blazeMesh.rotation.x = 0.48;
      this.blazeMesh.visible = hasWhiteBlaze;
      this.group.add(this.blazeMesh);

      if (horseGltf.animations && horseGltf.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(model);
        this.gallopAction = this.mixer.clipAction(horseGltf.animations[0]);
        this.gallopAction.play();
        this.gallopAction.timeScale = 0;
      }
    } else {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.25, 8, 16), this.coatMat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.38, 0);
      body.castShadow = true;
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 14), this.coatMat);
      neck.position.set(0, 1.78, 0.85);
      neck.rotation.x = 0.5;
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 8, 12), this.coatMat);
      head.position.set(0, 2.02, 1.25);
      head.rotation.x = 1.15;
      this.group.add(body, neck, head);
    }

    // Grounded contact shadow decal under hooves
    const hoofShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 2.75),
      new THREE.MeshBasicMaterial({
        map: TextureFactory.getContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    hoofShadow.rotation.x = -Math.PI * 0.5;
    hoofShadow.position.y = 0.03;
    this.group.add(hoofShadow);
  }

  setHorseTier(tier: HorseTier): void {
    this.tier = tier;
    if (tier === 'none') {
      this.group.visible = false;
      this.name = 'Geen paard';
      this.speedMultiplier = 0;
      this.speed = 0;
      this.state.gait = 0;
      this.state.isCalled = false;
      return;
    }

    this.group.visible = true;
    if (tier === 'mustang') {
      this.name = 'Spoorweg-Mustang';
      this.speedMultiplier = 0.85;
      this.coatMat.color.set('#7a5a3d');
      this.coatMat.roughness = 0.56;
      this.blanketMat.color.set('#6b5742');
      if (this.blazeMesh) this.blazeMesh.visible = false;
    } else if (tier === 'hatatitla') {
      this.name = 'Hatatitla';
      this.speedMultiplier = 1.08;
      this.coatMat.color.set('#4f2816');
      this.coatMat.roughness = 0.34;
      this.blanketMat.color.set('#6b2820');
      if (this.blazeMesh) this.blazeMesh.visible = true;
    } else if (tier === 'iltschi') {
      this.name = 'Iltschi';
      this.speedMultiplier = 1.12;
      this.coatMat.color.set('#1f1b1a');
      this.coatMat.roughness = 0.32;
      this.blanketMat.color.set('#7c3522');
      if (this.blazeMesh) this.blazeMesh.visible = true;
    }
  }

  setPosition(x: number, z: number, getTerrainHeight: (x: number, z: number) => number): void {
    this.group.position.set(x, getTerrainHeight(x, z), z);
  }

  updateAI(
    dt: number,
    playerPos: THREE.Vector3,
    isMounted: boolean,
    getTerrainHeight: (x: number, z: number) => number
  ): void {
    this.animTime += dt;
    if (!isMounted && this.state.isCalled) {
      const dx = playerPos.x - this.position.x;
      const dz = playerPos.z - this.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 4.2) {
        this.heading = Math.atan2(dx, dz);
        this.speed = dist > 20 ? 18 : 11;
        this.position.x += Math.sin(this.heading) * this.speed * dt;
        this.position.z += Math.cos(this.heading) * this.speed * dt;
      } else {
        this.speed = 0;
        this.state.isCalled = false;
        this.state.gait = 0;
      }
    } else if (!isMounted) {
      this.speed = 0;
    }

    this.position.y = getTerrainHeight(this.position.x, this.position.z);
    this.group.rotation.y = this.heading;
    this.animateLegs(dt);
  }

  animateLegs(dt = 0.016): void {
    if (this.mixer && this.gallopAction) {
      this.gallopAction.timeScale = this.speed > 0.4 ? Math.max(0.45, this.speed * 0.095) : 0.0;
      this.mixer.update(dt);
    }
  }
}

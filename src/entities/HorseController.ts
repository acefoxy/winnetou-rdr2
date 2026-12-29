import * as THREE from 'three';
import { AssetLibrary } from '../engine/AssetLibrary';
import { TextureFactory } from '../engine/TextureFactory';
import { HorseState } from './HorseLogic';

export class HorseController {
  public readonly group = new THREE.Group();
  public readonly state = new HorseState();
  public readonly position = this.group.position;
  public heading = Math.PI;
  public speed = 0;
  public readonly name: string;
  private mixer: THREE.AnimationMixer | null = null;
  private gallopAction: THREE.AnimationAction | null = null;
  private animTime = 0;

  constructor(name: string, coatColor = '#3f2618', hasWhiteBlaze = true) {
    this.name = name;
    const horseGltf = AssetLibrary.instance.horseGltf;

    // Rich glossy warm chestnut-bay coat so Hatatitla gleams unmistakably in golden-hour light!
    const coatHex = coatColor === '#1e1612' || coatColor === '#1a1716' || coatColor === '#402719' ? '#63371e' : coatColor;
    const coatMat = new THREE.MeshStandardMaterial({
      color: coatHex,
      roughness: 0.36,
      metalness: 0.06,
      envMapIntensity: 2.0,
      vertexColors: false,
    });
    const barkTex = AssetLibrary.instance.getTextureSet('brown_mud_dry');
    if (barkTex?.normalMap) {
      coatMat.normalMap = barkTex.normalMap;
      coatMat.normalScale = new THREE.Vector2(0.18, 0.18);
    }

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
          m.material = coatMat;
        }
      });
      this.group.add(model);

      // Detailed Western worn leather saddle, Apache blanket, saddlebags & brushed steel stirrups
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
      const blanketMat = new THREE.MeshStandardMaterial({
        color: 0x6b2820,
        aoMap: TextureFactory.getWeatheredAOMap('fabric'),
        aoMapIntensity: 0.5,
        roughness: 0.96,
        side: THREE.DoubleSide,
      });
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
        0.41,
        0.41,
        0.88,
        16,
        1,
        true,
        -Math.PI * 0.44,
        Math.PI * 0.88
      );
      blanketGeo.rotateX(-Math.PI * 0.5);
      const blanket = new THREE.Mesh(blanketGeo, blanketMat);
      blanket.scale.set(0.84, 0.96, 1.0);
      blanket.position.set(0, 1.04, -0.02);
      blanket.castShadow = true;
      blanket.receiveShadow = true;
      const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.36, 8, 14), leatherMat);
      seat.rotation.x = Math.PI * 0.5;
      seat.scale.set(1.22, 0.72, 1.0);
      seat.position.set(0, 1.46, -0.02);
      const cantle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16, Math.PI), leatherMat);
      cantle.position.set(0, 1.54, -0.25);
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.16, 10), brassMat);
      horn.position.set(0, 1.62, 0.32);

      // Saddlebags & stirrups hanging along flanks
      for (const side of [-1, 1]) {
        const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.18, 6, 10), leatherMat);
        bag.rotation.z = Math.PI * 0.5;
        bag.position.set(side * 0.38, 1.24, -0.3);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.05), leatherMat);
        strap.position.set(side * 0.37, 1.12, 0.05);
        const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12), ironMat);
        stirrup.position.set(side * 0.38, 0.84, 0.05);
        // Leather reins stretching from bit/head back to saddle horn & rider's left hand
        const reinCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.14, 1.66, 1.08),
          new THREE.Vector3(side * 0.24, 1.56, 0.72),
          new THREE.Vector3(side * 0.12, 1.62, 0.28),
        ]);
        const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 8, 0.014, 5, false), leatherMat);
        saddleGroup.add(bag, strap, stirrup, rein);
      }
      // Leather noseband / headstall bridle ring
      const noseband = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 14), leatherMat);
      noseband.position.set(0, 1.66, 1.12);
      noseband.rotation.x = 0.52;
      saddleGroup.add(blanket, seat, cantle, horn, noseband);
      this.group.add(saddleGroup);

      if (hasWhiteBlaze) {
        const blaze = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.04, 0.24, 5, 10),
          new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.65 })
        );
        blaze.position.set(0, 1.72, 1.14);
        blaze.rotation.x = 0.55;
        this.group.add(blaze);
      }

      if (horseGltf.animations && horseGltf.animations.length > 0) {
        this.mixer = new THREE.AnimationMixer(model);
        this.gallopAction = this.mixer.clipAction(horseGltf.animations[0]);
        this.gallopAction.play();
        this.gallopAction.timeScale = 0;
      }
    } else {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.25, 8, 16), coatMat);
      body.rotation.x = Math.PI * 0.5;
      body.position.set(0, 1.38, 0);
      body.castShadow = true;
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 8, 14), coatMat);
      neck.position.set(0, 1.78, 0.85);
      neck.rotation.x = 0.5;
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 8, 12), coatMat);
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

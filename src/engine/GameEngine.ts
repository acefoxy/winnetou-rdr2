import * as THREE from 'three';
import { computeCanonStateBeforeMission } from '../data/books';
import { CHARACTERS } from '../data/characters';
import book01Narration from '../data/narration/book01_narration.json';
import { getDefaultDiscoveredLandmarks, REGIONS } from '../data/regions';
import { WEAPON_ORDER, WEAPONS } from '../data/weapons';
import { SHARED_CHAR_SUN_DIR } from '../entities/CharacterMeshBuilder';
import { CompanionEntity } from '../entities/CompanionAI';
import { EnemyEntity } from '../entities/EnemyAI';
import { HorseController } from '../entities/HorseController';
import { PlayerController } from '../entities/PlayerController';
import { ProjectileSystem } from '../entities/ProjectileSystem';
import { TownNPCSystem } from '../entities/TownNPCSystem';
import { WildlifeEntity } from '../entities/WildlifeAI';
import { getTribesForRegion } from '../data/tribes';
import { getViewpointsForRegion } from '../data/viewpoints';
import { CombatSystem } from '../systems/CombatSystem';
import { EagleScoutSystem } from '../systems/EagleScoutSystem';
import { LassoSystem, resolveLassoWildlife } from '../systems/LassoSystem';
import {
  createDefaultHonor,
  createDefaultInventory,
  createDefaultStats,
  HonorSurvivalSystem,
} from '../systems/HonorSurvivalSystem';
import { MissionChallengeSystem } from '../systems/MissionChallengeSystem';
import { MissionDirector } from '../systems/MissionDirector';
import { MissionSceneDirector } from '../systems/MissionSceneDirector';
import { BrowserNarrationAudioAdapter, NarratorSystem } from '../systems/NarratorSystem';
import { ParkourSystem } from '../systems/ParkourSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { SpectacleFXSystem } from '../systems/SpectacleFXSystem';
import { StealthMissionSystem } from '../systems/StealthMissionSystem';
import { SurveySystem } from '../systems/SurveySystem';
import { SwimDuelSystem } from '../systems/SwimDuelSystem';
import { TargetPracticeSystem } from '../systems/TargetPracticeSystem';
import { TrackingStealthSystem } from '../systems/TrackingStealthSystem';
import { TribeSystem } from '../systems/TribeSystem';
import { ViewpointSystem } from '../systems/ViewpointSystem';
import type {
  CustomWaypoint,
  DifficultyLevel,
  GameMode,
  HorseTier,
  LandmarkDef,
  LightingMood,
  MissionDef,
  MissionStage,
  NarrationBlock,
  NarrationManifest,
  QualityLevel,
  RegionId,
  SquadCommand,
  TribeId,
  WeaponId,
  WeatherType,
} from '../types';
import { UIManager } from '../ui/UIManager';
import { WorldManager } from '../world/WorldManager';
import { AssetLibrary } from './AssetLibrary';
import { AudioEngine } from './AudioEngine';
import { CameraController } from './CameraController';
import { DIFFICULTY_ORDER, DifficultyManager } from './DifficultyManager';
import { gameLogger } from './GameLogger';
import { InputManager } from './InputManager';
import { PostFXManager } from './PostFXManager';
import { QUALITY_ORDER, QualityManager } from './QualityManager';
import { computeMotionBlurScale, getLightingMoodProfile } from './RenderingConfig';
import { SceneManager } from './SceneManager';
import { TextureFactory } from './TextureFactory';
import { SkyWeatherSystem } from './SkyWeatherSystem';

export class GameEngine {
  private sceneManager: SceneManager;
  private skyWeather: SkyWeatherSystem;
  private worldManager: WorldManager;
  private cameraCtrl: CameraController;
  private input: InputManager;
  private postFX: PostFXManager;
  private audio: AudioEngine;
  private projectiles: ProjectileSystem;
  private tracking: TrackingStealthSystem;
  private combat = new CombatSystem();
  private missions = new MissionDirector('b1_m01_huisleraar');
  private sceneDirector = new MissionSceneDirector();
  private stealthMission = new StealthMissionSystem();
  private spectacles = new SpectacleFXSystem();
  private challenges = new MissionChallengeSystem();
  private pendingNextMissionId: string | null = null;
  private shownBanterIndices = new Set<number>();
  private stageStartDist = 1;
  private stageActionBar: { label: string; progress: number; tone?: 'gold' | 'green' | 'blue' } | null = null;
  private stageWindStatus: { windLabel: string; safe: boolean; spookProgress: number } | null = null;
  private stageAlarmRecorded = false;
  private lastCheckTime = 0;
  private viewpoints = new ViewpointSystem();
  private parkour = new ParkourSystem();
  private eagle = new EagleScoutSystem();
  private tribes = new TribeSystem();
  private survey: SurveySystem;
  private targetPractice: TargetPracticeSystem;
  private townNPCs: TownNPCSystem;
  private lasso!: LassoSystem;
  private lassoBanterCooldown = 0;
  private swimDuel = new SwimDuelSystem();
  private narrator!: NarratorSystem;
  private canonAlias = 'Charley (Greenhorn)';
  private canonItems = new Set<string>();
  private activeQuestShopPurchase: (() => void) | null = null;
  private pendingMissionTimeout: ReturnType<typeof setTimeout> | null = null;
  private waterSplashes: { sprite: THREE.Sprite; life: number; vx: number; vy: number; vz: number }[] = [];
  private eagleMesh: THREE.Group;
  private eagleWings: THREE.Object3D[] = [];
  private eagleMixer: THREE.AnimationMixer | null = null;
  private activeClimb: import('../types').ClimbableVolume | null = null;
  private counterSlowTimer = 0;
  private smokeEffects: { group: THREE.Group; life: number }[] = [];
  private quality = new QualityManager();
  private difficulty = new DifficultyManager();
  private player!: PlayerController;
  private horse!: HorseController;
  private ui: UIManager;
  private fps = 60;
  private fpsFrames = 0;
  private fpsTimer = 0;

  private mode: GameMode = 'title';
  private stats = createDefaultStats();
  private honor = createDefaultHonor();
  private inventory = createDefaultInventory();
  private discoveredLandmarks = new Set<string>(getDefaultDiscoveredLandmarks());
  private unlockedCodex = new Set<string>();
  private customWaypoint: CustomWaypoint | null = null;
  private squadCommand: SquadCommand = 'follow';
  private timeOfDay = 17.6; // Iconic golden hour sunset!
  private weather: WeatherType = 'clear';
  private lightingMood: LightingMood = 'golden_hour';
  private probeDirty = true;
  private hoofDustPuffs: { sprite: THREE.Sprite; life: number; vx: number; vy: number; vz: number }[] = [];
  private hoofDustTimer = 0;
  private isReady = false;

  private companions: CompanionEntity[] = [];
  private enemies: EnemyEntity[] = [];
  private wildlife: WildlifeEntity[] = [];
  private actorGroup = new THREE.Group();

  private lastFrameTime = performance.now();
  private elapsed = 0;
  private fireCooldown = 0;
  private rafId = 0;
  private disposed = false;

  // Diagnostic profiling & heartbeat state
  private hbTimer = 0;
  private hbFrames = 0;
  private hbSumMs = 0;
  private hbMaxMs = 0;
  private hbSlowFrames = 0;
  private hbWorstPhase = 'none';
  private hbWorstPhaseMs = 0;
  private lastOverlayUpdateMs = 0;
  private lastFrameMs = 0;
  private maxFrameMsSession = 0;
  private lastSlowestPhase = 'none';

  constructor(canvas: HTMLCanvasElement, postFxRoot: HTMLElement, uiRoot: HTMLElement) {
    this.sceneManager = new SceneManager(canvas);
    this.sceneManager.scene.add(this.actorGroup);
    this.sceneManager.scene.add(this.sceneDirector.group);
    this.sceneManager.scene.add(this.spectacles.group);

    this.skyWeather = new SkyWeatherSystem(REGIONS.prairie.skyPalette);
    this.sceneManager.scene.add(this.skyWeather.group);

    this.worldManager = new WorldManager(this.sceneManager.scene);

    this.cameraCtrl = new CameraController();
    this.cameraCtrl.yaw = 0; // Look straight north (-Z) into lantern-lit St. Louis!
    this.cameraCtrl.pitch = 0.08;
    this.input = new InputManager(canvas);
    this.postFX = new PostFXManager(postFxRoot);
    this.audio = new AudioEngine();
    this.projectiles = new ProjectileSystem(this.sceneManager.scene);
    this.tracking = new TrackingStealthSystem(this.sceneManager.scene);
    this.survey = new SurveySystem(this.sceneManager.scene);
    this.targetPractice = new TargetPracticeSystem(this.sceneManager.scene);
    this.townNPCs = new TownNPCSystem(this.sceneManager.scene);
    this.lasso = new LassoSystem(this.sceneManager.scene);
    this.narrator = new NarratorSystem(
      book01Narration.blocks as NarrationBlock[],
      new BrowserNarrationAudioAdapter(),
      {
        onDuckChange: (active) => this.audio.setNarrationDucking(active),
        onNotify: (msg) => this.ui.hud.showToast(msg, 'blue'),
      }
    );

    // 3D Golden Eagle mesh ("Kí-hi") for AC Origins style aerial scouting!
    this.eagleMesh = new THREE.Group();
    const eagleMat = new THREE.MeshStandardMaterial({ color: 0x452d1b, roughness: 0.72 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.65 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xdca538, roughness: 0.45 });
    const eBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.85, 6, 10), eagleMat);
    eBody.rotation.x = Math.PI * 0.5;
    const eHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), headMat);
    eHead.position.set(0, 0.06, -0.56);
    const eBeak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), beakMat);
    eBeak.rotation.x = -Math.PI * 0.5;
    eBeak.position.set(0, 0.03, -0.78);
    const eTail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 5), headMat);
    eTail.rotation.x = -Math.PI * 0.5;
    eTail.scale.set(1.25, 1.0, 0.2);
    eTail.position.set(0, 0.02, 0.66);
    this.eagleMesh.add(eBody, eHead, eBeak, eTail);
    for (const side of [-1, 1]) {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.16, 0.06, -0.05);
      const innerWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.58), eagleMat);
      innerWing.position.set(side * 0.58, 0, 0.02);
      const outerWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.36), eagleMat);
      outerWing.position.set(side * 1.48, 0.02, 0.12);
      outerWing.rotation.y = side * -0.22;
      wingPivot.add(innerWing, outerWing);
      this.eagleWings.push(wingPivot);
      this.eagleMesh.add(wingPivot);
    }
    this.eagleMesh.visible = false;
    this.sceneManager.scene.add(this.eagleMesh);

    this.ui = new UIManager(uiRoot, {
      onNewGame: () => {
        this.audio.unlock();
        this.stats = createDefaultStats();
        this.honor = createDefaultHonor();
        this.inventory = createDefaultInventory();
        this.discoveredLandmarks = new Set(getDefaultDiscoveredLandmarks());
        this.missions.completedMissionIds.clear();
        this.canonAlias = 'Charley (Greenhorn)';
        this.canonItems.clear();
        this.narrator.importState({ unlockedNarrationIds: [], completedNarrationIds: [] });
        this.startMission('b1_m01_huisleraar');
      },
      onContinue: () => {
        this.audio.unlock();
        const saved = SaveSystem.load(0) ?? SaveSystem.load(1) ?? SaveSystem.load(2) ?? SaveSystem.load(3);
        if (saved) this.applySave(saved);
        else this.startMission('b1_m01_huisleraar');
      },
      onOpenBookSelect: () => {
        this.audio.unlock();
        this.setMode('journal');
        this.ui.journal.open(
          this.missions.completedMissionIds,
          this.missions.currentMission.id,
          this.viewpoints.syncedIds,
          this.tribes.getAllTribes(),
          {
            blocks: this.narrator.getAllBlocks(),
            unlockedIds: this.narrator.unlockedIds,
            completedIds: this.narrator.completedIds,
          },
          this.challenges.exportMedals()
        );
      },
      onResume: () => this.setMode('playing'),
      onSaveQuick: () => this.saveToSlot(0, 'Snel opgeslagen'),
      onOpenWorldMap: () => this.openWorldMap(),
      onSelectWeapon: (id) => {
        this.player.setWeapon(id);
        this.audio.playUI();
        this.ui.hud.showToast(`Wapen: ${WEAPONS[id].name}`, 'gold');
      },
      onCloseWeaponWheel: () => this.setMode('playing'),
      onDialogueChoice: (choice) => {
        this.applyHonor(choice.honorDelta);
        if (choice.repDelta) {
          for (const [tk, delta] of Object.entries(choice.repDelta)) {
            if (typeof delta === 'number') this.tribes.adjustReputation(tk as TribeId, delta);
          }
        }
        if (choice.moneyDelta) {
          this.inventory.money += choice.moneyDelta;
          this.ui.hud.showToast(`💰 +$${choice.moneyDelta}`, 'green');
        }
        if (choice.toastNote) this.ui.hud.showToast(choice.toastNote, 'gold');
      },
      onDialogueComplete: () => {
        this.setMode('playing');
        this.advanceMissionStage();
      },
      onDebriefNextMission: () => {
        const nextId = this.pendingNextMissionId;
        this.pendingNextMissionId = null;
        if (nextId) {
          this.startMission(nextId);
        } else {
          this.setMode('playing');
          this.ui.hud.showLocationBanner('WINNETOU I VOLTOOID', 'Van greenhorn tot bloedbroeder — Op naar Winnetou II!');
        }
      },
      onDebriefExplore: () => {
        this.pendingNextMissionId = null;
        this.setMode('playing');
      },
      onStartMission: (missionId) => this.startMission(missionId),
      onPlayNarration: (blockId) => {
        this.audio.unlock();
        this.setMode('playing');
        this.narrator.startBlock(blockId, true);
      },
      onSkipNarrationParagraph: () => this.narrator.skipParagraph(),
      onSkipNarrationAll: () => this.narrator.skipAll(),
      onCloseJournal: () => this.setMode(this.mode === 'journal' ? 'playing' : this.mode),
      onSetQuality: (lvl) => this.setQuality(lvl),
      onCycleQuality: () => this.cycleQuality(),
      onSetDifficulty: (lvl) => this.setDifficulty(lvl),
      onCycleDifficulty: () => this.cycleDifficulty(),
      onToggleMute: () => this.toggleMute(),
      onToggleDebugLog: () => {
        const opened = this.ui.debugLog.toggle();
        gameLogger.info('INPUT', 'Debug overlay toggled', { open: opened });
      },
      worldMap: {
        onClose: () => this.setMode('playing'),
        onFastTravel: (lm) => this.fastTravelTo(lm),
        onTravelRegion: (rid) => this.travelToRegion(rid),
        onSetWaypoint: (wp) => {
          this.customWaypoint = wp;
          this.ui.worldMap.render(this.getWorldMapState());
          if (wp) this.ui.hud.showToast(`Rode route-markering geplaatst`, 'gold');
        },
      },
      camp: {
        onClose: () => this.setMode('playing'),
        onCook: () => {
          const ok = HonorSurvivalSystem.cookMeat(this.inventory);
          this.ui.hud.showToast(ok ? 'Vlees gebraden!' : 'Geen rauw vlees meer', ok ? 'green' : 'crimson');
          this.ui.campShop.openCampfire(this.inventory);
        },
        onEat: () => {
          const ok = HonorSurvivalSystem.eatCookedMeat(this.stats, this.inventory);
          this.ui.hud.showToast(ok ? 'Leven & Stamina aangevuld!' : 'Geen gebraden vlees', ok ? 'green' : 'crimson');
          this.ui.campShop.openCampfire(this.inventory);
        },
        onCoffee: () => {
          const ok = HonorSurvivalSystem.drinkCoffee(this.stats, this.inventory);
          this.ui.hud.showToast(ok ? 'Koffie gezet — Scherpschutterblik hersteld!' : 'Geen koffie meer', ok ? 'blue' : 'crimson');
          this.ui.campShop.openCampfire(this.inventory);
        },
        onCleanWeapons: () => {
          HonorSurvivalSystem.cleanAllWeapons(this.inventory);
          this.ui.hud.showToast('Alle wapens blinkend schoon (100%)!', 'gold');
          this.ui.campShop.openCampfire(this.inventory);
        },
        onRest: () => {
          HonorSurvivalSystem.restAtCampfire(this.stats);
          this.timeOfDay = (this.timeOfDay + 8) % 24;
          this.ui.hud.showToast('Uitgerust (+8 uur) — alle kernen vol!', 'green');
          this.ui.campShop.openCampfire(this.inventory);
        },
        onSaveSlot: (slot) => this.saveToSlot(slot, `Slot ${slot}`),
        onBuyAmmo: () => {
          if (this.inventory.money >= 25) {
            this.inventory.money -= 25;
            this.inventory.ammo.henrystutzen += 50;
            this.inventory.ammo.colt_revolver += 24;
            this.inventory.ammo.baerentoeter += 12;
            this.ui.hud.showToast('Munitie gekocht!', 'green');
          } else {
            this.ui.hud.showToast('Niet genoeg geld ($25 nodig)', 'crimson');
          }
          this.ui.campShop.openCampfire(this.inventory);
        },
        onBuyTonic: () => {
          if (this.inventory.money >= 20) {
            this.inventory.money -= 20;
            this.inventory.provisions.tonic++;
            this.ui.hud.showToast('Tonic gekocht!', 'green');
          } else {
            this.ui.hud.showToast('Niet genoeg geld ($20 nodig)', 'crimson');
          }
          this.ui.campShop.openCampfire(this.inventory);
        },
        onSellPelts: () => {
          const val =
            this.inventory.pelts.bison * 35 +
            this.inventory.pelts.grizzly * 55 +
            this.inventory.pelts.deer * 18 +
            this.inventory.pelts.wolf * 20;
          if (val > 0) {
            this.inventory.money += val;
            this.inventory.pelts = { bison: 0, grizzly: 0, deer: 0, wolf: 0 };
            this.ui.hud.showToast(`Huiden verkocht voor $${val}!`, 'green');
          } else {
            this.ui.hud.showToast('Geen huiden om te verkopen', 'crimson');
          }
          this.ui.campShop.openCampfire(this.inventory);
        },
      },
    }, this.quality.getLevel(), this.difficulty.getLevel());

    this.sceneManager.applyQuality(this.quality.getPreset());
    this.spectacles.setParticlesScale(this.quality.getPreset().particlesScale);
    this.initAsync();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.hud.setMuted(muted);
    this.ui.hud.showToast(muted ? '🔇 Geluidseffecten uit' : '🔊 Geluidseffecten aan', 'gold');
  }

  private setDifficulty(level: DifficultyLevel): void {
    const preset = this.difficulty.setLevel(level);
    this.ui.setDifficultyUI(level);
    this.ui.hud.showToast(`Moeilijkheid: ${preset.label} (${preset.description})`, 'gold');
  }

  private cycleDifficulty(): void {
    const idx = DIFFICULTY_ORDER.indexOf(this.difficulty.getLevel());
    const next = DIFFICULTY_ORDER[(idx + 1) % DIFFICULTY_ORDER.length];
    this.setDifficulty(next);
  }

  private setQuality(level: QualityLevel): void {
    gameLogger.info('MODE', 'Quality changed', { from: this.quality.getLevel(), to: level });
    const preset = this.quality.setLevel(level);
    this.sceneManager.applyQuality(preset);
    this.spectacles.setParticlesScale(preset.particlesScale);
    this.ui.setQualityUI(level);
    this.applyRegionEnvironment(this.worldManager.currentRegionId);
    if (this.isReady) {
      this.worldManager.loadRegion(this.worldManager.currentRegionId, preset);
    }
    this.ui.hud.showToast(`Kwaliteit: ${preset.label} (${preset.description})`, 'gold');
  }

  private cycleQuality(): void {
    const idx = QUALITY_ORDER.indexOf(this.quality.getLevel());
    const next = QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length];
    this.setQuality(next);
  }

  private buildEagleMesh(): void {
    const gltf = AssetLibrary.instance.eagleGltf;
    if (!gltf) return;
    while (this.eagleMesh.children.length > 0) this.eagleMesh.remove(this.eagleMesh.children[0]);
    this.eagleWings = [];

    const model = gltf.scene.clone(true);
    model.scale.setScalar(0.016); // ~3.15 m golden-eagle wingspan
    model.rotation.y = Math.PI; // Stork.glb faces +Z; align forward along -Z
    const eagleMat = new THREE.MeshStandardMaterial({
      color: 0x422a18,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.45,
      vertexColors: false,
    });
    model.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        if (m.geometry.hasAttribute('color')) m.geometry.deleteAttribute('color');
        m.geometry.computeVertexNormals();
        m.castShadow = true;
        m.material = eagleMat;
      }
    });
    this.eagleMesh.add(model);
    if (gltf.animations && gltf.animations.length > 0) {
      this.eagleMixer = new THREE.AnimationMixer(model);
      const act = this.eagleMixer.clipAction(gltf.animations[0]);
      act.play();
    }
  }

  private getHeapMB(): number | null {
    const mem = (performance as unknown as { memory?: { usedJSHeapSize?: number } }).memory;
    if (!mem || typeof mem.usedJSHeapSize !== 'number') return null;
    return Math.round((mem.usedJSHeapSize / (1024 * 1024)) * 10) / 10;
  }

  private async initAsync(): Promise<void> {
    const tBoot = performance.now();
    gameLogger.info('BOOT', 'GameEngine.initAsync started', {
      quality: this.quality.getLevel(),
      difficulty: this.difficulty.getLevel(),
      mission: this.missions.currentMission.id,
    });
    await AssetLibrary.instance.preloadCore(this.sceneManager.renderer, 'prairie', (pct, label) => {
      this.ui.setLoadingProgress(pct, label);
    });

    this.applyRegionEnvironment('prairie');
    this.worldManager.loadRegion('prairie', this.quality.getPreset());
    this.buildEagleMesh();
    this.parkour.setClimbables(this.worldManager.climbables);

    this.player = new PlayerController('old_shatterhand');
    this.horse = new HorseController('Spoorweg-Mustang', '#7a5a3d', false);
    this.horse.setHorseTier('mustang'); // Scenery horse parked near St. Louis water trough on Title screen
    this.sceneManager.scene.add(this.player.group, this.horse.group);

    const start = this.missions.currentMission.startPos;
    this.horse.setPosition(start.x + 2.8, start.z - 3.5, (x, z) => this.worldManager.getHeightAt(x, z));
    this.horse.heading = Math.PI - 0.28;
    this.player.position.set(start.x, this.worldManager.getHeightAt(start.x, start.z), start.z);
    this.player.heading = Math.PI;

    this.spawnWildlifeForRegion('prairie');
    this.townNPCs.populateRegion(
      'prairie',
      (x, z) => this.worldManager.getHeightAt(x, z),
      this.worldManager.colliders
    );
    this.setupStage();
    this.tracking.setMissionBeacon(0, 0, 0, false);

    // Frame iconic golden-hour Title screen companions beside St. Louis arch!
    ['sam_hawkens', 'will_parker', 'dick_stone'].forEach((cid, i) => {
      const c = new CompanionEntity(cid, i);
      c.position.set(start.x - 2.6 - i * 1.9, this.worldManager.getHeightAt(start.x, start.z), start.z - 5.5 - (i % 2) * 1.4);
      this.companions.push(c);
      this.actorGroup.add(c.group);
    });

    this.isReady = true;
    this.ui.setMode('title');
    gameLogger.info('BOOT', 'GameEngine.initAsync ready', {
      ms: Math.round((performance.now() - tBoot) * 100) / 100,
      heapMB: this.getHeapMB(),
      townNPCs: this.townNPCs.npcs.length,
      wildlife: this.wildlife.length,
      companions: this.companions.length,
    });
    this.rafId = requestAnimationFrame(this.loop);
  }

  private applyRegionEnvironment(regionId: RegionId): void {
    const useHdri = this.quality.getPreset().useHdriSky;
    const hdri = useHdri ? AssetLibrary.instance.getHdriForRegion(regionId, this.lightingMood) : undefined;
    if (hdri) {
      this.sceneManager.setEnvironment(hdri.envMap, hdri.background);
      this.skyWeather.setUsingHdriBackground(true);
    } else {
      this.sceneManager.scene.background = null;
      this.skyWeather.setUsingHdriBackground(false);
    }
    this.skyWeather.setMood(this.lightingMood);
    this.worldManager.setMood(this.lightingMood);
    this.probeDirty = true; // refresh probe ONCE on region/mood change (no 2.8s frame hitches!)
    void AssetLibrary.instance.ensureRegionAssets(regionId, this.lightingMood);
  }

  private setMode(mode: GameMode): void {
    const prev = this.mode;
    this.mode = mode;
    if (prev !== mode) {
      gameLogger.info('MODE', `Mode: ${prev} -> ${mode}`, {
        mission: this.missions.currentMission.id,
        stageIndex: this.missions.stageIndex,
      });
    }
    this.ui.setMode(mode);
    const lock = mode === 'playing';
    this.input.setAllowLock(lock);
    if (mode !== 'playing') {
      this.combat.deadEyeActive = false;
      this.combat.deadEyeMarks = [];
    }
  }

  private openWorldMap(): void {
    this.audio.playUI();
    this.setMode('map');
    this.ui.worldMap.open(this.getWorldMapState());
  }

  private getWorldMapState() {
    const stage = this.missions.getCurrentStage();
    return {
      currentRegion: this.worldManager.currentRegionId,
      playerX: this.player.position.x,
      playerZ: this.player.position.z,
      playerHeading: this.player.heading,
      horseX: this.horse.position.x,
      horseZ: this.horse.position.z,
      missionTarget: stage
        ? {
            region: this.missions.currentMission.region,
            x: stage.targetLocation.x,
            z: stage.targetLocation.z,
            label: stage.title,
          }
        : undefined,
      customWaypoint: this.customWaypoint,
      discoveredLandmarks: this.discoveredLandmarks,
      syncedViewpoints: this.viewpoints.syncedIds,
      vehicles: this.worldManager.getDynamicVehicles(),
    };
  }

  private travelToRegion(regionId: RegionId): void {
    this.applyRegionEnvironment(regionId);
    this.worldManager.loadRegion(regionId, this.quality.getPreset());
    this.parkour.setClimbables(this.worldManager.climbables);
    this.skyWeather.setPalette(REGIONS[regionId].skyPalette);
    const sp = REGIONS[regionId].defaultSpawn;
    this.player.isMounted = false;
    this.player.position.set(sp.x, this.worldManager.getHeightAt(sp.x, sp.z), sp.z);
    this.horse.setPosition(sp.x + 4, sp.z - 2, (x, z) => this.worldManager.getHeightAt(x, z));
    this.spawnWildlifeForRegion(regionId);
    this.townNPCs.populateRegion(
      regionId,
      (x, z) => this.worldManager.getHeightAt(x, z),
      this.worldManager.colliders
    );
    this.setMode('playing');
    this.ui.hud.showLocationBanner(REGIONS[regionId].name, REGIONS[regionId].subtitle);
  }

  private fastTravelTo(lm: LandmarkDef): void {
    if (lm.region !== this.worldManager.currentRegionId) {
      this.travelToRegion(lm.region);
    }
    this.player.isMounted = false;
    this.player.position.set(lm.x, this.worldManager.getHeightAt(lm.x, lm.z), lm.z + 18);
    this.horse.setPosition(lm.x + 4, lm.z + 16, (x, z) => this.worldManager.getHeightAt(x, z));
    this.setMode('playing');
    this.ui.hud.showLocationBanner(lm.name, lm.subtitle);
  }

  private startMission(missionId: string): void {
    const t0 = performance.now();
    if (this.pendingMissionTimeout) {
      clearTimeout(this.pendingMissionTimeout);
      this.pendingMissionTimeout = null;
    }
    this.pendingNextMissionId = null;
    this.ui.hud.clearBanter();
    const m = this.missions.startMission(missionId);
    if (!m) {
      gameLogger.warn('MISSION', 'startMission: mission not found', { missionId });
      return;
    }
    gameLogger.info('MISSION', `startMission: ${m.id}`, {
      title: m.title,
      region: m.region,
      stages: m.stages.length,
    });
    this.challenges.startMission();
    this.applyMissionSetup(m);
    gameLogger.info('MISSION', `startMission complete: ${m.id}`, {
      ms: Math.round((performance.now() - t0) * 100) / 100,
    });
  }

  private applyCanonUnlocks(
    weapons?: WeaponId[],
    horseTier?: HorseTier,
    equipWeapon?: WeaponId,
    lockWeapons?: WeaponId[],
    setAlias?: string,
    addItem?: string,
    rep?: Partial<Record<string, number>>
  ): void {
    if (weapons && weapons.length > 0) {
      const added: string[] = [];
      for (const w of weapons) {
        if (!this.inventory.unlockedWeapons.includes(w)) {
          this.inventory.unlockedWeapons.push(w);
          added.push(WEAPONS[w].name);
        }
      }
      if (added.length > 0) {
        this.ui.hud.showToast(`Ontgrendeld: ${added.join(', ')}`, 'gold');
      }
    }
    if (lockWeapons && lockWeapons.length > 0) {
      this.inventory.unlockedWeapons = this.inventory.unlockedWeapons.filter((w) => !lockWeapons.includes(w));
      if (!this.inventory.unlockedWeapons.includes('fists')) {
        this.inventory.unlockedWeapons.unshift('fists');
      }
      if (lockWeapons.includes(this.player.equippedWeapon)) {
        this.player.setWeapon('fists');
      }
      this.ui.hud.showToast('Wapens in beslag genomen!', 'crimson');
    }
    if (equipWeapon && this.inventory.unlockedWeapons.includes(equipWeapon)) {
      this.player.setWeapon(equipWeapon);
    }
    if (horseTier && horseTier !== this.horse.tier) {
      const wasHidden = this.horse.tier === 'none';
      this.horse.setHorseTier(horseTier);
      if (wasHidden && horseTier !== 'none') {
        this.horse.setPosition(
          this.player.position.x + 3.2,
          this.player.position.z - 2.6,
          (x, z) => this.worldManager.getHeightAt(x, z)
        );
      }
      if (horseTier === 'mustang') {
        this.ui.hud.showToast('Je hebt je Spoorweg-Mustang ontvangen! Fluit [H] of stijg op [E]', 'gold');
      } else if (horseTier === 'hatatitla') {
        this.ui.hud.showToast('Winnetou schenkt je Hatatitla, de tweeling van Iltschi!', 'gold');
      }
    }
    if (setAlias) {
      this.canonAlias = setAlias;
      this.honor.westmanTitle = setAlias;
      this.ui.hud.showToast(`Vanaf vandaag heet je: ${setAlias}!`, 'gold');
    }
    if (addItem && !this.canonItems.has(addItem)) {
      this.canonItems.add(addItem);
      const niceItem =
        addItem === 'winnetou_hairlock'
          ? "Winnetou's haarlok (bewijs van redding!)"
          : addItem === 'grizzly_claws'
            ? 'Berenklauwen-trofee'
            : addItem;
      this.ui.hud.showToast(`Voorwerp ontvangen: ${niceItem}`, 'green');
    }
    if (rep) {
      for (const [tribeKey, delta] of Object.entries(rep)) {
        if (typeof delta === 'number') {
          this.tribes.adjustReputation(tribeKey as TribeId, delta);
        }
      }
    }
  }

  private applyMissionSetup(m: MissionDef): void {
    const t0 = performance.now();
    if (this.worldManager.currentRegionId !== m.region) {
      this.applyRegionEnvironment(m.region);
      this.worldManager.loadRegion(m.region, this.quality.getPreset());
      this.parkour.setClimbables(this.worldManager.climbables);
      this.skyWeather.setPalette(REGIONS[m.region].skyPalette);
      this.spawnWildlifeForRegion(m.region);
      this.townNPCs.populateRegion(
        m.region,
        (x, z) => this.worldManager.getHeightAt(x, z),
        this.worldManager.colliders
      );
    }

    // Hard canonical state-delta replay: guaranteed 0 canon bugs!
    const canon = computeCanonStateBeforeMission(m.id);
    this.inventory.unlockedWeapons = [...canon.weapons];
    this.canonAlias = canon.alias;
    this.canonItems = new Set(canon.items);
    this.player.setWeapon(canon.defaultEquipped);
    this.horse.setHorseTier(canon.horseTier);

    this.timeOfDay = m.timeOfDay;
    this.weather = m.weather;
    this.skyWeather.setWeather(m.weather);
    this.player.setCharacter(m.protagonist);
    this.player.isMounted = false;
    this.player.position.set(m.startPos.x, this.worldManager.getHeightAt(m.startPos.x, m.startPos.z), m.startPos.z);
    if (canon.horseTier !== 'none') {
      this.horse.setPosition(m.startPos.x + 2.8, m.startPos.z - 3.5, (x, z) => this.worldManager.getHeightAt(x, z));
    }
    this.cameraCtrl.yaw = m.id === 'b1_m05_bizonjacht' ? -1.35 : 0;
    this.cameraCtrl.pitch = 0.08;

    // Respawn companions
    this.clearCompanions();
    m.companions.forEach((cid, i) => {
      const c = new CompanionEntity(cid, i);
      c.position.set(m.startPos.x - 3 - i * 2, this.worldManager.getHeightAt(m.startPos.x, m.startPos.z), m.startPos.z - 2);
      this.companions.push(c);
      this.actorGroup.add(c.group);
    });

    if (m.id === 'b1_m21_hinderlaag_nugget') this.audio.setMood('ave_maria');
    else this.audio.setMood('explore');

    this.setMode('playing');
    this.ui.hud.showLocationBanner(`Winnetou I · ${m.title}`, this.canonAlias);
    if (m.id === 'b1_m05_bizonjacht') {
      this.ui.hud.showToast('💡 Tip: Sam zwaait zijn lasso! Kies Vanglasso ([Tab]) om bizons vast te zetten of de Berendoder.', 'gold');
    }
    this.setupStage();
    this.saveToSlot(0, 'Auto-save');
    gameLogger.info('MISSION', `applyMissionSetup: ${m.id}`, {
      ms: Math.round((performance.now() - t0) * 100) / 100,
      region: m.region,
      companions: m.companions,
      horseTier: canon.horseTier,
      equipped: canon.defaultEquipped,
    });
  }

  private setupStage(): void {
    const tSetup = performance.now();
    const stage = this.missions.getCurrentStage();
    this.clearEnemies();
    this.tracking.clearTracks();
    this.survey.clear();
    this.targetPractice.clear();
    this.lasso.clear();
    this.swimDuel.stop();
    this.player.isSwimming = false;
    this.sceneDirector.loadStageScene(stage, (x, z) => this.worldManager.getHeightAt(x, z));
    this.spectacles.loadForStage(stage, (x, z) => this.worldManager.getHeightAt(x, z));
    this.stealthMission.startStage(stage);
    this.shownBanterIndices.clear();
    this.stageActionBar = null;
    this.stageWindStatus = null;
    this.stageAlarmRecorded = false;

    if (!stage) return;
    this.stageStartDist = Math.max(
      1,
      Math.hypot(this.player.position.x - stage.targetLocation.x, this.player.position.z - stage.targetLocation.z)
    );
    if (stage.banter) {
      stage.banter.forEach((b, i) => {
        if (b.triggerDistRatio === undefined && i === 0) {
          this.shownBanterIndices.add(i);
          this.ui.hud.showBanter(b.speaker, b.text, 5.2);
        }
      });
    }
    if (stage.timeOfDay !== undefined) this.timeOfDay = stage.timeOfDay;
    if (stage.weather) {
      this.weather = stage.weather;
      this.skyWeather.setWeather(stage.weather);
    }
    this.worldManager.setSetPiece(stage.setPiece);

    if (stage.narrationId) {
      this.narrator.startBlock(stage.narrationId);
    }

    if (stage.type === 'survey' && stage.surveyPoints && stage.surveyPoints.length > 0) {
      this.survey.setup(stage.surveyPoints, (x, z) => this.worldManager.getHeightAt(x, z));
    }

    if (stage.type === 'target_practice' && stage.targets && stage.targets.length > 0) {
      this.targetPractice.setup(stage.targets, (x, z) => this.worldManager.getHeightAt(x, z));
    }

    const tx = stage.targetLocation.x;
    const tz = stage.targetLocation.z;
    const ty = this.worldManager.getHeightAt(tx, tz);
    this.tracking.setMissionBeacon(tx, ty, tz, true, stage.type === 'combat' || stage.type === 'defend' ? 0xe03c36 : 0xf2c14e);

    if (stage.type === 'swim_duel') {
      const match = stage.title.match(/Fase\s*(\d)/i);
      const phaseNum = match ? Number(match[1]) : 1;
      this.swimDuel.startPhase(phaseNum);
      this.player.isSwimming = true;
      this.player.isMounted = false;
      this.player.position.set(tx, ty + 0.05, tz);
      this.player.setWeapon('fists');
      this.cameraCtrl.yaw = -0.25;
      this.cameraCtrl.pitch = 0.06;
      const chief = new EnemyEntity(
        'swim_chief_intschu',
        'Intschu-tschuna',
        'bandit',
        tx + 2.5,
        tz - 8.5,
        'intschu_tschuna',
        true,
        1.0
      );
      chief.position.y = this.worldManager.getHeightAt(tx + 2.5, tz - 8.5) + 0.02;
      this.enemies.push(chief);
      this.actorGroup.add(chief.group);
    }

    if (stage.trackStart) {
      this.tracking.buildTrackTrail(stage.trackStart, { x: tx, z: tz }, (x, z) => this.worldManager.getHeightAt(x, z));
    }

    if (stage.stealthPatrols && stage.stealthPatrols.length > 0) {
      const diff = this.difficulty.getPreset();
      for (const sp of stage.stealthPatrols) {
        const startWp = sp.waypoints[0] ?? stage.targetLocation;
        const guard = new EnemyEntity(
          `patrol_${stage.id}_${sp.id}`,
          sp.label,
          sp.archetype,
          startWp.x,
          startWp.z,
          undefined,
          false,
          diff.enemyHpMult
        );
        guard.patrolWaypoints = sp.waypoints;
        guard.customVisionRange = sp.visionRange ?? 17;
        guard.requireTakedown = Boolean(sp.requireTakedown);
        this.enemies.push(guard);
        this.actorGroup.add(guard.group);
      }
    }

    if (stage.enemyGroup) {
      const eg = stage.enemyGroup;
      const diff = this.difficulty.getPreset();
      for (let i = 0; i < eg.count; i++) {
        const ang = (i / Math.max(1, eg.count)) * Math.PI * 2;
        const r = 6 + (i % 2) * 4;
        const ex = tx + Math.cos(ang) * r;
        const ez = tz + Math.sin(ang) * r;
        const isBoss = i === 0 && Boolean(eg.bossName);
        const enemy = new EnemyEntity(
          `enemy_${stage.id}_${i}`,
          isBoss ? eg.bossName! : `${eg.label} ${i + 1}`,
          eg.archetype,
          ex,
          ez,
          isBoss ? eg.bossCharacterId : undefined,
          isBoss,
          diff.enemyHpMult
        );
        this.enemies.push(enemy);
        this.actorGroup.add(enemy.group);
      }
      this.audio.setMood('combat');
    }

    if (stage.wildlifeType) {
      const spawnCount = stage.wildlifeType === 'bison' ? Math.max(stage.herdSize ?? 20, stage.count ?? 1, 20) : (stage.count ?? 1);
      for (let i = 0; i < spawnCount; i++) {
        const ang = (i / Math.max(1, spawnCount)) * Math.PI * 2 + (i % 3) * 0.18;
        const rad = stage.wildlifeType === 'bison' ? (i === 0 ? 0 : 7 + (i % 5) * 6.5) : 6 + i * 4;
        const wx = tx + Math.cos(ang) * rad;
        const wz = tz + Math.sin(ang) * rad;
        const variant =
          stage.wildlifeType === 'bison'
            ? i % 6 === 0
              ? 'bull'
              : i % 5 === 0
                ? 'calf'
                : 'cow'
            : undefined;
        const w = new WildlifeEntity(`quest_wild_${stage.id}_${i}`, stage.wildlifeType, wx, wz, {
          isBull: stage.wildlifeType === 'bison' && variant === 'bull',
          variant,
          herdCenter: stage.wildlifeType === 'bison' ? { x: tx, z: tz } : undefined,
        });
        this.wildlife.push(w);
        this.actorGroup.add(w.group);
      }
    }

    const distToTarget = Math.round(
      Math.hypot(this.player.position.x - tx, this.player.position.z - tz)
    );
    const ms = Math.round((performance.now() - tSetup) * 100) / 100;
    gameLogger.log(ms > 80 ? 'WARN' : 'INFO', 'STAGE', `setupStage: ${stage.id}`, {
      missionId: this.missions.currentMission.id,
      stageIndex: this.missions.stageIndex,
      type: stage.type,
      title: stage.title,
      target: `${Math.round(tx)},${Math.round(tz)}`,
      dist: distToTarget,
      enemyCount: this.enemies.length,
      wildlifeCount: this.wildlife.length,
      ms,
    });
  }

  private advanceMissionStage(): void {
    const finishedStage = this.missions.getCurrentStage();
    if (finishedStage) {
      this.applyCanonUnlocks(
        finishedStage.unlockWeapons,
        finishedStage.unlockHorse,
        finishedStage.equipWeapon,
        finishedStage.lockWeapons,
        finishedStage.setAlias,
        finishedStage.addItem,
        finishedStage.rep
      );
    }
    const res = this.missions.advanceStage();
    if (!res.missionCompleted) {
      gameLogger.info('STAGE', `Stage advanced`, {
        missionId: this.missions.currentMission.id,
        fromStage: finishedStage?.id ?? null,
        toStage: res.stage?.id ?? null,
        stageIndex: this.missions.stageIndex,
        title: res.stage?.title ?? null,
      });
      this.ui.hud.showToast(`Nieuw doel: ${res.stage?.title}`, 'gold');
      this.setupStage();
      return;
    }
    gameLogger.info('MISSION', `Mission completed: ${this.missions.currentMission.id}`, {
      fromStage: finishedStage?.id ?? null,
      nextMission: res.nextMission?.id ?? null,
    });

    // Grant mission rewards (scaled by gameplay difficulty!)
    const r = this.missions.currentMission.rewards;
    const rewardMult = this.difficulty.getPreset().rewardMult;
    const moneyReward = Math.round(r.money * rewardMult);
    this.inventory.money += moneyReward;
    this.applyHonor(r.honor);
    r.codexIds?.forEach((c) => this.unlockedCodex.add(c));
    if (r.westmanTitle) this.honor.westmanTitle = r.westmanTitle;
    if (r.unlockWeapon && !this.inventory.unlockedWeapons.includes(r.unlockWeapon)) {
      this.inventory.unlockedWeapons.push(r.unlockWeapon);
      this.ui.hud.showToast(`Legendarisch wapen vrijgespeeld: ${WEAPONS[r.unlockWeapon].name}!`, 'gold');
    }
    this.applyCanonUnlocks(r.unlockWeapons, r.unlockHorse);

    const finishedMission = this.missions.currentMission;
    const summary = this.challenges.evaluate(finishedMission, true);
    const unlockLabels: string[] = [];
    if (r.unlockWeapon) unlockLabels.push(WEAPONS[r.unlockWeapon].name);
    if (r.unlockWeapons) r.unlockWeapons.forEach((wid) => unlockLabels.push(WEAPONS[wid].name));
    if (r.unlockHorse === 'hatatitla') unlockLabels.push('Hatatitla');
    else if (r.unlockHorse === 'mustang') unlockLabels.push('Spoorweg-Mustang');

    this.pendingNextMissionId = res.nextMission?.id ?? null;
    this.saveToSlot(0, 'Auto-save');
    this.audio.playHonorChime(true);
    this.setMode('debrief');
    this.ui.debrief.open(
      finishedMission,
      summary,
      moneyReward,
      r.honor,
      res.nextMission?.title,
      unlockLabels
    );
  }

  private spawnWildlifeForRegion(regionId: RegionId): void {
    for (const w of this.wildlife) this.actorGroup.remove(w.group);
    this.wildlife = [];
    const region = REGIONS[regionId];
    let idx = 0;
    for (const zone of region.huntingZones) {
      for (const species of zone.species) {
        const count = species === 'bison' ? (zone.herdCount ?? 18) : species === 'deer' || species === 'mustang' ? 5 : 3;
        for (let k = 0; k < count; k++) {
          let wx = zone.x;
          let wz = zone.z;
          for (let attempt = 0; attempt < 8; attempt++) {
            const ang = (k / count) * Math.PI * 2 + Math.random() * 0.45 + attempt * 0.7;
            const r = species === 'bison' ? Math.sqrt((k + 0.5) / count) * zone.radius * 0.52 : Math.random() * zone.radius * 0.6;
            const cx = zone.x + Math.cos(ang) * r;
            const cz = zone.z + Math.sin(ang) * r;
            if (this.worldManager.getHeightAt(cx, cz) >= region.waterLevel + 0.35) {
              wx = cx;
              wz = cz;
              break;
            }
          }
          const variant =
            species === 'bison'
              ? k % 6 === 0
                ? 'bull'
                : k % 5 === 0
                  ? 'calf'
                  : 'cow'
              : undefined;
          const w = new WildlifeEntity(
            `w_${regionId}_${idx++}`,
            species,
            wx,
            wz,
            species === 'bison' ? { isBull: variant === 'bull', variant, herdCenter: { x: zone.x, z: zone.z } } : undefined
          );
          this.wildlife.push(w);
          this.actorGroup.add(w.group);
        }
      }
    }
  }

  private clearCompanions(): void {
    for (const c of this.companions) this.actorGroup.remove(c.group);
    this.companions = [];
  }

  private clearEnemies(): void {
    for (const e of this.enemies) this.actorGroup.remove(e.group);
    this.enemies = [];
  }

  private applyHonor(delta: number): void {
    if (delta === 0) return;
    HonorSurvivalSystem.adjustHonor(this.honor, delta);
    this.ui.hud.showHonorChange(this.honor, delta);
    this.audio.playHonorChime(delta > 0);
  }

  private saveToSlot(slotId: number, label: string): void {
    SaveSystem.save(slotId, {
      slotId,
      timestamp: Date.now(),
      label,
      currentBookId: this.missions.currentMission.bookId,
      currentMissionId: this.missions.currentMission.id,
      completedMissionIds: this.missions.exportCompleted(),
      completedSideQuestIds: Array.from(this.missions.completedSideQuestIds),
      region: this.worldManager.currentRegionId,
      playerPos: { x: this.player.position.x, z: this.player.position.z },
      protagonist: this.player.characterId,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      stats: { ...this.stats },
      honor: { ...this.honor },
      bounty: { amount: 0, wantedLevel: 0, region: null },
      inventory: JSON.parse(JSON.stringify(this.inventory)),
      discoveredLandmarks: Array.from(this.discoveredLandmarks),
      unlockedCodexIds: Array.from(this.unlockedCodex),
      horseTier: this.horse.tier,
      canonAlias: this.canonAlias,
      canonItems: Array.from(this.canonItems),
      ...this.narrator.exportState(),
      syncedViewpoints: this.viewpoints.exportSynced(),
      ...this.tribes.exportState(),
      missionMedals: this.challenges.exportMedals(),
    });
    gameLogger.info('MISSION', `Saved to slot ${slotId}`, {
      label,
      missionId: this.missions.currentMission.id,
      stageIndex: this.missions.stageIndex,
    });
    if (slotId > 0) this.ui.hud.showToast(`Opgeslagen in ${label}`, 'green');
  }

  private applySave(data: NonNullable<ReturnType<typeof SaveSystem.load>>): void {
    this.stats = data.stats;
    this.honor = data.honor;
    this.inventory = data.inventory;
    this.discoveredLandmarks = new Set(data.discoveredLandmarks);
    this.unlockedCodex = new Set(data.unlockedCodexIds);
    this.viewpoints.importSynced(data.syncedViewpoints);
    this.tribes.importState(data);
    this.narrator.importState(data);
    this.challenges.importMedals(data.missionMedals);
    this.missions.importCompleted(data.completedMissionIds);
    this.startMission(data.currentMissionId);
    if (data.canonAlias) this.canonAlias = data.canonAlias;
    if (data.canonItems) this.canonItems = new Set(data.canonItems);
    if (data.horseTier) this.horse.setHorseTier(data.horseTier);
  }

  private handlePrimaryAction(): void {
    if (this.swimDuel.active) {
      const res = this.swimDuel.triggerStrike();
      if (res.ok) {
        this.audio.playShot('fists');
        this.cameraCtrl.addShake(0.3);
        this.ui.hud.showToast('👊 Shatterhand-vuistslag! Intschu-tschuna bewusteloos!', 'green');
        if (res.phaseCompleted) this.advanceMissionStage();
      }
      return;
    }

    const wId = this.player.equippedWeapon;
    const def = WEAPONS[wId];

    if (wId !== 'fists' && wId !== 'bow' && wId !== 'binoculars') {
      this.narrator.interruptByCombat();
    }

    // If Dead Eye is active, mark closest aimed target instead of firing immediately!
    if (this.combat.deadEyeActive) {
      const target = this.findAimTarget(def.range);
      if (target && target instanceof EnemyEntity) {
        const curStage = this.missions.getCurrentStage();
        const isDualKnee = curStage?.type === 'disarm_deadeye' && (curStage.deadEyePartsRequired ?? 0) >= 2;
        const zone = isDualKnee ? 'limb' : 'weapon';
        const mark = this.combat.addDeadEyeMark(target, zone);
        if (mark) {
          this.audio.playDeadEyeMark();
          if (isDualKnee) {
            const count = this.combat.deadEyeMarks.filter((m) => m.targetId === target.id).length;
            this.ui.hud.showToast(
              count >= 2
                ? `🎯 Beide knieën van ${target.name} gemarkeerd (${count}/2)! Druk [R] om te vuren!`
                : `🎯 Eerste knie gemarkeerd (${count}/2) — klik nog eens voor de tweede knie!`,
              'gold'
            );
          } else {
            this.ui.hud.showToast(`🎯 Gemarkeerd: ${target.name} (Wapen — +Eer)`, 'gold');
          }
        }
      }
      return;
    }

    if (this.fireCooldown > 0) return;
    if (def.magazineSize > 0) {
      if (this.inventory.magazine[wId] <= 0) {
        const loaded = this.combat.reloadWeapon(wId, this.inventory.ammo, this.inventory.magazine);
        this.ui.hud.showToast(loaded > 0 ? 'Herladen...' : 'Geen munitie!', loaded > 0 ? 'blue' : 'crimson');
        return;
      }
      this.inventory.magazine[wId]--;
      this.inventory.weaponCleanliness[wId] = Math.max(20, this.inventory.weaponCleanliness[wId] - 0.6);
    }

    this.fireCooldown = 1 / def.fireRate;
    this.audio.playShot(wId);
    this.cameraCtrl.addShake(wId === 'baerentoeter' ? 0.55 : wId === 'fists' ? 0.18 : 0.28);
    if (wId !== 'fists' && wId !== 'bowie_knife' && wId !== 'bow' && wId !== 'lasso' && wId !== 'binoculars') {
      this.spectacles.triggerMuzzleSmoke(this.player.position.x, this.player.position.y + 1.45, this.player.position.z, wId === 'baerentoeter' ? 1.8 : 1.0);
      this.townNPCs.triggerGunshotPanic(this.player.position.x, this.player.position.z, 42);
    }

    if (wId === 'smoke_pouch') {
      const center = { x: this.player.position.x, z: this.player.position.z };
      const count = this.combat.applySmokeCloud(center, this.enemies, 13, 6.0);
      const sg = new THREE.Group();
      const sMat = new THREE.MeshBasicMaterial({ color: 0xc2c8cc, transparent: true, opacity: 0.42, depthWrite: false });
      for (let i = 0; i < 6; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.4 + (i % 3) * 0.9, 10, 8), sMat);
        puff.position.set(center.x + (i - 2.5) * 1.6, this.player.position.y + 1.4, center.z + Math.sin(i * 1.8) * 2.0);
        sg.add(puff);
      }
      this.sceneManager.scene.add(sg);
      this.smokeEffects.push({ group: sg, life: 5.5 });
      this.ui.hud.showToast(`💨 Rookbuidel! ${count} vijanden verblind (6s)`, 'blue');
      return;
    }

    const origin = this.sceneManager.camera.position.clone();
    const dir = new THREE.Vector3();
    this.sceneManager.camera.getWorldDirection(dir);
    const hitPoint = origin.clone().addScaledVector(dir, Math.min(80, def.range));

    // Check shooting-range targets first (Mr. Henry, Colt from horseback, Apache bow, epilogue)
    if (this.targetPractice.hasActiveTargets() && wId !== 'fists' && wId !== 'binoculars') {
      const rangeTarget = this.targetPractice.findAimTarget(
        origin,
        dir,
        Math.max(def.range, 140),
        Math.min(this.difficulty.getPreset().aimConeDot, 0.96)
      );
      if (rangeTarget) {
        const res = this.targetPractice.hitTarget(rangeTarget.id);
        this.projectiles.spawnTracer(
          this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
          new THREE.Vector3(rangeTarget.x, rangeTarget.y + 1.55, rangeTarget.z),
          0xffd166
        );
        if (res.ok) {
          this.challenges.recordShot(true);
          this.spectacles.triggerTargetSplinters(rangeTarget.x, rangeTarget.y + 1.55, rangeTarget.z);
          this.audio.playParryClang();
          this.ui.hud.showToast(`🎯 Raak! Schietschijf ${res.hitCount}/${res.total}`, 'green');
          if (this.companions.length > 0 && Math.random() < 0.7) {
            const cheerer = this.companions[0].name.split('(')[0].trim();
            const line =
              this.companions[0].id === 'mr_henry'
                ? 'Prachtig schot, mijn jongen!'
                : this.companions[0].id === 'winnetou'
                  ? 'Uff! Mijn broeder heeft het oog van de arend.'
                  : 'Hihihi! Recht in de roos, als ik me niet vergis!';
            this.ui.hud.showToast(`${cheerer}: “${line}”`, 'gold');
          }
          if (res.completedAll) this.advanceMissionStage();
        }
        return;
      }
    }

    const target = this.findAimTarget(def.range);

    // Interactive 3D Thrown Lasso for Player (enemies, bison & mustang taming!)
    if (wId === 'lasso') {
      const fromFn = () => this.player.position.clone().add(new THREE.Vector3(0, this.player.isMounted ? 2.25 : 1.75, 0));
      if (target instanceof EnemyEntity) {
        const res = this.combat.resolveShot('lasso', target, 'torso', 100, 1.0);
        if (res.newStatus) target.applyStatus(res.newStatus);
        if (res.honorDelta !== 0) this.applyHonor(res.honorDelta);
        this.lasso.spawnRope(fromFn, () => new THREE.Vector3(target.position.x, target.position.y + 1.2, target.position.z), 3.4);
        this.ui.hud.showToast(`🪢 ${res.message ?? `${target.name} gevangen met de lasso!`}`, 'green');
      } else if (target instanceof WildlifeEntity) {
        const outcome = resolveLassoWildlife(target.species);
        target.applyLasso(outcome.duration);
        this.lasso.spawnRope(fromFn, () => target.position.clone().add(new THREE.Vector3(0, target.species === 'bison' ? 1.55 : 1.2, 0)), outcome.duration);
        this.applyHonor(outcome.honorDelta);
        this.ui.hud.showToast(outcome.message, 'green');
        const stage = this.missions.getCurrentStage();
        if (target.species === 'mustang' && stage?.type === 'hunt' && stage.wildlifeType === 'mustang') {
          target.alive = false;
          target.harvested = true;
          this.missions.huntCounter++;
        }
      } else {
        const throwTo = this.player.position.clone().addScaledVector(dir, 14);
        throwTo.y = this.worldManager.getHeightAt(throwTo.x, throwTo.z) + 1.1;
        this.lasso.spawnRope(fromFn, throwTo, 0.9);
      }
      return;
    }

    if (target instanceof EnemyEntity) {
      this.challenges.recordShot(true);
      const res = this.combat.resolveShot(
        wId,
        target,
        wId === 'fists' ? 'head' : 'torso',
        this.inventory.weaponCleanliness[wId],
        this.difficulty.getPreset().playerDamageMult
      );
      if (res.newStatus) {
        target.applyStatus(res.newStatus);
        if (wId === 'fists' && res.newStatus === 'knocked_out') {
          this.spectacles.triggerShatterhandImpact(target.position.x, target.position.y + 1.2, target.position.z);
          this.postFX.triggerImpactFlash(0.65);
          this.counterSlowTimer = 0.28;
        }
        const nonLethal = res.newStatus !== 'dead';
        const isApache = target.name.toLowerCase().includes('apache') || target.name.toLowerCase().includes('winnetou');
        this.challenges.recordKill(isApache, nonLethal);
      }
      if (res.honorDelta !== 0) this.applyHonor(res.honorDelta);
      if (res.message) this.ui.hud.showToast(res.message, res.honorDelta > 0 ? 'green' : 'gold');
      this.projectiles.spawnTracer(
        this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        new THREE.Vector3(target.position.x, target.position.y + 1.3, target.position.z)
      );
    } else if (target instanceof WildlifeEntity) {
      this.challenges.recordShot(true);
      const weakSpot = wId === 'baerentoeter' || wId === 'silberbuechse' || wId === 'bow';
      const died = target.takeDamage(def.damage, weakSpot);
      this.projectiles.spawnTracer(
        this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        target.position.clone().add(new THREE.Vector3(0, 1.1, 0))
      );
      // Realistic bison herd stampede triggered by gunfire!
      if (target.species === 'bison') {
        const sdx = target.position.x - this.player.position.x;
        const sdz = target.position.z - this.player.position.z;
        for (const other of this.wildlife) {
          if (other.species === 'bison' && other.alive && Math.hypot(other.position.x - target.position.x, other.position.z - target.position.z) < 48) {
            other.triggerStampede(sdx, sdz);
          }
        }
      }
      if (died) {
        const stage = this.missions.getCurrentStage();
        if (stage?.type === 'hunt' && stage.harvestRequired) {
          this.ui.hud.showToast(`${target.name} geveld! Loop ernaartoe en druk [F] om uit te benen.`, 'gold');
        } else {
          const msg = HonorSurvivalSystem.harvestAnimal(this.inventory, target.species);
          target.harvested = true;
          this.ui.hud.showToast(`Jacht geslaagd! ${msg}`, 'green');
          if (stage?.type === 'hunt' && (!stage.wildlifeType || target.species === stage.wildlifeType)) {
            this.missions.huntCounter++;
          }
        }
      }
    } else if (def.magazineSize > 0) {
      this.challenges.recordShot(false);
      this.projectiles.spawnTracer(
        this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        hitPoint
      );
    }
  }

  private findAimTarget(maxRange: number): EnemyEntity | WildlifeEntity | null {
    const camPos = this.sceneManager.camera.position;
    const camDir = new THREE.Vector3();
    this.sceneManager.camera.getWorldDirection(camDir);

    let best: EnemyEntity | WildlifeEntity | null = null;
    let bestScore = this.difficulty.getPreset().aimConeDot;

    for (const e of this.enemies) {
      if (e.status !== 'alive') continue;
      const toE = new THREE.Vector3(e.position.x - camPos.x, e.position.y + 1.2 - camPos.y, e.position.z - camPos.z);
      const dist = toE.length();
      if (dist > maxRange) continue;
      const dot = toE.normalize().dot(camDir);
      if (dot > bestScore) {
        bestScore = dot;
        best = e;
      }
    }
    for (const w of this.wildlife) {
      if (!w.alive) continue;
      const toW = new THREE.Vector3(w.position.x - camPos.x, w.position.y + 1.0 - camPos.y, w.position.z - camPos.z);
      const dist = toW.length();
      if (dist > maxRange) continue;
      const dot = toW.normalize().dot(camDir);
      if (dot > bestScore) {
        bestScore = dot;
        best = w;
      }
    }
    return best;
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    const tFrameStart = performance.now();
    const phases: Record<string, number> = {};
    let tPhase = tFrameStart;
    const markPhase = (name: string): void => {
      const tNow = performance.now();
      phases[name] = Math.round((tNow - tPhase) * 100) / 100;
      tPhase = tNow;
    };

    try {
      const unclampedDt = Math.max(0.0001, (now - this.lastFrameTime) / 1000);
      const rawDt = Math.min(0.05, unclampedDt);
      this.lastFrameTime = now;
      this.fpsFrames++;
      this.fpsTimer += unclampedDt;
      if (this.fpsTimer >= 0.5) {
        this.fps = Math.round(this.fpsFrames / this.fpsTimer);
        this.fpsFrames = 0;
        this.fpsTimer = 0;
      }
      this.counterSlowTimer = Math.max(0, this.counterSlowTimer - rawDt);
      const timeScale =
        this.mode === 'weapon_wheel'
          ? 0.25
          : this.combat.deadEyeActive
            ? 0.22
            : this.counterSlowTimer > 0
              ? 0.28
              : 1.0;
      const dt = rawDt * timeScale;
      this.elapsed += dt;
      this.fireCooldown = Math.max(0, this.fireCooldown - rawDt);

      // Diagnostic overlay hotkey (works even on title/modal screens)
      if (this.input.consumeJustPressed('F9')) {
        const opened = this.ui.debugLog.toggle();
        gameLogger.info('INPUT', 'Debug overlay toggled via F9', { open: opened });
      }

      // Global modal hotkeys
    if (this.mode !== 'title') {
      if (this.input.consumeJustPressed('KeyM')) {
        if (this.mode === 'map') this.setMode('playing');
        else this.openWorldMap();
      }
      if (this.input.consumeJustPressed('KeyJ')) {
        if (this.mode === 'journal') this.setMode('playing');
        else {
          this.setMode('journal');
          this.ui.journal.open(
            this.missions.completedMissionIds,
            this.missions.currentMission.id,
            this.viewpoints.syncedIds,
            this.tribes.getAllTribes(),
            {
              blocks: this.narrator.getAllBlocks(),
              unlockedIds: this.narrator.unlockedIds,
              completedIds: this.narrator.completedIds,
            },
            this.challenges.exportMedals()
          );
        }
      }
      if (this.input.consumeJustPressed('ArrowRight') || this.input.consumeJustPressed('Period')) {
        this.narrator.skipParagraph();
      }
      if (this.input.consumeJustPressed('KeyX')) {
        this.narrator.skipAll();
      }
      if (this.input.consumeJustPressed('KeyK')) {
        if (this.mode === 'campfire') this.setMode('playing');
        else {
          this.setMode('campfire');
          const curStage = this.missions.getCurrentStage();
          const activeShop =
            curStage?.shopBundle
              ? {
                  bundle: curStage.shopBundle,
                  onBuy: () => this.completeQuestShopPurchase(curStage.shopBundle!),
                }
              : undefined;
          this.ui.campShop.openCampfire(this.inventory, activeShop);
        }
      }
      if (this.mode === 'shop' && this.activeQuestShopPurchase) {
        if (this.input.consumeJustPressed('Enter') || this.input.consumeJustPressed('Space')) {
          const buy = this.activeQuestShopPurchase;
          this.activeQuestShopPurchase = null;
          buy();
        }
      }
      if (this.input.consumeJustPressed('Tab')) {
        if (this.mode === 'weapon_wheel') this.setMode('playing');
        else {
          this.setMode('weapon_wheel');
          this.ui.weaponWheel.open(this.player.equippedWeapon, this.inventory);
        }
      }
      if (this.input.consumeJustPressed('Escape')) {
        if (this.survey.activeTransit) this.survey.exitTransit();
        else if (this.mode === 'playing') this.setMode('paused');
        else if (this.mode !== 'dialogue' && this.mode !== 'cutscene') this.setMode('playing');
      }
      if (this.input.consumeJustPressed('Space') && (this.mode === 'dialogue' || this.mode === 'cutscene')) {
        this.ui.dialogue.advance();
      }
      if (this.mode === 'dialogue' || this.mode === 'cutscene') {
        if (this.input.consumeJustPressed('Digit1')) this.ui.dialogue.selectChoice(0);
        if (this.input.consumeJustPressed('Digit2')) this.ui.dialogue.selectChoice(1);
        if (this.input.consumeJustPressed('Digit3')) this.ui.dialogue.selectChoice(2);
      }
      if (this.mode === 'debrief') {
        if (this.input.consumeJustPressed('Space') || this.input.consumeJustPressed('Enter')) {
          this.ui.debrief.triggerNext();
        } else if (this.input.consumeJustPressed('Escape')) {
          this.pendingNextMissionId = null;
          this.setMode('playing');
        }
      }
      if (this.input.consumeJustPressed('F5')) {
        this.saveToSlot(0, 'Snel opgeslagen');
        this.ui.hud.showToast('Spel snel opgeslagen!', 'green');
      }
    }

    if (this.mode === 'playing') {
      this.timeOfDay = (this.timeOfDay + rawDt * 0.015) % 24;
      this.cameraCtrl.addLook(this.input.mouseDeltaX, this.input.mouseDeltaY);

      if (this.input.consumeJustPressed('KeyV')) this.cameraCtrl.cycleMode();
      if (this.input.consumeJustPressed('KeyC')) this.player.isCrouching = !this.player.isCrouching;
      if (this.input.consumeJustPressed('KeyH')) {
        if (this.horse.tier === 'none') {
          this.ui.hud.showToast('Je hebt nog geen paard — laat je eerst uitrusten door Sam Hawkens in St. Louis!', 'gold');
        } else {
          this.horse.state.call();
          this.audio.playWhistle();
          this.ui.hud.showToast(`Je fluit op ${this.horse.name}!`, 'blue');
        }
      }
      if (this.input.consumeJustPressed('KeyE')) {
        const curStage = this.missions.getCurrentStage();
        const distToInteract =
          curStage?.type === 'interact' && !this.player.isMounted
            ? Math.hypot(
                this.player.position.x - curStage.targetLocation.x,
                this.player.position.z - curStage.targetLocation.z
              )
            : Infinity;
        if (curStage?.type === 'interact' && !this.player.isMounted && distToInteract <= Math.max(curStage.radius, 14)) {
          gameLogger.info('INPUT', 'KeyE triggered interact stage', {
            stageId: curStage.id,
            dist: Math.round(distToInteract * 10) / 10,
          });
          this.handleContextActionF();
        } else if (this.horse.tier === 'none') {
          this.ui.hud.showToast('Je hebt nog geen paard — laat je eerst uitrusten door Sam Hawkens in St. Louis!', 'gold');
        } else if (!this.player.toggleMount(this.horse)) {
          this.ui.hud.showToast(`Fluit eerst met [H] om ${this.horse.name} te roepen`, 'gold');
        }
      }
      // RDR2 Minimal HUD toggle [I / ?] (F1 is hijacked by Brave!), Mute [O] & Cinematic [N]
      if (this.input.consumeJustPressed('KeyI') || this.input.consumeJustPressed('Slash')) {
        this.ui.hud.toggleControlsHint();
      }
      if (this.input.consumeJustPressed('KeyO')) {
        this.toggleMute();
      }
      if (this.input.consumeJustPressed('KeyN')) {
        this.cameraCtrl.cinematicMode = !this.cameraCtrl.cinematicMode;
        this.ui.hud.setCinematicMode(this.cameraCtrl.cinematicMode);
        this.ui.hud.showToast(
          this.cameraCtrl.cinematicMode ? '🎬 Cinematische Modus aan ([N] om te sluiten)' : 'Cinematische Modus uit',
          'gold'
        );
      }

      // AAA Rendering: toggle Golden Hour <-> Moody Overcast HDRI & atmosphere [L]
      if (this.input.consumeJustPressed('KeyL')) {
        this.lightingMood = this.lightingMood === 'golden_hour' ? 'moody_overcast' : 'golden_hour';
        this.applyRegionEnvironment(this.worldManager.currentRegionId);
        const prof = getLightingMoodProfile(this.lightingMood);
        this.ui.hud.showToast(
          this.lightingMood === 'moody_overcast'
            ? `🌧️ Sfeer: ${prof.label} (bewolkte HDRI, zware mist, natte klei)`
            : `🌅 Sfeer: ${prof.label} (gouden HDRI, zonnestralen, stof)` ,
          'gold'
        );
      }

      if (this.input.consumeJustPressed('KeyG')) {
        const active = this.tracking.toggleEagleEye();
        this.ui.hud.showToast(active ? 'Spoorzoekersblik geactiveerd' : 'Spoorzoekersblik uit', 'blue');
      }
      if (this.input.consumeJustPressed('KeyR')) {
        this.narrator.interruptByCombat();
        if (this.combat.deadEyeActive) {
          const curStage = this.missions.getCurrentStage();
          const isDualKnee = curStage?.type === 'disarm_deadeye' && (curStage.deadEyePartsRequired ?? 0) >= 2;
          const marksCountBefore = this.combat.deadEyeMarks.length;
          const results = this.combat.executeDeadEyeBurst(
            this.player.equippedWeapon,
            this.enemies,
            this.inventory.weaponCleanliness[this.player.equippedWeapon],
            this.difficulty.getPreset().playerDamageMult
          );
          if (isDualKnee && marksCountBefore >= 2) {
            const boss = this.enemies.find((e) => e.isBoss);
            if (boss) {
              boss.applyStatus('disarmed');
              this.challenges.recordDeadeyeDualKnee();
              this.challenges.recordKill(false, true);
              this.applyHonor(14);
              this.audio.playShot(this.player.equippedWeapon);
              this.spectacles.triggerDualKneeBurst(this.player.position, boss.position);
              this.postFX.triggerImpactFlash(0.85);
              this.counterSlowTimer = 0.36;
              this.ui.hud.showToast(
                `🎯 Dubbel knieschot! ${boss.name} voorgoed verlamd maar in leven (+14 Eer)!`,
                'green'
              );
              this.projectiles.spawnTracer(
                this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
                new THREE.Vector3(boss.position.x, boss.position.y + 0.5, boss.position.z),
                0xff6633
              );
              this.advanceMissionStage();
            }
          } else {
            results.forEach((res) => {
              this.challenges.recordShot(res.hit);
              const target = this.enemies.find((e) => e.id === res.targetId);
              if (target && res.newStatus) {
                target.applyStatus(res.newStatus);
                this.challenges.recordKill(
                  target.name.toLowerCase().includes('apache') || target.name.toLowerCase().includes('winnetou'),
                  res.newStatus !== 'dead'
                );
              }
              if (res.honorDelta) this.applyHonor(res.honorDelta);
              if (res.message) this.ui.hud.showToast(res.message, 'green');
              this.audio.playShot(this.player.equippedWeapon);
              if (target) {
                this.projectiles.spawnTracer(
                  this.player.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
                  new THREE.Vector3(target.position.x, target.position.y + 1.3, target.position.z),
                  0xff6633
                );
              }
            });
          }
        } else if (this.combat.toggleDeadEye(this.stats.deadEye)) {
          this.audio.playDeadEyeEnter();
          const curStage = this.missions.getCurrentStage();
          this.ui.hud.showToast(
            curStage?.type === 'disarm_deadeye'
              ? 'Scherpschutterblik! Klik 2× op Tangua voor beide knieën en druk weer [R]!'
              : 'Scherpschutterblik! Klik vijanden aan en druk weer [R]',
            'gold'
          );
        }
      }
      if (this.input.consumeJustPressed('Digit1')) this.squadCommand = 'follow';
      if (this.input.consumeJustPressed('Digit2')) this.squadCommand = 'stealth';
      if (this.input.consumeJustPressed('Digit3')) this.squadCommand = 'attack';

      if (this.input.scrollDelta !== 0) {
        const unlocked = WEAPON_ORDER.filter((id) => this.inventory.unlockedWeapons.includes(id));
        const curIdx = unlocked.indexOf(this.player.equippedWeapon);
        const nextIdx = (curIdx + this.input.scrollDelta + unlocked.length) % unlocked.length;
        this.player.setWeapon(unlocked[nextIdx]);
      }

      this.player.isAiming = this.input.rightDown || this.combat.deadEyeActive;
      if (this.survey.activeTransit) {
        const sf = (this.input.isDown('KeyW') ? 1 : 0) - (this.input.isDown('KeyS') ? 1 : 0);
        const sr = (this.input.isDown('KeyD') ? 1 : 0) - (this.input.isDown('KeyA') ? 1 : 0);
        this.survey.adjustSight(
          this.input.mouseDeltaX * 0.002 + sr * rawDt * 0.65,
          this.input.mouseDeltaY * 0.002 - sf * rawDt * 0.65
        );
        if (this.input.leftClicked || this.input.consumeJustPressed('Space')) {
          const res = this.survey.confirmStake();
          if (res.ok) {
            this.audio.playParryClang();
            this.applyHonor(4);
            this.ui.hud.showToast(`📐 Piketpaal geslagen: ${res.label} (+4 Eer)`, 'green');
            if (res.completedAll) this.advanceMissionStage();
          } else {
            this.ui.hud.showToast('Richt het kruis eerst precies op de rode jalonstok!', 'gold');
          }
        }
      } else if (this.input.leftClicked) {
        this.handlePrimaryAction();
      }

      // AC Pillar: Playable Winnetou toggle [U] (switches horse coat to Iltschi!)
      if (this.input.consumeJustPressed('KeyU')) {
        const canWinnetou = this.horse.tier === 'hatatitla' || this.worldManager.currentRegionId === 'canyons';
        if (!canWinnetou) {
          this.ui.hud.showToast('Je ontmoet Winnetou pas verderop in Boek 1!', 'gold');
        } else {
          const nextChar = this.player.characterId === 'winnetou' ? 'old_shatterhand' : 'winnetou';
          this.player.setCharacter(nextChar);
          if (nextChar === 'winnetou') {
            this.applyCanonUnlocks(['bow']);
            this.player.setWeapon('bow');
            if (this.horse.tier !== 'none') this.horse.setHorseTier('iltschi');
            this.ui.hud.showToast('🦅 Je speelt nu als WINNETOU op Iltschi (+25% klim-/sluipsnelheid, Apachen-Boog)', 'gold');
          } else {
            this.player.setWeapon(this.inventory.unlockedWeapons.includes('henrystutzen') ? 'henrystutzen' : 'fists');
            if (this.horse.tier === 'iltschi') this.horse.setHorseTier('hatatitla');
            this.ui.hud.showToast('Je speelt weer als OLD SHATTERHAND', 'gold');
          }
        }
      }

      // AC Pillar: Eagle Scout Kí-hi [T]
      if (this.input.consumeJustPressed('KeyT')) {
        const active = this.eagle.toggle(this.player.position, this.cameraCtrl.yaw);
        this.eagleMesh.visible = active;
        if (active) {
          this.audio.playEagleScreech();
          this.ui.hud.showToast('🦅 Adelaar-Verkenner Kí-hi — vlieg met WASD, markeer vijanden!', 'blue');
        }
      }

      // AC Pillar: Whistle Lure [B]
      if (this.input.consumeJustPressed('KeyB')) {
        this.challenges.recordWhistle();
        this.audio.playStealthWhistle();
        this.tracking.playWhistleVisual(this.player.position.x, this.player.position.y, this.player.position.z);
        const lured = TrackingStealthSystem.triggerWhistleLure(this.player.position.x, this.player.position.z, this.enemies);
        this.ui.hud.showToast(
          lured ? `Lokfluitje! ${lured.name} komt kijken (?)` : 'Lokfluitje — niemand in de buurt',
          lured ? 'blue' : 'gold'
        );
      }

      // AC Pillar: AC III Counter-Parry [Q] (also underwater parry in SwimDuel!)
      if (this.input.consumeJustPressed('KeyQ')) {
        if (this.swimDuel.active) {
          const pr = this.swimDuel.triggerParry();
          if (pr.ok) {
            this.challenges.recordCounterParry();
            this.audio.playParryClang();
            this.counterSlowTimer = 0.35;
            this.cameraCtrl.addShake(0.32);
            this.ui.hud.showToast('⚡ Mesarm geblokkeerd onder water!', 'green');
            if (pr.phaseCompleted) this.advanceMissionStage();
          }
        } else {
          const parryRes = this.combat.attemptCounter(this.player.equippedWeapon, this.enemies, this.player.position);
          if (parryRes) {
            this.challenges.recordCounterParry();
            const target = this.enemies.find((e) => e.id === parryRes.targetId);
            if (target && parryRes.newStatus) {
              target.applyStatus(parryRes.newStatus);
              this.challenges.recordKill(false, true);
            }
            this.applyHonor(parryRes.honorDelta);
            this.audio.playParryClang();
            if (target) {
              this.spectacles.triggerShatterhandImpact(target.position.x, target.position.y + 1.2, target.position.z);
            }
            this.postFX.triggerImpactFlash(0.75);
            this.counterSlowTimer = 0.35;
            this.cameraCtrl.addShake(0.32);
            if (parryRes.message) this.ui.hud.showToast(parryRes.message, 'green');
          }
        }
      }

      // AC Pillar: Context action [F] (Viewpoint Sync / Stealth & Air Takedown / War Drum Sabotage / Liberate Captive)
      if (this.input.consumeJustPressed('KeyF')) {
        this.handleContextActionF();
      }

      if (this.eagle.active) {
        const ef = (this.input.isDown('KeyW') ? 1 : 0) - (this.input.isDown('KeyS') ? 1 : 0);
        const er = (this.input.isDown('KeyD') ? 1 : 0) - (this.input.isDown('KeyA') ? 1 : 0);
        const eu = (this.input.isDown('Space') ? 1 : 0) - (this.input.isDown('KeyC') ? 1 : 0);
        this.eagle.yaw = this.cameraCtrl.yaw;
        const tagged = this.eagle.update(
          rawDt,
          ef,
          er,
          eu,
          this.worldManager.getHeightAt(this.eagle.x, this.eagle.z),
          this.enemies
            .filter((e) => e.status === 'alive')
            .map((e) => ({ id: e.id, x: e.position.x, y: e.position.y, z: e.position.z }))
        );
        if (tagged.length > 0) {
          this.audio.playDeadEyeMark();
          this.ui.hud.showToast(`🦅 ${tagged.length} vijand(en) gemarkeerd door Kí-hi!`, 'gold');
        }
        this.eagleMesh.position.set(this.eagle.x, this.eagle.y, this.eagle.z);
        this.eagleMesh.rotation.y = this.eagle.yaw;
        if (this.eagleMixer) {
          this.eagleMixer.update(rawDt * 1.15);
        } else if (this.eagleWings.length >= 2) {
          const flap = Math.sin(this.elapsed * 9) * 0.42;
          this.eagleWings[0].rotation.z = flap;
          this.eagleWings[1].rotation.z = -flap;
        }
      } else {
        // Viewpoint Sync orbit & Leap of Faith update
        const vpState = this.viewpoints.update(rawDt);
        if (vpState.divePos) {
          this.player.position.set(vpState.divePos.x, vpState.divePos.y, vpState.divePos.z);
          if (vpState.diveCompleted) {
            this.ui.hud.showToast('🦅 Vertrouwenssprong! Verborgen in de landing.', 'green');
          }
        }

        const moveF = (this.input.isDown('KeyW') ? 1 : 0) - (this.input.isDown('KeyS') ? 1 : 0);
        const moveR = (this.input.isDown('KeyD') ? 1 : 0) - (this.input.isDown('KeyA') ? 1 : 0);
        const sprinting = this.input.isDown('ShiftLeft') || this.input.isDown('ShiftRight');
        const jumpPressed = this.input.consumeJustPressed('Space');
        const agility = this.player.characterId === 'winnetou' ? 1.25 : 1.0;

        // Check Leap of Faith from top of synced/unsynced viewpoint!
        const nearbyTopVp = getViewpointsForRegion(this.worldManager.currentRegionId).find(
          (vp) =>
            Math.hypot(this.player.position.x - vp.x, this.player.position.z - vp.z) <= 4.5 &&
            this.player.position.y >= this.worldManager.getHeightAt(vp.x, vp.z) + vp.towerHeight - 1.5
        );
        if (jumpPressed && nearbyTopVp && !this.viewpoints.activeDive) {
          this.activeClimb = null;
          this.audio.playLeapOfFaith();
          const landY = this.worldManager.getHeightAt(nearbyTopVp.landingX, nearbyTopVp.landingZ);
          this.viewpoints.startLeapOfFaith(nearbyTopVp, this.player.position, landY);
        } else if (!this.viewpoints.activeDive) {
          // Check Parkour climb!
          if (!this.activeClimb && jumpPressed && !this.player.isMounted) {
            const vol = this.parkour.findClimbableAt(this.player.position.x, this.player.position.y, this.player.position.z);
            if (vol) {
              this.activeClimb = vol;
              this.viewpoints.inHaycart = false;
            }
          }
          if (this.activeClimb) {
            const res = this.parkour.stepClimb(this.player.position, this.activeClimb, moveF || 0.4, rawDt, agility);
            this.player.position.y = res.y;
            if (res.reachedTop || res.releasedBottom) this.activeClimb = null;
          } else {
            if (Math.abs(moveF) > 0 || Math.abs(moveR) > 0) this.viewpoints.inHaycart = false;
            this.player.update(
              dt,
              moveF,
              moveR,
              sprinting,
              jumpPressed,
              this.cameraCtrl.getForwardXZ(),
              this.cameraCtrl.getRightXZ(),
              this.horse,
              (x, z) => this.worldManager.getHeightAt(x, z),
              940,
              this.worldManager.colliders
            );
          }
        }
      }
      const sprinting = this.input.isDown('ShiftLeft') || this.input.isDown('ShiftRight');
      this.horse.updateAI(dt, this.player.position, this.player.isMounted, (x, z) => this.worldManager.getHeightAt(x, z));
      this.stats.horseStamina = this.horse.state.stamina;
      this.stats.horseBonding = this.horse.state.bondingLevel;
      const diff = this.difficulty.getPreset();
      HonorSurvivalSystem.updateCores(
        this.stats,
        rawDt,
        sprinting && !this.player.isMounted,
        this.combat.deadEyeActive,
        diff.coreDrainMult,
        diff.deadEyeRegenMult
      );

      // Update mission-aware companions (mounted, lassoing bison, tracking, surveying, cheering duels!)
      markPhase('inputAndPlayer');
      this.lassoBanterCooldown = Math.max(0, this.lassoBanterCooldown - rawDt);
      const curStageType = this.missions.getCurrentStage()?.type ?? 'travel';
      for (const c of this.companions) {
        c.update(
          dt,
          this.player.position,
          this.player.heading,
          this.player.isCrouching,
          this.squadCommand,
          this.enemies,
          (x, z) => this.worldManager.getHeightAt(x, z),
          (from, target) => {
            this.projectiles.spawnTracer(
              from,
              new THREE.Vector3(target.position.x, target.position.y + 1.2, target.position.z),
              0x99d9ff
            );
            target.hp -= 16;
            if (target.hp <= 0) target.applyStatus('dead');
          },
          curStageType,
          this.player.isMounted,
          this.wildlife,
          (fromComp, lassoTarget) => {
            const fromFn = () => fromComp.position.clone().add(new THREE.Vector3(0, 2.2, 0));
            if (lassoTarget instanceof WildlifeEntity) {
              lassoTarget.applyLasso(3.5);
              this.lasso.spawnRope(fromFn, () => lassoTarget.position.clone().add(new THREE.Vector3(0, 1.5, 0)), 3.5);
              if (this.lassoBanterCooldown <= 0) {
                this.lassoBanterCooldown = 10;
                this.ui.hud.showToast('Sam Hawkens: “Hihihi! Ik heb er een aan mijn lasso, als ik me niet vergis!”', 'gold');
              }
            } else {
              lassoTarget.applyStatus('hogtied');
              this.lasso.spawnRope(fromFn, () => new THREE.Vector3(lassoTarget.position.x, lassoTarget.position.y + 1.2, lassoTarget.position.z), 3.0);
              if (this.lassoBanterCooldown <= 0) {
                this.lassoBanterCooldown = 10;
                this.ui.hud.showToast(`Sam Hawkens: “Die schurk ligt keurig vastgebonden, hihihi!”`, 'gold');
              }
            }
          }
        );
      }
      this.lasso.update(rawDt);
      markPhase('companions');

      // Update enemies
      let nearestEnemyDist = 999;
      for (const e of this.enemies) {
        e.update(
          dt,
          this.player.position,
          this.player.isCrouching,
          (x, z) => this.worldManager.getHeightAt(x, z),
          (from, dmg) => {
            this.projectiles.spawnTracer(from, this.player.position.clone().add(new THREE.Vector3(0, 1.4, 0)), 0xff6644);
            this.stats.health = Math.max(0, this.stats.health - dmg);
            this.postFX.triggerDamageFlash(0.55);
            if (this.stats.health <= 0) {
              this.stats.health = 100;
              this.ui.hud.showToast('Je bent gewond geraakt — hersteld bij checkpoint!', 'crimson');
              this.setupStage();
            }
          },
          diff
        );
        if (e.status === 'alive') {
          nearestEnemyDist = Math.min(nearestEnemyDist, Math.hypot(e.position.x - this.player.position.x, e.position.z - this.player.position.z));
        }
      }

      // Update wildlife (passes crouch for realistic upwind stalking + stampede dust puffs!)
      markPhase('enemies');
      for (const w of this.wildlife) {
        w.update(
          dt,
          this.player.position,
          (x, z) => this.worldManager.getHeightAt(x, z),
          (dmg) => {
            const scaledDmg = Math.round(dmg * diff.enemyDamageMult);
            this.stats.health = Math.max(1, this.stats.health - scaledDmg);
            this.postFX.triggerDamageFlash(0.7);
            this.ui.hud.showToast(`${w.name} viel aan!`, 'crimson');
          },
          this.player.isCrouching
        );
        if (w.justReared) {
          w.justReared = false;
          this.spectacles.triggerGrizzlyDebris(w.position.x, w.position.y, w.position.z);
          this.cameraCtrl.addShake(0.45);
          this.ui.hud.showToast('🐻 De grizzlybeer richt zich brullend op!', 'crimson');
        }
        if (w.stampeding && Math.random() < rawDt * 5) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: TextureFactory.getVolumetricMistTexture(),
              color: 0xb8966a,
              transparent: true,
              opacity: 0.44,
              depthWrite: false,
            })
          );
          sp.position.set(w.position.x, w.position.y + 0.35, w.position.z);
          sp.scale.setScalar(1.8);
          this.sceneManager.scene.add(sp);
          this.hoofDustPuffs.push({ sprite: sp, life: 0.9, vx: (Math.random() - 0.5) * 1.4, vy: 0.9, vz: (Math.random() - 0.5) * 1.4 });
        }
      }

      // Epic 6-phase River Duel update & water splash sprites
      if (this.swimDuel.active) {
        const moveF = (this.input.isDown('KeyW') ? 1 : 0) - (this.input.isDown('KeyS') ? 1 : 0);
        const sdRes = this.swimDuel.update(rawDt, moveF > 0, this.player.isCrouching);
        if (Math.random() < rawDt * (moveF > 0 ? 11 : 4)) {
          const sp = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: TextureFactory.getVolumetricMistTexture(),
              color: 0xdff5ff,
              transparent: true,
              opacity: 0.62,
              depthWrite: false,
            })
          );
          sp.position.set(
            this.player.position.x + (Math.random() - 0.5) * 1.4,
            this.player.position.y + 0.35,
            this.player.position.z + (Math.random() - 0.5) * 1.4
          );
          sp.scale.setScalar(0.85 + Math.random() * 0.7);
          this.sceneManager.scene.add(sp);
          this.waterSplashes.push({
            sprite: sp,
            life: 0.65,
            vx: (Math.random() - 0.5) * 1.8,
            vy: 1.4 + Math.random() * 0.9,
            vz: (Math.random() - 0.5) * 1.8,
          });
        }
        if (sdRes.oxygenEmpty) {
          this.ui.hud.showToast('💨 Naar boven voor lucht!', 'blue');
        }
        if (sdRes.phaseCompleted) {
          this.advanceMissionStage();
        }
      }

      this.narrator.update(rawDt);

      this.tracking.update(
        dt,
        this.elapsed,
        this.player.isCrouching,
        nearestEnemyDist,
        diff.stealthDetectMult,
        this.viewpoints.inHaycart
      );
      this.checkStageProgression();
      markPhase('wildlife');
    }

    // Animate & clean up river duel water splash sprites
    for (let i = this.waterSplashes.length - 1; i >= 0; i--) {
      const p = this.waterSplashes[i];
      p.life -= rawDt;
      if (p.life <= 0) {
        this.sceneManager.scene.remove(p.sprite);
        (p.sprite.material as THREE.SpriteMaterial).dispose();
        this.waterSplashes.splice(i, 1);
      } else {
        p.sprite.position.x += p.vx * rawDt;
        p.sprite.position.y += p.vy * rawDt;
        p.sprite.position.z += p.vz * rawDt;
        p.vy -= 3.2 * rawDt;
        p.sprite.scale.multiplyScalar(1 + rawDt * 0.8);
        (p.sprite.material as THREE.SpriteMaterial).opacity = p.life * 0.75;
      }
    }

    // Animate & clean up smoke pouch clouds
    for (let i = this.smokeEffects.length - 1; i >= 0; i--) {
      const s = this.smokeEffects[i];
      s.life -= rawDt;
      s.group.children.forEach((p, idx) => {
        p.scale.addScalar(rawDt * 0.25);
        p.position.y += rawDt * (0.25 + (idx % 2) * 0.12);
      });
      if (s.life <= 0) {
        this.sceneManager.scene.remove(s.group);
        this.smokeEffects.splice(i, 1);
      }
    }

    // Update mission scene actors/props (smoke signals, glow rings, cheering crowds!)
    this.sceneDirector.update(dt, this.elapsed, this.tracking.eagleEyeActive);
    this.spectacles.update(
      dt,
      this.elapsed,
      this.player.position,
      this.swimDuel.active && this.swimDuel.underwater
    );
    const stampedeShake = this.spectacles.updateStampedeDust(
      rawDt,
      this.wildlife
        .filter((w) => w.species === 'bison' && w.alive)
        .map((w) => ({ x: w.position.x, y: w.position.y, z: w.position.z, stampeding: w.stampeding })),
      this.player.position
    );
    if (stampedeShake > 0.01 && this.mode === 'playing') {
      this.cameraCtrl.addShake(stampedeShake * 0.28);
    }

    if (this.mode === 'playing') {
      this.challenges.update(rawDt);
      if (this.swimDuel.active) {
        this.challenges.recordOxygen(this.swimDuel.oxygen);
      }
      if (!this.stageAlarmRecorded && this.enemies.some((e) => e.patrolWaypoints.length > 0 && e.alertState === 'alert')) {
        this.stageAlarmRecorded = true;
        this.challenges.recordAlarm();
        this.ui.hud.showToast('⚠️ Wachter gealarmeerd!', 'crimson');
      }
    }
    markPhase('sceneAndSpectacles');

    // Animate living AC-style town NPCs (strolling, greetings, collision, gunshot panic!)
    this.townNPCs.update(
      dt,
      this.player.position,
      (x, z) => this.worldManager.getHeightAt(x, z),
      this.worldManager.colliders,
      (speaker, line) => {
        if (this.mode === 'playing') {
          this.ui.hud.showToast(`${speaker}: “${line}”`, 'gold');
        }
      }
    );
    markPhase('townNPCs');

    if (this.isReady) {
      // World & Sky always animate (even on live 3D Title screen!)
    const sunsetBand = this.skyWeather.update(
      rawDt,
      this.timeOfDay,
      this.player.position,
      this.sceneManager.scene,
      this.sceneManager.sunLight,
      this.sceneManager.hemiLight,
      this.sceneManager.fog
    );

    this.worldManager.update(
      dt,
      this.player.position.x,
      this.player.position.z,
      this.skyWeather.sunDirection,
      (lm) => {
        if (this.mode === 'title') return;
        if (!this.discoveredLandmarks.has(lm.id)) {
          this.discoveredLandmarks.add(lm.id);
          this.ui.hud.showToast(`Nieuwe plaats ontdekt: ${lm.name}`, 'gold');
        }
        this.ui.hud.showLocationBanner(lm.name, `${REGIONS[lm.region].name.split('&')[0].trim()} · ${lm.subtitle}`);
      }
    );

    const moodProf = getLightingMoodProfile(this.lightingMood);
    const activeWetness = this.weather === 'rain' ? 0.96 : moodProf.wetnessBase;
    this.worldManager.setWetness(activeWetness);
    SHARED_CHAR_SUN_DIR.value.copy(this.skyWeather.sunDirection).normalize();

    // Update localized CubeCamera reflection probe ONLY once after region/mood load (eliminates 2.8s frame hitches!)
    if (this.probeDirty && this.isReady) {
      this.probeDirty = false;
      this.sceneManager.updateReflectionProbe(this.player.position, [this.player.group, this.horse.group]);
      this.worldManager.setReflectionProbeEnv(this.sceneManager.probeRT.texture);
    }

    const activeSpeed = this.player.isMounted ? this.horse.speed : this.player.speed;
    // Dynamic RDR2 hoof & sprinting boot dust puffs!
    this.hoofDustTimer -= rawDt;
    if (activeSpeed > 3.2 && this.hoofDustTimer <= 0 && this.mode === 'playing') {
      this.hoofDustTimer = this.player.isMounted ? 0.14 : 0.24;
      const mat = new THREE.SpriteMaterial({
        map: TextureFactory.getVolumetricMistTexture(),
        color: this.lightingMood === 'moody_overcast' ? 0x6e6a63 : 0xb8966a,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(
        this.player.position.x + (Math.random() - 0.5) * 0.65,
        this.player.position.y + 0.32,
        this.player.position.z + (Math.random() - 0.5) * 0.65
      );
      sp.scale.setScalar(this.player.isMounted ? 1.1 : 0.65);
      this.sceneManager.scene.add(sp);
      this.hoofDustPuffs.push({
        sprite: sp,
        life: 0.9,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.7 + Math.random() * 0.6,
        vz: (Math.random() - 0.5) * 1.2,
      });
    }
    for (let i = this.hoofDustPuffs.length - 1; i >= 0; i--) {
      const p = this.hoofDustPuffs[i];
      p.life -= rawDt;
      if (p.life <= 0) {
        this.sceneManager.scene.remove(p.sprite);
        (p.sprite.material as THREE.SpriteMaterial).dispose();
        this.hoofDustPuffs.splice(i, 1);
      } else {
        p.sprite.position.x += p.vx * rawDt;
        p.sprite.position.y += p.vy * rawDt;
        p.sprite.position.z += p.vz * rawDt;
        p.sprite.scale.multiplyScalar(1 + rawDt * 1.2);
        (p.sprite.material as THREE.SpriteMaterial).opacity = p.life * 0.38;
      }
    }
    const motionBlurScale = computeMotionBlurScale(
      this.player.isAiming,
      this.combat.deadEyeActive,
      activeSpeed
    );

    this.sceneManager.setPostFXState(
      this.elapsed,
      this.combat.deadEyeActive,
      this.tracking.eagleEyeActive,
      0.28 + sunsetBand * 0.45,
      this.skyWeather.sunDirection,
      this.lightingMood,
      motionBlurScale,
      activeWetness
    );
    this.projectiles.update(rawDt);

    this.cameraCtrl.update(
      this.sceneManager.camera,
      rawDt,
      this.player.position,
      this.player.isMounted,
      this.player.isAiming,
      this.player.equippedWeapon === 'binoculars' && this.player.isAiming,
      this.mode === 'title',
      (x, z) => this.worldManager.getHeightAt(x, z),
      this.eagle.active
        ? { mode: 'eagle', pos: { x: this.eagle.x, y: this.eagle.y, z: this.eagle.z }, yaw: this.eagle.yaw }
        : this.viewpoints.activeOrbitViewpoint
          ? {
              mode: 'sync_orbit',
              orbitCenter: {
                x: this.viewpoints.activeOrbitViewpoint.x,
                y: this.worldManager.getHeightAt(this.viewpoints.activeOrbitViewpoint.x, this.viewpoints.activeOrbitViewpoint.z) + this.viewpoints.activeOrbitViewpoint.towerHeight,
                z: this.viewpoints.activeOrbitViewpoint.z,
              },
            }
          : undefined
    );

    this.postFX.update(rawDt, {
      deadEye: this.combat.deadEyeActive,
      eagleEye: this.tracking.eagleEyeActive,
      cinematic: this.mode === 'dialogue' || this.mode === 'cutscene',
      binoculars: this.player.equippedWeapon === 'binoculars' && this.player.isAiming && this.mode === 'playing',
      weather: this.weather,
      lowHealth: this.stats.health < 30,
      underwater: this.swimDuel.active && this.swimDuel.underwater,
      fireGlow: this.spectacles.getFireGlowIntensity(this.player.position),
    });

    this.audio.update(rawDt, this.horse.speed, this.player.isMounted);
    markPhase('worldAndSky');

    if (this.mode !== 'title') {
      const stage = this.missions.getCurrentStage();
      this.ui.narrator.render(this.narrator.activeBlock, this.narrator.paragraphIndex);
      this.ui.hud.setNarrationCinema(this.narrator.activeBlock?.mode === 'cinematic_reading');
      const contextPrompt = this.getACContextPrompt();
      const stealthLabel = this.eagle.active
        ? '🦅 ADELAAR-VERKENNER KÍ-HI [T]'
        : this.viewpoints.inHaycart
          ? '🌾 VERBORGEN IN HOOIKAR'
          : this.tracking.isHidden
            ? '🌿 VERBORGEN'
            : undefined;
      const targetDistance = stage
        ? Math.hypot(
            this.player.position.x - stage.targetLocation.x,
            this.player.position.z - stage.targetLocation.z
          )
        : undefined;
      const inInteractRange = Boolean(
        stage?.type === 'interact' &&
          targetDistance !== undefined &&
          targetDistance <= Math.max(stage.radius, 14)
      );
      this.ui.hud.update(rawDt, {
        stats: this.stats,
        inventory: this.inventory,
        equippedWeapon: this.player.equippedWeapon,
        mission: this.missions.currentMission,
        stage,
        stageIndex: this.missions.stageIndex,
        deadEyeActive: this.combat.deadEyeActive,
        eagleEyeActive: this.tracking.eagleEyeActive,
        timeOfDay: this.timeOfDay,
        weather: this.weather,
        protagonistName: CHARACTERS[this.player.characterId].name.split('(')[0].trim(),
        alias: this.canonAlias,
        squadCommand: this.squadCommand,
        isMounted: this.player.isMounted,
        horseName: this.player.characterId === 'winnetou' ? 'Iltschi' : this.horse.name,
        qualityLabel: this.quality.getPreset().label,
        difficultyLabel: this.difficulty.getPreset().label,
        fps: this.fps,
        stealthLabel,
        contextPrompt,
        targetDistance,
        inInteractRange,
        surveyTransit: this.survey.getTransitState(),
        swimDuel: this.swimDuel.getSnapshot(),
        missionAction: this.stageActionBar,
        windStatus: this.stageWindStatus,
        minimap: {
          regionId: this.worldManager.currentRegionId,
          playerX: this.player.position.x,
          playerZ: this.player.position.z,
          playerHeading: this.player.heading,
          horseX: this.horse.position.x,
          horseZ: this.horse.position.z,
          companions: this.companions.map((c) => ({ x: c.position.x, z: c.position.z })),
          enemies: this.enemies.map((e) => ({
            x: e.position.x,
            z: e.position.z,
            alive: e.status === 'alive',
            tagged: this.eagle.isTagged(e.id),
            heading: e.group.rotation.y,
          })),
          viewpoints: getViewpointsForRegion(this.worldManager.currentRegionId).map((vp) => ({
            id: vp.id,
            x: vp.x,
            z: vp.z,
            synced: this.viewpoints.syncedIds.has(vp.id),
          })),
          stealthMode: this.player.isCrouching || this.eagle.active,
          missionTarget: stage ? { x: stage.targetLocation.x, z: stage.targetLocation.z } : undefined,
          customWaypoint: this.customWaypoint,
          vehicles: this.worldManager.getDynamicVehicles(),
        },
      });
    }
    markPhase('hud');

    this.sceneManager.render();
    markPhase('render');

    // Compute total frame time & slowest phase
    const totalMs = Math.round((performance.now() - tFrameStart) * 100) / 100;
    let slowestPhase = 'none';
    let slowestPhaseMs = 0;
    for (const [k, v] of Object.entries(phases)) {
      if (v > slowestPhaseMs) {
        slowestPhaseMs = v;
        slowestPhase = k;
      }
    }
    this.lastFrameMs = totalMs;
    this.lastSlowestPhase = slowestPhase;
    if (totalMs > this.maxFrameMsSession) this.maxFrameMsSession = totalMs;

    // Accumulate 5s heartbeat telemetry
    this.hbTimer += rawDt;
    this.hbFrames++;
    this.hbSumMs += totalMs;
    if (totalMs > this.hbMaxMs) this.hbMaxMs = totalMs;
    if (totalMs > 80) this.hbSlowFrames++;
    if (slowestPhaseMs > this.hbWorstPhaseMs) {
      this.hbWorstPhaseMs = slowestPhaseMs;
      this.hbWorstPhase = slowestPhase;
    }

    const curStage = this.missions.getCurrentStage();
    const posStr = `${Math.round(this.player.position.x)},${Math.round(this.player.position.z)}`;
    const distToTarget = curStage
      ? Math.round(Math.hypot(this.player.position.x - curStage.targetLocation.x, this.player.position.z - curStage.targetLocation.z))
      : null;

    // Hitch / freeze detector
    if (totalMs > 80) {
      const renderDiag = this.sceneManager.getDiagnostics();
      const payload = {
        totalMs,
        slowestPhase: `${slowestPhase} (${slowestPhaseMs}ms)`,
        phases,
        mode: this.mode,
        mission: this.missions.currentMission.id,
        stageIndex: this.missions.stageIndex,
        stageTitle: curStage?.title ?? null,
        pos: posStr,
        distToTarget,
        calls: renderDiag.calls,
        triangles: renderDiag.triangles,
        geometries: renderDiag.geometries,
        textures: renderDiag.textures,
        programs: renderDiag.programs,
        heapMB: this.getHeapMB(),
        townNPCs: `${this.townNPCs.visibleCount}/${this.townNPCs.npcs.length}`,
        wildlife: this.wildlife.length,
        enemies: this.enemies.length,
        companions: this.companions.length,
      };
      if (totalMs > 400) {
        gameLogger.error('PERF', 'Severe frame stall detected', payload);
      } else {
        gameLogger.logThrottled('slow_frame', 500, totalMs > 250 ? 'ERROR' : 'WARN', 'PERF', 'Slow frame detected', payload);
      }
    }

    // 5-second heartbeat telemetry
    if (this.hbTimer >= 5.0) {
      const renderDiag = this.sceneManager.getDiagnostics();
      const avgMs = Math.round((this.hbSumMs / Math.max(1, this.hbFrames)) * 100) / 100;
      gameLogger.info('HEARTBEAT', 'Runtime telemetry', {
        fps: this.fps,
        avgMs,
        maxMs: Math.round(this.hbMaxMs * 100) / 100,
        slowFrames: this.hbSlowFrames,
        worstPhase: `${this.hbWorstPhase} (${Math.round(this.hbWorstPhaseMs * 100) / 100}ms)`,
        mode: this.mode,
        mission: this.missions.currentMission.id,
        stageIndex: this.missions.stageIndex,
        stageTitle: curStage?.title ?? null,
        pos: posStr,
        distToTarget,
        calls: renderDiag.calls,
        triangles: renderDiag.triangles,
        geometries: renderDiag.geometries,
        textures: renderDiag.textures,
        programs: renderDiag.programs,
        heapMB: this.getHeapMB(),
        townNPCsVisible: this.townNPCs.visibleCount,
        townNPCsTotal: this.townNPCs.npcs.length,
        wildlife: this.wildlife.length,
        enemies: this.enemies.length,
        companions: this.companions.length,
        hoofDustPuffs: this.hoofDustPuffs.length,
        waterSplashes: this.waterSplashes.length,
        smokeEffects: this.smokeEffects.length,
      });
      this.hbTimer = 0;
      this.hbFrames = 0;
      this.hbSumMs = 0;
      this.hbMaxMs = 0;
      this.hbSlowFrames = 0;
      this.hbWorstPhase = 'none';
      this.hbWorstPhaseMs = 0;
    }

    // Refresh live overlay snapshot max 4x/sec
    const nowPerf = performance.now();
    if (nowPerf - this.lastOverlayUpdateMs >= 250) {
      this.lastOverlayUpdateMs = nowPerf;
      const renderDiag = this.sceneManager.getDiagnostics();
      gameLogger.updatePerfSnapshot({
        fps: this.fps,
        lastFrameMs: this.lastFrameMs,
        maxFrameMs: this.maxFrameMsSession,
        slowestPhase: this.lastSlowestPhase,
        phases,
        calls: renderDiag.calls,
        triangles: renderDiag.triangles,
        geometries: renderDiag.geometries,
        textures: renderDiag.textures,
        programs: renderDiag.programs,
        heapMB: this.getHeapMB(),
        pos: posStr,
        mode: this.mode,
        mission: this.missions.currentMission.id,
        stage: curStage ? `${this.missions.stageIndex}: ${curStage.title}` : 'done',
        townNPCsVisible: this.townNPCs.visibleCount,
        townNPCsTotal: this.townNPCs.npcs.length,
        wildlife: this.wildlife.length,
        enemies: this.enemies.length,
        companions: this.companions.length,
      });
      if (this.ui.debugLog.isOpen()) {
        this.ui.debugLog.refresh();
      }
    }
    }
    } catch (err) {
      gameLogger.error('ERROR', 'Uncaught error in GameEngine.loop', {
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
        mode: this.mode,
        mission: this.missions.currentMission.id,
        stageIndex: this.missions.stageIndex,
      });
    } finally {
      this.input.endFrame();
      if (!this.disposed) {
        this.rafId = requestAnimationFrame(this.loop);
      }
    }
  };

  private checkStageProgression(): void {
    const stage = this.missions.getCurrentStage();
    if (!stage) {
      this.stageActionBar = null;
      this.stageWindStatus = null;
      return;
    }

    const nowSec = this.elapsed;
    const stepDt = Math.min(0.08, Math.max(0.001, nowSec - this.lastCheckTime));
    this.lastCheckTime = nowSec;

    const dist = Math.hypot(
      this.player.position.x - stage.targetLocation.x,
      this.player.position.z - stage.targetLocation.z
    );

    // Distance-triggered RDR2 ride banter
    if (stage.banter) {
      const ratio = 1 - Math.min(1, dist / Math.max(1, this.stageStartDist));
      stage.banter.forEach((b, idx) => {
        if (!this.shownBanterIndices.has(idx) && b.triggerDistRatio !== undefined && ratio >= b.triggerDistRatio) {
          this.shownBanterIndices.add(idx);
          this.ui.hud.showBanter(b.speaker, b.text, 4.8);
        }
      });
    }

    this.stageActionBar = null;
    this.stageWindStatus = null;

    if (stage.type === 'travel' || stage.type === 'track' || stage.type === 'mounted_chase') {
      if (dist <= stage.radius) {
        this.advanceMissionStage();
      }
      return;
    }

    if (stage.type === 'stealth_eavesdrop') {
      // 1) Wind stalking (M05 Bison hunt)
      if (stage.windStalk) {
        const wr = this.stealthMission.updateWindStalk(stepDt, this.player.position.x, this.player.position.z);
        this.stageWindStatus = {
          windLabel: wr.windLabel,
          safe: wr.isDownwindSafe,
          spookProgress: wr.spookProgress,
        };
        if (wr.spooked) {
          this.challenges.recordWindSpook();
          this.ui.hud.showToast('💨 De kudde rook je geur en schrok op!', 'crimson');
        }
        if (dist <= stage.radius) {
          this.advanceMissionStage();
        }
        return;
      }

      // 2) Live Eavesdrop meter + overheard lines
      if (stage.eavesdrop) {
        const er = this.stealthMission.updateEavesdrop(
          stepDt,
          this.player.position.x,
          this.player.position.z,
          this.player.isCrouching
        );
        if (er.newLine) {
          this.ui.hud.showBanter(er.newLine.speaker, er.newLine.text, 4.6);
        }
        if (er.inRange) {
          this.stageActionBar = {
            label: er.needsCrouch ? 'Hurk [C] om ongemerkt af te luisteren' : 'Afluisteren...',
            progress: er.progress,
            tone: 'blue',
          };
        }
        if (er.completed) {
          this.ui.hud.showToast('✓ Alles afgeluisterd!', 'green');
          this.advanceMissionStage();
        }
        return;
      }

      // 3) Stealth patrols (requireTakedown guards must be neutralized)
      const requiredAlive = this.enemies.filter((e) => e.requireTakedown && e.status === 'alive');
      if (requiredAlive.length > 0) {
        this.stageActionBar = {
          label: `Schakel ${requiredAlive.length} bewaker(s) stil uit [F]`,
          progress: 0,
          tone: 'gold',
        };
        return;
      }
      if (dist <= stage.radius) {
        this.advanceMissionStage();
      }
      return;
    }

    if (stage.type === 'interact' && stage.holdAction) {
      const hr = this.stealthMission.updateHoldAction(
        stepDt,
        this.player.position.x,
        this.player.position.z,
        this.input.isDown('KeyF')
      );
      if (hr.inRange) {
        this.stageActionBar = {
          label: `${hr.stepLabel} (houd [F] in)`,
          progress: hr.progress,
          tone: 'gold',
        };
      }
      if (hr.completed) {
        if (stage.holdAction.propSwapId) {
          this.sceneDirector.markPropDone(stage.holdAction.propSwapId);
          if (stage.holdAction.propSwapId === 'm04_fire') this.spectacles.activateBackfire();
        }
        this.audio.playUI();
        this.ui.hud.showToast(stage.holdAction.resultToast, 'green');
        this.advanceMissionStage();
      }
      return;
    }

    if (stage.type === 'investigate') {
      const usingBinos = this.player.equippedWeapon === 'binoculars' && this.player.isAiming;
      if (usingBinos && this.stealthMission.inspectClue(this.player.position.x, this.player.position.z, true)) {
        if (stage.clueText) this.ui.hud.showToast(`🔭 ${stage.clueText}`, 'blue');
        this.advanceMissionStage();
        return;
      }
      if (dist <= Math.max(stage.radius, 12)) {
        this.stageActionBar = {
          label: 'Druk [F] om aanwijzing te onderzoeken',
          progress: 0,
          tone: 'blue',
        };
      }
      return;
    }

    if (stage.type === 'dialogue' || stage.type === 'cutscene') {
      if (dist <= stage.radius && stage.dialogueLines && stage.dialogueLines.length > 0) {
        this.narrator.interruptByDialogue();
        this.setMode(stage.type);
        this.ui.dialogue.start(stage.dialogueLines);
      } else if (dist <= stage.radius) {
        this.advanceMissionStage();
      }
      return;
    }

    if (stage.type === 'disarm_deadeye' && (stage.deadEyePartsRequired ?? 0) >= 2 && this.combat.deadEyeActive) {
      const boss = this.enemies.find((e) => e.isBoss);
      const count = boss ? this.combat.deadEyeMarks.filter((m) => m.targetId === boss.id).length : 0;
      this.stageActionBar = {
        label: `🎯 Markeer beide knieën: ${count}/2 (klik op ${boss?.name ?? 'doelwit'}, dan [R])`,
        progress: Math.min(1, count / 2),
        tone: 'gold',
      };
    }

    if (
      stage.type === 'combat' ||
      stage.type === 'disarm_deadeye' ||
      stage.type === 'duel' ||
      stage.type === 'defend'
    ) {
      const remaining = this.enemies.filter((e) => !e.isNeutralized()).length;
      if (this.enemies.length > 0 && remaining === 0) {
        this.advanceMissionStage();
      }
      return;
    }

    if (stage.type === 'hunt') {
      if (this.missions.huntCounter >= (stage.count ?? 1)) {
        this.advanceMissionStage();
      }
    }
  }

  private completeQuestShopPurchase(bundle: NonNullable<import('../types').MissionStage['shopBundle']>): void {
    const charge = Math.min(this.inventory.money, bundle.cost);
    this.inventory.money -= charge;
    this.activeQuestShopPurchase = null;
    gameLogger.info('STAGE', 'Quest shop purchase completed', {
      title: bundle.title,
      charge,
      remainingMoney: this.inventory.money,
    });
    this.audio.playHonorChime(true);
    this.setMode('playing');
    this.ui.hud.showToast(
      `🛒 Basisuitrusting gekocht (-$${charge})! Druk [Tab] voor Bowie-mes, Colt & Verrekijker`,
      'green'
    );
    this.advanceMissionStage();
  }

  private handleContextActionF(): void {
    const curStageLog = this.missions.getCurrentStage();
    gameLogger.info('INPUT', 'handleContextActionF', {
      mode: this.mode,
      mission: this.missions.currentMission.id,
      stageId: curStageLog?.id ?? null,
      stageType: curStageLog?.type ?? null,
      pos: `${Math.round(this.player.position.x)},${Math.round(this.player.position.z)}`,
    });
    // -1. Epic 6-phase River Duel actions
    if (this.swimDuel.active) {
      if (this.swimDuel.phase === 4) {
        const res = this.swimDuel.triggerStrike();
        if (res.ok) {
          this.audio.playShot('fists');
          this.spectacles.triggerWaterSplash(this.player.position.x, this.player.position.y, this.player.position.z, 1.35);
          this.postFX.triggerImpactFlash(0.6);
          this.ui.hud.showToast('👊 Shatterhand-vuistslag! Intschu-tschuna bewusteloos!', 'green');
          if (res.phaseCompleted) this.advanceMissionStage();
        }
        return;
      }
      if (this.swimDuel.phase === 5) {
        const res = this.swimDuel.triggerDiveRescue();
        if (res.ok) {
          this.applyHonor(20);
          this.audio.playHonorChime(true);
          this.spectacles.triggerWaterSplash(this.player.position.x, this.player.position.y, this.player.position.z, 1.15);
          this.ui.hud.showToast('🕊️ Je duikt terug en redt het bewusteloze opperhoofd (+20 Eer)!', 'green');
          if (res.phaseCompleted) this.advanceMissionStage();
        }
        return;
      }
    }

    // 0. Survey Theodolite toggle
    if (this.survey.activeTransit) {
      this.survey.exitTransit();
      return;
    }
    const surveyPt = this.survey.findNearbyPoint(this.player.position.x, this.player.position.z, 11);
    if (surveyPt) {
      this.survey.enterTransit(this.player.position.x, this.player.position.z);
      this.audio.playUI();
      return;
    }

    // 0a. Active 'investigate' clue inspection via [F]
    const activeStage = this.missions.getCurrentStage();
    if (activeStage?.type === 'investigate') {
      const usingBinos = this.player.equippedWeapon === 'binoculars';
      if (this.stealthMission.inspectClue(this.player.position.x, this.player.position.z, usingBinos)) {
        this.audio.playUI();
        if (activeStage.clueText) this.ui.hud.showToast(`🔍 ${activeStage.clueText}`, 'blue');
        this.advanceMissionStage();
        return;
      }
    }

    // 0b. Active 'interact' minimission stage within radius
    if (activeStage?.type === 'interact') {
      const dist = Math.hypot(
        this.player.position.x - activeStage.targetLocation.x,
        this.player.position.z - activeStage.targetLocation.z
      );
      if (dist <= Math.max(activeStage.radius, 14)) {
        if (activeStage.shopBundle) {
          const bundle = activeStage.shopBundle;
          this.activeQuestShopPurchase = () => this.completeQuestShopPurchase(bundle);
          this.audio.playUI();
          this.setMode('shop');
          this.ui.campShop.openQuestShop(
            bundle,
            this.inventory.money,
            () => this.completeQuestShopPurchase(bundle),
            () => {
              this.activeQuestShopPurchase = null;
              this.setMode('playing');
            }
          );
          return;
        }
        if (activeStage.holdAction) {
          const hr = this.stealthMission.nudgeHoldAction();
          this.audio.playUI();
          if (hr.completed) {
            if (activeStage.holdAction.propSwapId) {
              this.sceneDirector.markPropDone(activeStage.holdAction.propSwapId);
              if (activeStage.holdAction.propSwapId === 'm04_fire') this.spectacles.activateBackfire();
            }
            this.ui.hud.showToast(activeStage.holdAction.resultToast, 'green');
            this.advanceMissionStage();
          } else {
            this.ui.hud.showToast(`${hr.stepLabel} (${Math.round(hr.progress * 100)}%)`, 'gold');
          }
          return;
        }
        this.audio.playUI();
        this.ui.hud.showToast(`✓ ${activeStage.title}`, 'green');
        this.advanceMissionStage();
        return;
      }
    }

    // 0b. Realistic bison/grizzly harvest & skinning
    const deadAnimal = this.wildlife.find(
      (w) => !w.alive && !w.harvested && Math.hypot(this.player.position.x - w.position.x, this.player.position.z - w.position.z) <= 5.5
    );
    if (deadAnimal) {
      deadAnimal.harvested = true;
      const msg = HonorSurvivalSystem.harvestAnimal(this.inventory, deadAnimal.species);
      this.applyHonor(2);
      this.audio.playUI();
      this.ui.hud.showToast(`🥩 ${deadAnimal.name} uitgebeend! ${msg}`, 'green');
      const stage = this.missions.getCurrentStage();
      if (stage?.type === 'hunt' && (!stage.wildlifeType || deadAnimal.species === stage.wildlifeType)) {
        this.missions.huntCounter++;
      }
      return;
    }

    // 1. Stealth or Air Takedown
    const td = TrackingStealthSystem.findTakedownCandidate(this.player.position, this.enemies);
    if (td) {
      const target = this.enemies.find((e) => e.id === td.targetId);
      if (target) {
        target.applyStatus('knocked_out');
        this.applyHonor(td.honorDelta);
        this.audio.playShot('fists');
        this.ui.hud.showToast(
          td.type === 'air'
            ? `🦅 Lucht-Takedown! ${target.name} bewusteloos (+${td.honorDelta} Eer)`
            : `🤫 Stille Knockout! ${target.name} (+${td.honorDelta} Eer)`,
          'green'
        );
        return;
      }
    }

    // 2. Viewpoint Synchronization
    for (const vp of getViewpointsForRegion(this.worldManager.currentRegionId)) {
      const topY = this.worldManager.getHeightAt(vp.x, vp.z) + vp.towerHeight;
      if (Math.hypot(this.player.position.x - vp.x, this.player.position.z - vp.z) <= 5.5 && Math.abs(this.player.position.y - topY) <= 4.0) {
        const res = this.viewpoints.synchronize(vp.id, this.discoveredLandmarks);
        this.audio.playEagleScreech();
        if (res.honorDelta) this.applyHonor(res.honorDelta);
        if (res.moneyDelta) this.inventory.money += res.moneyDelta;
        this.ui.hud.showToast(
          res.alreadySynced
            ? `🦅 ${vp.title} — druk [Spatie] voor Vertrouwenssprong!`
            : `🦅 ${vp.title} gesynchroniseerd! ${res.revealed.length} plaatsen onthuld (+$${res.moneyDelta})`,
          'gold'
        );
        return;
      }
    }

    // 3. Tribal Camp War Drum Sabotage / Captive Liberation
    for (const tribe of getTribesForRegion(this.worldManager.currentRegionId)) {
      const d = Math.hypot(this.player.position.x - tribe.warSmokePos.x, this.player.position.z - tribe.warSmokePos.z);
      if (d <= 14) {
        if (!this.tribes.sabotagedCamps.has(tribe.id)) {
          const res = this.tribes.sabotageWarDrum(tribe.id);
          if (res.ok) {
            this.applyHonor(res.honorDelta);
            this.ui.hud.showToast(`🔥 Rooksein van ${res.name} gesaboteerd! Geen versterkingen (+${res.honorDelta} Eer)`, 'gold');
            return;
          }
        }
        if (!this.tribes.liberatedCaptives.has(tribe.id)) {
          const res = this.tribes.liberateCaptive(tribe.id);
          if (res.ok) {
            this.applyHonor(res.honorDelta);
            this.worldManager.setCampSmokePeaceful(tribe.id, true);
            this.ui.hud.showToast(`🕊️ Gevangene bevrijd! ${res.name} +${res.repDelta} reputatie (witte vredesrook!)`, 'green');
            return;
          }
        }
      }
    }
  }

  private getACContextPrompt(): string | undefined {
    if (this.swimDuel.active) return this.swimDuel.getPrompt();
    if (this.survey.activeTransit) return undefined;
    const activeStage = this.missions.getCurrentStage();
    if (activeStage?.type === 'investigate') {
      const d = Math.hypot(
        this.player.position.x - activeStage.targetLocation.x,
        this.player.position.z - activeStage.targetLocation.z
      );
      if (d <= Math.max(activeStage.radius, 12)) {
        return `🔍 [F] Onderzoek: ${activeStage.title}`;
      }
    }
    if (activeStage?.type === 'interact') {
      const d = Math.hypot(
        this.player.position.x - activeStage.targetLocation.x,
        this.player.position.z - activeStage.targetLocation.z
      );
      if (d <= Math.max(activeStage.radius, 14)) {
        return activeStage.shopBundle
          ? `🛒 [F] of [E] Open Handelspost — ${activeStage.title}`
          : activeStage.holdAction
            ? `⚡ Houd [F] in: ${activeStage.holdAction.verb}`
            : `⚡ [F] of [E] ${activeStage.title}`;
      }
    }
    const surveyPt = this.survey.findNearbyPoint(this.player.position.x, this.player.position.z, 11);
    if (surveyPt) {
      return `📐 [F] Stel Theodoliet op — Landmeten (${this.survey.completedCount + 1}/${this.survey.points.length})`;
    }
    const deadAnimal = this.wildlife.find(
      (w) => !w.alive && !w.harvested && Math.hypot(this.player.position.x - w.position.x, this.player.position.z - w.position.z) <= 5.5
    );
    if (deadAnimal) {
      return `🥩 [F] ${deadAnimal.name} uitbenen & huid nemen`;
    }
    if (this.enemies.some((e) => e.status === 'alive' && e.counterWindow > 0)) {
      return '⚡ [Q] PAREER TEGENAANVAL!';
    }
    const td = TrackingStealthSystem.findTakedownCandidate(this.player.position, this.enemies);
    if (td) {
      return td.type === 'air' ? `[F] Lucht-Takedown (${td.targetName})` : `[F] Stille Knockout (${td.targetName})`;
    }
    for (const vp of getViewpointsForRegion(this.worldManager.currentRegionId)) {
      const topY = this.worldManager.getHeightAt(vp.x, vp.z) + vp.towerHeight;
      if (Math.hypot(this.player.position.x - vp.x, this.player.position.z - vp.z) <= 5.5 && Math.abs(this.player.position.y - topY) <= 4.0) {
        return this.viewpoints.syncedIds.has(vp.id) ? '[Spatie] Vertrouwenssprong' : '[F] Synchroniseer Uitkijkpunt';
      }
    }
    for (const tribe of getTribesForRegion(this.worldManager.currentRegionId)) {
      if (Math.hypot(this.player.position.x - tribe.warSmokePos.x, this.player.position.z - tribe.warSmokePos.z) <= 14) {
        if (!this.tribes.sabotagedCamps.has(tribe.id)) return `[F] Saboteer Rooksein (${tribe.name})`;
        if (!this.tribes.liberatedCaptives.has(tribe.id)) return `[F] Bevrijd Gevangene (${tribe.name})`;
      }
    }
    if (this.parkour.findClimbableAt(this.player.position.x, this.player.position.y, this.player.position.z)) {
      return '[Spatie] Klim omhoog';
    }
    return undefined;
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.input.dispose();
    this.sceneManager.dispose();
    this.projectiles.clear();
  }
}

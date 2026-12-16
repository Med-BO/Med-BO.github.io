import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, NgZone, OnDestroy, Output, ViewChild } from '@angular/core';
import * as THREE from 'three';

interface TavernFocus {
  camera: [number, number, number];
  target: [number, number, number];
}

interface MaterialPalette {
  wood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  lightWood: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  darkStone: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  darkLeather: THREE.MeshStandardMaterial;
  parchment: THREE.MeshStandardMaterial;
  navy: THREE.MeshStandardMaterial;
  white: THREE.MeshStandardMaterial;
  red: THREE.MeshStandardMaterial;
  green: THREE.MeshStandardMaterial;
  cyanGlow: THREE.MeshStandardMaterial;
  violetGlow: THREE.MeshStandardMaterial;
  flameOrange: THREE.MeshStandardMaterial;
  flameYellow: THREE.MeshStandardMaterial;
  black: THREE.MeshStandardMaterial;
}

@Component({
  selector: 'app-tavern-scene',
  templateUrl: './tavern-scene.component.html',
  styleUrls: ['./tavern-scene.component.css']
})
export class TavernSceneComponent implements AfterViewInit, OnDestroy {
  @ViewChild('tavernCanvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() hotspotSelected = new EventEmitter<string>();

  isLoading = true;
  sceneUnavailable = false;

  private renderer?: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private camera?: THREE.PerspectiveCamera;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly interactiveObjects: THREE.Object3D[] = [];
  private readonly hotspotMarkers: THREE.Group[] = [];
  private readonly flames: THREE.Mesh[] = [];
  private readonly steamPuffs: THREE.Mesh[] = [];
  private readonly candleLights: THREE.PointLight[] = [];
  private dust?: THREE.Points;
  private animationFrame = 0;
  private materials!: MaterialPalette;
  private readonly desiredCameraPosition = new THREE.Vector3(8.8, 4.9, 11.8);
  private readonly desiredLookAt = new THREE.Vector3(0, 1.55, -1.7);
  private readonly currentLookAt = new THREE.Vector3(0, 1.55, -1.7);
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private readonly focuses: Record<string, TavernFocus> = {
    tavern: { camera: [4.6, 3.6, 6.8], target: [0, 2.35, -0.9] },
    projects: { camera: [2.7, 2.8, -0.2], target: [1.9, 1.65, -5.55] },
    experience: { camera: [-4.7, 2.9, 2.3], target: [-9.5, 2.55, 0.4] },
    skills: { camera: [4.4, 2.9, 0.4], target: [9.4, 2.35, -2.6] },
    leather: { camera: [-3.5, 2.8, 6.2], target: [-6.3, 1.25, 3.2] },
    guitar: { camera: [4.0, 2.7, 6.1], target: [7.05, 1.55, 3.65] },
    boardgames: { camera: [1.7, 3.2, 5.1], target: [0, 1.05, 1.45] },
    spurs: { camera: [6.6, 2.65, 5.6], target: [9.85, 2.25, 2.0] },
    contact: { camera: [4.3, 2.65, -1.5], target: [5.0, 1.8, -6.8] }
  };

  constructor(private readonly zone: NgZone) { }

  private readonly handleCanvasClick = (event: MouseEvent) => {
    const hotspotId = this.pickHotspot(event);
    if (!hotspotId) {
      return;
    }

    this.focusHotspot(hotspotId);
    this.zone.run(() => this.hotspotSelected.emit(hotspotId));
  };

  private readonly handlePointerMove = (event: MouseEvent) => {
    const hotspotId = this.pickHotspot(event);
    const canvas = this.canvasRef.nativeElement;
    canvas.style.cursor = hotspotId ? 'pointer' : 'grab';
  };

  ngAfterViewInit(): void {
    try {
      this.initializeScene();
      this.zone.runOutsideAngular(() => this.animate());
      window.setTimeout(() => this.zone.run(() => this.isLoading = false), 500);
    } catch (error) {
      console.error('Unable to initialize the tavern scene', error);
      window.setTimeout(() => {
        this.sceneUnavailable = true;
        this.isLoading = false;
      });
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationFrame);
    const canvas = this.canvasRef?.nativeElement;
    canvas?.removeEventListener('click', this.handleCanvasClick);
    canvas?.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer?.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
      }
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.renderer || !this.camera) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  focusHotspot(id: string): void {
    const focus = this.focuses[id];
    if (!focus) {
      return;
    }

    this.desiredCameraPosition.set(...focus.camera);
    this.desiredLookAt.set(...focus.target);
  }

  resetView(): void {
    this.desiredCameraPosition.set(8.8, 4.9, 11.8);
    this.desiredLookAt.set(0, 1.55, -1.7);
  }

  private initializeScene(): void {
    const canvas = this.canvasRef.nativeElement;
    this.materials = this.createMaterials();
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
    this.camera.position.copy(this.desiredCameraPosition);
    this.scene.background = new THREE.Color(0x080604);
    this.scene.fog = new THREE.Fog(0x080604, 17, 38);

    this.createLighting();
    this.createArchitecture();
    this.createFireplace();
    this.createBar();
    this.createQuestBoard();
    this.createSkillsShelf();
    this.createLeatherBench();
    this.createGuitarCorner();
    this.createBoardGameTable();
    this.createSpursCorner();
    this.createCenterpiece();
    this.createDust();
    this.createHotspots();

    canvas.addEventListener('click', this.handleCanvasClick);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    this.onResize();
  }

  private createMaterials(): MaterialPalette {
    const standard = (color: number, roughness = 0.82, metalness = 0.02, emissive = 0x000000, emissiveIntensity = 0) => new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity
    });

    return {
      wood: standard(0x6f3f1f),
      darkWood: standard(0x2b170e),
      lightWood: standard(0x9a6534),
      stone: standard(0x4b4a48, 0.95),
      darkStone: standard(0x242424, 0.98),
      iron: standard(0x5e6570, 0.46, 0.62),
      brass: standard(0xc8923d, 0.38, 0.7),
      leather: standard(0x8b4a24, 0.72),
      darkLeather: standard(0x3c1d12, 0.78),
      parchment: standard(0xd9bb83, 0.92),
      navy: standard(0x101f4f, 0.78),
      white: standard(0xf1eee4, 0.74),
      red: standard(0x8f2f2f, 0.76),
      green: standard(0x2f6944, 0.78),
      cyanGlow: standard(0x2bd5ef, 0.36, 0.05, 0x1fb8d4, 0.72),
      violetGlow: standard(0x8d62df, 0.4, 0.05, 0x7d4fd6, 0.64),
      flameOrange: standard(0xff6d1f, 0.35, 0, 0xff4d00, 1.4),
      flameYellow: standard(0xffd76a, 0.32, 0, 0xffb700, 1.7),
      black: standard(0x080605, 0.9)
    };
  }

  private createLighting(): void {
    this.scene.add(new THREE.AmbientLight(0x5c4634, 0.52));

    const hemisphere = new THREE.HemisphereLight(0xb9c8ff, 0x2b1308, 0.32);
    this.scene.add(hemisphere);

    const key = new THREE.DirectionalLight(0xffe0b3, 0.6);
    key.position.set(3, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 26;
    key.shadow.camera.left = -11;
    key.shadow.camera.right = 11;
    key.shadow.camera.top = 11;
    key.shadow.camera.bottom = -11;
    this.scene.add(key);
  }

  private createArchitecture(): void {
    const root = new THREE.Group();
    this.scene.add(root);

    this.addBox(root, 20.4, 0.24, 16.4, this.materials.darkWood, 0, -0.14, 0);
    for (let index = 0; index < 13; index += 1) {
      const x = -9.3 + index * 1.55;
      const material = index % 2 === 0 ? this.materials.wood : this.materials.lightWood;
      this.addBox(root, 1.43, 0.06, 15.8, material, x, 0.01, 0);
    }

    this.addBox(root, 20.5, 6.7, 0.34, this.materials.stone, 0, 3.18, -7.22);
    this.addBox(root, 0.34, 6.7, 16.3, this.materials.stone, -10.18, 3.18, 0);
    this.addBox(root, 0.34, 6.7, 16.3, this.materials.stone, 10.18, 3.18, 0);

    for (const x of [-9.7, -5, 0, 5, 9.7]) {
      this.addBox(root, 0.34, 6.6, 0.42, this.materials.darkWood, x, 3.2, -6.96);
    }

    for (const z of [-6.8, -3.4, 0, 3.4, 6.8]) {
      this.addBox(root, 0.42, 6.6, 0.34, this.materials.darkWood, -9.95, 3.2, z);
      this.addBox(root, 0.42, 6.6, 0.34, this.materials.darkWood, 9.95, 3.2, z);
    }

    for (const z of [-6.2, -2.2, 1.8, 5.8]) {
      this.addBox(root, 20.2, 0.34, 0.38, this.materials.darkWood, 0, 6.15, z);
    }

    for (const x of [-7.5, -2.5, 2.5, 7.5]) {
      this.addBox(root, 0.34, 0.32, 15.8, this.materials.darkWood, x, 6.02, 0);
    }

    this.addBox(root, 2.05, 3.25, 0.18, this.materials.darkWood, 5.0, 1.62, -7.0);
    for (const xOffset of [-0.67, 0, 0.67]) {
      this.addBox(root, 0.08, 3.12, 0.05, this.materials.lightWood, 5.0 + xOffset, 1.62, -6.88);
    }
    this.addBox(root, 2.38, 0.22, 0.28, this.materials.darkWood, 5.0, 3.34, -6.86);
    this.addBox(root, 0.22, 3.5, 0.28, this.materials.darkWood, 3.9, 1.75, -6.86);
    this.addBox(root, 0.22, 3.5, 0.28, this.materials.darkWood, 6.1, 1.75, -6.86);
    this.addSphere(root, 0.08, this.materials.brass, 5.62, 1.55, -6.79);

    const doorSign = this.createTextPlane('MESSAGES', 1.25, 0.38, 42, '#f4d79b', 'rgba(42, 22, 10, 0.92)');
    doorSign.position.set(5, 3.78, -6.82);
    root.add(doorSign);

    this.addBox(root, 2.25, 0.1, 0.42, this.materials.darkWood, -5.4, 2.65, -6.92);
    this.addBox(root, 0.34, 0.38, 0.05, this.materials.cyanGlow, -5.82, 2.66, -6.82);
    this.addBox(root, 0.34, 0.38, 0.05, this.materials.cyanGlow, -5.02, 2.66, -6.82);

    this.addRug(root);
    this.createWallLantern(root, -8.7, 3.75, -6.75);
    this.createWallLantern(root, 8.7, 3.75, -6.75);
  }

  private addRug(parent: THREE.Object3D): void {
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.035, 48), this.materials.red);
    rug.position.set(0, 0.065, 1.35);
    rug.scale.z = 0.68;
    rug.receiveShadow = true;
    parent.add(rug);

    const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.04, 48), this.materials.darkLeather);
    inner.position.set(0, 0.09, 1.35);
    inner.scale.z = 0.68;
    inner.receiveShadow = true;
    parent.add(inner);
  }

  private createWallLantern(parent: THREE.Object3D, x: number, y: number, z: number): void {
    this.addBox(parent, 0.28, 0.38, 0.24, this.materials.iron, x, y, z);
    const light = new THREE.PointLight(0xffa94d, 0.9, 6.5, 1.8);
    light.position.set(x, y, z + 0.3);
    parent.add(light);
    this.candleLights.push(light);
  }

  private createFireplace(): void {
    const root = new THREE.Group();
    root.position.set(-9.48, 0, -3.55);
    this.scene.add(root);

    this.addBox(root, 0.72, 0.42, 2.55, this.materials.darkStone, 0, 0.21, 0);
    this.addBox(root, 0.62, 1.72, 0.46, this.materials.stone, 0, 1.18, -0.96);
    this.addBox(root, 0.62, 1.72, 0.46, this.materials.stone, 0, 1.18, 0.96);
    this.addBox(root, 0.68, 0.42, 2.4, this.materials.stone, 0, 2.08, 0);
    this.addBox(root, 0.2, 1.24, 1.35, this.materials.black, 0.23, 0.92, 0);

    for (const zOffset of [-0.28, 0.28]) {
      const log = this.addCylinder(root, 0.09, 0.09, 0.9, this.materials.darkWood, 0.34, 0.42, zOffset, [Math.PI / 2, 0, zOffset > 0 ? 0.28 : -0.28]);
      log.castShadow = true;
    }

    const flameData = [
      { scale: [0.34, 0.8, 0.34], material: this.materials.flameOrange, z: 0 },
      { scale: [0.24, 0.62, 0.24], material: this.materials.flameYellow, z: -0.18 },
      { scale: [0.22, 0.55, 0.22], material: this.materials.flameOrange, z: 0.2 }
    ];

    flameData.forEach((flame) => {
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1, 7), flame.material);
      mesh.position.set(0.34, 0.78, flame.z);
      mesh.scale.set(flame.scale[0], flame.scale[1], flame.scale[2]);
      mesh.castShadow = false;
      root.add(mesh);
      this.flames.push(mesh);
    });

    const fireLight = new THREE.PointLight(0xff6d1f, 2.35, 8.2, 1.7);
    fireLight.position.set(-8.95, 1.25, -3.55);
    this.scene.add(fireLight);
    this.candleLights.push(fireLight);
  }

  private createBar(): void {
    const root = new THREE.Group();
    root.position.set(1.7, 0, -5.15);
    this.scene.add(root);

    this.addBox(root, 5.3, 0.92, 0.92, this.materials.darkWood, 0, 0.48, 0);
    this.addBox(root, 5.65, 0.18, 1.2, this.materials.lightWood, 0, 1.02, 0);
    this.addBox(root, 5.0, 0.12, 0.12, this.materials.brass, 0, 0.72, 0.52);

    for (const x of [-2.0, -0.7, 0.7, 2.0]) {
      this.createMug(root, x, 1.22, -0.1);
    }

    this.addBox(root, 4.8, 0.14, 0.5, this.materials.darkWood, 0, 2.6, -1.72);
    this.addBox(root, 4.8, 0.14, 0.5, this.materials.darkWood, 0, 3.35, -1.72);

    for (let index = 0; index < 9; index += 1) {
      const x = -2.0 + index * 0.5;
      const material = index % 3 === 0 ? this.materials.green : index % 3 === 1 ? this.materials.red : this.materials.brass;
      this.addCylinder(root, 0.09, 0.12, 0.38, material, x, 2.86, -1.72);
      if (index % 2 === 0) {
        this.addCylinder(root, 0.08, 0.1, 0.32, material, x + 0.18, 3.6, -1.72);
      }
    }

    const sign = this.createTextPlane('SIGNATURE BREWS', 2.75, 0.52, 38, '#f4d79b', 'rgba(48, 24, 10, 0.94)');
    sign.position.set(0, 4.1, -1.63);
    root.add(sign);

    for (const x of [-1.5, 0.2, 1.85]) {
      this.createStool(this.scene, x + 1.7, 0, -3.85);
    }

    this.createSteam(root, -1.4, 1.52, -0.05);
    this.createSteam(root, 1.15, 1.52, -0.05);
  }

  private createMug(parent: THREE.Object3D, x: number, y: number, z: number): void {
    this.addCylinder(parent, 0.13, 0.15, 0.28, this.materials.lightWood, x, y, z);
    this.addCylinder(parent, 0.1, 0.11, 0.02, this.materials.parchment, x, y + 0.15, z);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14, Math.PI), this.materials.lightWood);
    handle.position.set(x + 0.14, y, z);
    handle.rotation.z = -Math.PI / 2;
    parent.add(handle);
  }

  private createStool(parent: THREE.Object3D, x: number, y: number, z: number): void {
    this.addCylinder(parent, 0.35, 0.32, 0.14, this.materials.darkWood, x, y + 0.86, z);
    this.addCylinder(parent, 0.07, 0.09, 0.78, this.materials.wood, x, y + 0.43, z);
    for (const angle of [0, Math.PI * 0.66, Math.PI * 1.33]) {
      const legX = x + Math.cos(angle) * 0.2;
      const legZ = z + Math.sin(angle) * 0.2;
      this.addCylinder(parent, 0.035, 0.035, 0.72, this.materials.darkWood, legX, y + 0.35, legZ, [0.22 * Math.sin(angle), 0, 0.22 * Math.cos(angle)]);
    }
  }

  private createQuestBoard(): void {
    const root = new THREE.Group();
    root.position.set(-9.78, 2.65, 0.55);
    root.rotation.y = Math.PI / 2;
    this.scene.add(root);

    this.addBox(root, 3.5, 2.15, 0.15, this.materials.darkWood, 0, 0, 0);
    this.addBox(root, 3.7, 0.16, 0.2, this.materials.lightWood, 0, 1.12, 0.02);
    this.addBox(root, 3.7, 0.16, 0.2, this.materials.lightWood, 0, -1.12, 0.02);

    const title = this.createTextPlane('QUESTS & CAMPAIGNS', 2.65, 0.36, 34, '#2b170e', 'rgba(217, 187, 131, 0.95)');
    title.position.set(0, 0.78, 0.11);
    root.add(title);

    const paperPositions = [
      [-1.05, 0.05, 0.11, -0.08],
      [-0.3, -0.18, 0.11, 0.07],
      [0.55, 0.04, 0.11, -0.04],
      [1.18, -0.25, 0.11, 0.09]
    ];

    paperPositions.forEach(([x, y, z, rotation]) => {
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.72), this.materials.parchment);
      paper.position.set(x, y, z);
      paper.rotation.z = rotation;
      root.add(paper);
      this.addSphere(root, 0.035, this.materials.brass, x, y + 0.28, z + 0.02);
    });
  }

  private createSkillsShelf(): void {
    const root = new THREE.Group();
    root.position.set(9.78, 2.2, -2.65);
    root.rotation.y = -Math.PI / 2;
    this.scene.add(root);

    this.addBox(root, 3.25, 2.65, 0.16, this.materials.darkWood, 0, 0.35, -0.04);
    for (const y of [-0.55, 0.25, 1.05]) {
      this.addBox(root, 3.45, 0.14, 0.5, this.materials.lightWood, 0, y, 0.16);
    }

    const title = this.createTextPlane('ARCANE TOOLKIT', 2.35, 0.36, 35, '#f4d79b', 'rgba(37, 20, 11, 0.94)');
    title.position.set(0, 1.82, 0.12);
    root.add(title);

    for (let index = 0; index < 12; index += 1) {
      const shelf = Math.floor(index / 4);
      const x = -1.18 + (index % 4) * 0.72;
      const y = [-0.28, 0.52, 1.32][shelf];
      const material = index % 4 === 0 ? this.materials.cyanGlow : index % 4 === 1 ? this.materials.violetGlow : index % 4 === 2 ? this.materials.red : this.materials.green;
      if (index % 3 === 0) {
        this.addCylinder(root, 0.12, 0.16, 0.42, material, x, y, 0.28);
      } else {
        this.addBox(root, 0.18, 0.48, 0.26, material, x, y, 0.28, [0, 0, index % 2 === 0 ? 0.08 : -0.05]);
      }
    }

    const shelfLight = new THREE.PointLight(0x55d8ff, 0.72, 5.5, 1.8);
    shelfLight.position.set(9.1, 2.5, -2.6);
    this.scene.add(shelfLight);
  }

  private createLeatherBench(): void {
    const root = new THREE.Group();
    root.position.set(-6.35, 0, 3.25);
    root.rotation.y = 0.24;
    this.scene.add(root);

    this.addBox(root, 2.45, 0.18, 1.3, this.materials.lightWood, 0, 1.05, 0);
    for (const x of [-0.95, 0.95]) {
      for (const z of [-0.45, 0.45]) {
        this.addBox(root, 0.14, 1.0, 0.14, this.materials.darkWood, x, 0.52, z);
      }
    }

    const hide = new THREE.Mesh(new THREE.CircleGeometry(0.54, 9), this.materials.leather);
    hide.position.set(-0.45, 1.16, -0.05);
    hide.rotation.x = -Math.PI / 2;
    hide.scale.set(1.25, 0.78, 1);
    root.add(hide);

    this.addBox(root, 0.58, 0.035, 0.16, this.materials.darkLeather, 0.45, 1.17, -0.28, [0, 0.42, 0]);
    this.addBox(root, 0.4, 0.025, 0.08, this.materials.iron, 0.55, 1.2, 0.22, [0, -0.5, 0]);
    this.addCylinder(root, 0.11, 0.11, 0.22, this.materials.parchment, 0.92, 1.24, 0.18);
    this.addCylinder(root, 0.035, 0.035, 0.5, this.materials.wood, 0.92, 1.38, 0.18, [Math.PI / 2, 0, 0.2]);

    const sign = this.createTextPlane('LEATHERWORK', 1.55, 0.32, 34, '#f4d79b', 'rgba(48, 24, 10, 0.92)');
    sign.position.set(-0.2, 2.05, -0.45);
    sign.rotation.x = -0.18;
    root.add(sign);

    for (const x of [-1.0, -0.62, -0.24]) {
      this.addBox(root, 0.08, 0.78, 0.035, this.materials.darkLeather, x, 1.88, -0.52);
      this.addSphere(root, 0.045, this.materials.brass, x, 1.5, -0.5);
    }
  }

  private createGuitarCorner(): void {
    const root = new THREE.Group();
    root.position.set(6.3, 0, 3.25);
    root.rotation.y = -0.34;
    this.scene.add(root);

    this.addBox(root, 2.1, 0.12, 1.35, this.materials.darkWood, 0, 0.08, 0);
    this.addCylinder(root, 0.4, 0.36, 0.14, this.materials.wood, 0.76, 0.52, -0.48);
    this.addCylinder(root, 0.06, 0.07, 0.5, this.materials.darkWood, 0.76, 0.28, -0.48);

    const guitar = new THREE.Group();
    guitar.position.set(-0.28, 0.56, 0.02);
    guitar.rotation.z = -0.18;
    root.add(guitar);

    guitar.scale.setScalar(0.78);

    const guitarShape = new THREE.Shape();
    guitarShape.moveTo(0, 0);
    guitarShape.bezierCurveTo(-0.48, 0.02, -0.56, 0.44, -0.34, 0.67);
    guitarShape.bezierCurveTo(-0.22, 0.79, -0.2, 0.9, -0.31, 1.02);
    guitarShape.bezierCurveTo(-0.46, 1.2, -0.33, 1.48, 0, 1.5);
    guitarShape.bezierCurveTo(0.33, 1.48, 0.46, 1.2, 0.31, 1.02);
    guitarShape.bezierCurveTo(0.2, 0.9, 0.22, 0.79, 0.34, 0.67);
    guitarShape.bezierCurveTo(0.56, 0.44, 0.48, 0.02, 0, 0);
    const guitarBodyGeometry = new THREE.ExtrudeGeometry(guitarShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3
    });
    guitarBodyGeometry.center();
    const guitarBody = new THREE.Mesh(guitarBodyGeometry, this.materials.lightWood);
    guitarBody.position.set(0, 0.72, 0);
    guitarBody.castShadow = true;
    guitarBody.receiveShadow = true;
    guitar.add(guitarBody);

    const soundHole = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), this.materials.black);
    soundHole.position.set(0, 0.72, 0.095);
    guitar.add(soundHole);

    const guitarNeck = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.95, 0.08), this.materials.darkWood);
    guitarNeck.position.set(0, 1.55, 0.02);
    guitarNeck.castShadow = true;
    guitar.add(guitarNeck);

    const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.09), this.materials.darkWood);
    headstock.position.set(0, 2.08, 0.02);
    headstock.castShadow = true;
    guitar.add(headstock);

    for (const x of [-0.04, -0.015, 0.015, 0.04]) {
      this.addBox(guitar, 0.008, 1.62, 0.008, this.materials.iron, x, 1.2, 0.11);
    }

    const sign = this.createTextPlane('BARD CORNER', 1.42, 0.32, 35, '#f4d79b', 'rgba(48, 24, 10, 0.92)');
    sign.position.set(0.15, 2.32, -0.25);
    root.add(sign);
  }

  private createBoardGameTable(): void {
    const root = new THREE.Group();
    root.position.set(0, 0, 1.4);
    this.scene.add(root);

    this.addCylinder(root, 1.1, 1.0, 0.16, this.materials.darkWood, 0, 0.98, 0);
    this.addCylinder(root, 0.16, 0.22, 0.92, this.materials.wood, 0, 0.48, 0);
    this.addCylinder(root, 0.55, 0.48, 0.08, this.materials.darkWood, 0, 0.08, 0);

    const tilePositions = [
      [0, 0],
      [0.3, 0],
      [-0.3, 0],
      [0.15, 0.26],
      [-0.15, 0.26],
      [0.15, -0.26],
      [-0.15, -0.26]
    ];

    tilePositions.forEach(([x, z], index) => {
      const material = index % 3 === 0 ? this.materials.green : index % 3 === 1 ? this.materials.parchment : this.materials.leather;
      const tile = this.addCylinder(root, 0.18, 0.18, 0.025, material, x, 1.08, z, [0, 0, 0], 6);
      tile.rotation.y = Math.PI / 6;
    });

    const pieceColors = [this.materials.red, this.materials.cyanGlow, this.materials.violetGlow, this.materials.brass];
    pieceColors.forEach((material, index) => {
      const angle = index * Math.PI * 0.5 + 0.4;
      const x = Math.cos(angle) * 0.54;
      const z = Math.sin(angle) * 0.54;
      this.addCylinder(root, 0.045, 0.065, 0.18, material, x, 1.16, z);
      this.addSphere(root, 0.06, material, x, 1.28, z);
    });

    this.addBox(root, 0.13, 0.13, 0.13, this.materials.white, 0.62, 1.13, -0.18, [0.3, 0.4, 0.2]);
    this.addBox(root, 0.13, 0.13, 0.13, this.materials.white, 0.76, 1.13, -0.02, [0.1, 0.7, 0.4]);
  }

  private createSpursCorner(): void {
    const root = new THREE.Group();
    root.position.set(9.76, 2.55, 1.6);
    root.rotation.y = -Math.PI / 2;
    this.scene.add(root);

    this.addBox(root, 2.25, 2.35, 0.13, this.materials.darkWood, 0, 0, -0.02);
    const stripes = [this.materials.navy, this.materials.white, this.materials.navy, this.materials.white, this.materials.navy];
    stripes.forEach((material, index) => {
      this.addBox(root, 0.34, 1.65, 0.045, material, -0.76 + index * 0.38, 0.1, 0.08);
    });

    const title = this.createTextPlane('COYS', 1.45, 0.44, 58, '#f4f7fb', 'rgba(16, 31, 79, 0.94)');
    title.position.set(0, 0.68, 0.13);
    root.add(title);

    const subtitle = this.createTextPlane('MATCHDAY CORNER', 1.55, 0.28, 30, '#111f4d', 'rgba(244, 247, 251, 0.94)');
    subtitle.position.set(0, -0.72, 0.13);
    root.add(subtitle);

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14), this.materials.white);
    ball.position.set(8.95, 0.28, 2.55);
    ball.castShadow = true;
    this.scene.add(ball);

    for (let index = 0; index < 5; index += 1) {
      const patch = new THREE.Mesh(new THREE.CircleGeometry(0.045, 5), this.materials.black);
      patch.position.set(8.95 + Math.cos(index * 1.3) * 0.16, 0.28 + Math.sin(index * 1.7) * 0.13, 2.34);
      this.scene.add(patch);
    }
  }

  private createCenterpiece(): void {
    const root = new THREE.Group();
    root.position.set(0, 4.9, 0.3);
    this.scene.add(root);

    this.addCylinder(root, 0.035, 0.035, 1.2, this.materials.iron, 0, 0.62, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 10, 32), this.materials.iron);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    root.add(ring);

    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const x = Math.cos(angle) * 0.75;
      const z = Math.sin(angle) * 0.75;
      this.addCylinder(root, 0.055, 0.055, 0.26, this.materials.parchment, x, 0.12, z);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), this.materials.flameYellow);
      flame.position.set(x, 0.34, z);
      root.add(flame);
      this.flames.push(flame);

      const light = new THREE.PointLight(0xffb15f, 0.38, 4.5, 1.8);
      light.position.set(x, 0.2, z);
      root.add(light);
      this.candleLights.push(light);
    }

    const signGroup = new THREE.Group();
    signGroup.position.set(0, 3.55, -0.85);
    this.scene.add(signGroup);
    this.addBox(signGroup, 3.4, 0.82, 0.13, this.materials.darkWood, 0, 0, 0);
    const tavernSign = this.createTextPlane('THE AUTONOMOUS TANKARD', 3.15, 0.48, 34, '#f4d79b', 'rgba(42, 22, 10, 0.94)');
    tavernSign.position.set(0, 0.02, 0.09);
    signGroup.add(tavernSign);
    this.addCylinder(signGroup, 0.025, 0.025, 1.1, this.materials.iron, -1.2, 0.78, 0);
    this.addCylinder(signGroup, 0.025, 0.025, 1.1, this.materials.iron, 1.2, 0.78, 0);
  }

  private createDust(): void {
    const count = this.reducedMotion ? 70 : 170;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 17;
      positions[index * 3 + 1] = 0.7 + Math.random() * 5.1;
      positions[index * 3 + 2] = (Math.random() - 0.5) * 13;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xffdfad,
      size: 0.035,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    this.dust = new THREE.Points(geometry, material);
    this.scene.add(this.dust);
  }

  private createHotspots(): void {
    this.addHotspot('tavern', 0, 3.0, -0.5, 0xffc766);
    this.addHotspot('projects', 1.7, 1.75, -4.25, 0x67e8f9);
    this.addHotspot('experience', -8.9, 2.55, 0.55, 0xffc766);
    this.addHotspot('skills', 8.85, 2.25, -2.65, 0x9d7cff);
    this.addHotspot('leather', -6.15, 1.65, 3.05, 0xd98545);
    this.addHotspot('guitar', 6.2, 1.72, 3.15, 0xc997ff);
    this.addHotspot('boardgames', 0, 1.58, 1.4, 0x6ee7b7);
    this.addHotspot('spurs', 8.85, 2.45, 1.62, 0xf4f7fb);
    this.addHotspot('contact', 5.65, 2.05, -6.35, 0x67e8f9);
  }

  private addHotspot(id: string, x: number, y: number, z: number, color: number): void {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.userData['hotspotId'] = id;

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 18, 14),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 })
    );
    group.add(orb);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.012, 8, 30),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.52 })
    );
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    const hitbox = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 12, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitbox.userData['hotspotId'] = id;
    group.add(hitbox);

    this.scene.add(group);
    this.interactiveObjects.push(group);
    this.hotspotMarkers.push(group);
  }

  private createSteam(parent: THREE.Object3D, x: number, y: number, z: number): void {
    for (let index = 0; index < 3; index += 1) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.07 + index * 0.018, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xd8e2df, transparent: true, opacity: 0.22, depthWrite: false })
      );
      puff.position.set(x + index * 0.04, y + index * 0.16, z);
      puff.userData['baseY'] = y;
      puff.userData['offset'] = index * 0.31;
      parent.add(puff);
      this.steamPuffs.push(puff);
    }
  }

  private addBox(parent: THREE.Object3D, width: number, height: number, depth: number, material: THREE.Material, x: number, y: number, z: number, rotation: [number, number, number] = [0, 0, 0]): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private addCylinder(parent: THREE.Object3D, radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, x: number, y: number, z: number, rotation: [number, number, number] = [0, 0, 0], segments = 20): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private addSphere(parent: THREE.Object3D, radius: number, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private createTextPlane(text: string, width: number, height: number, fontSize: number, color: string, background: string): THREE.Mesh {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 192;
    const context = canvas.getContext('2d');
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = 'rgba(244, 215, 155, 0.35)';
      context.lineWidth = 8;
      context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
      context.fillStyle = color;
      let fittedFontSize = fontSize * 1.45;
      context.font = `700 ${fittedFontSize}px Georgia, serif`;
      while (fittedFontSize > 18 && context.measureText(text).width > canvas.width - 72) {
        fittedFontSize -= 2;
        context.font = `700 ${fittedFontSize}px Georgia, serif`;
      }
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 48);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  }

  private pickHotspot(event: MouseEvent): string | null {
    if (!this.camera) {
      return null;
    }

    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(this.interactiveObjects, true);

    for (const intersection of intersections) {
      let object: THREE.Object3D | null = intersection.object;
      while (object) {
        const hotspotId = object.userData['hotspotId'];
        if (hotspotId) {
          return hotspotId;
        }
        object = object.parent;
      }
    }

    return null;
  }

  private animate = (): void => {
    this.animationFrame = requestAnimationFrame(this.animate);

    if (!this.renderer || !this.camera) {
      return;
    }

    const delta = Math.min(this.clock.getDelta(), 0.12);
    const elapsed = this.clock.elapsedTime;
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    this.camera.position.lerp(this.desiredCameraPosition, ease);
    this.currentLookAt.lerp(this.desiredLookAt, ease);
    this.camera.lookAt(this.currentLookAt);

    if (!this.reducedMotion) {
      this.flames.forEach((flame, index) => {
        const pulse = Math.sin(elapsed * 7 + index * 1.7) * 0.12;
        flame.scale.y = Math.max(0.35, 1 + pulse);
        flame.rotation.y += 0.012 + index * 0.001;
      });

      this.candleLights.forEach((light, index) => {
        light.intensity = Math.max(0.25, light.intensity + Math.sin(elapsed * 5.2 + index) * 0.006);
      });

      this.hotspotMarkers.forEach((marker, index) => {
        const scale = 1 + Math.sin(elapsed * 2.4 + index * 0.8) * 0.08;
        marker.scale.set(scale, scale, scale);
        marker.rotation.y += 0.008;
      });

      this.steamPuffs.forEach((puff) => {
        const offset = puff.userData['offset'] as number;
        const baseY = puff.userData['baseY'] as number;
        const progress = (elapsed * 0.28 + offset) % 1;
        puff.position.y = baseY + progress * 0.65;
        const material = puff.material as THREE.MeshBasicMaterial;
        material.opacity = 0.24 * (1 - progress);
      });

      if (this.dust) {
        this.dust.rotation.y = elapsed * 0.012;
      }
    }

    this.renderer.render(this.scene, this.camera);
  };
}

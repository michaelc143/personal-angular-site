import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { Subscription, combineLatest } from 'rxjs';
import { DarkModeService } from '../services/dark-mode.service';
import { MadisonWeather, WeatherEffect, WeatherService } from '../services/weather.service';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  phase: number;
}

interface WaterSplash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface BuildingFaceSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  spacingX: number;
  spacingY: number;
  glass: boolean;
  seed: number;
}

interface BuildingWindow {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  warm: boolean;
  color: string;
  shadeHeight: number;
  deskGlow: boolean;
  living?: boolean;
  cycleDuration?: number;
  cycleDelay?: number;
}

interface FacadeDetail {
  x: number;
  y: number;
  w: number;
  h: number;
  glass: boolean;
  joints: string;
  edges: string;
  side: string;
  cornice: string;
  weathering: string;
}

interface StrokeLayer {
  path: string;
  opacity: number;
  width: number;
  color?: string;
}

interface TrafficCar {
  direction: 'east' | 'west';
  y: number;
  length: number;
  duration: number;
  delay: number;
  warmLight: boolean;
}

interface FlightPlane {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angle: number;
  scale: number;
  duration: number;
  delay: number;
  showContrail: boolean;
}

function seededFraction(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  opacity: number;
}

const WARM_WINDOW_TONES = ['#ffe1a6', '#f5c487', '#fff0cf', '#edb77c'];
const COOL_WINDOW_TONES = ['#a8c6e8', '#c4d8e5', '#94b3ce'];

const BUILDING_FACES: BuildingFaceSpec[] = [
  { x: 0, y: 505, w: 112, h: 215, spacingX: 16, spacingY: 16, glass: false, seed: 1 },
  { x: 158, y: 555, w: 96, h: 165, spacingX: 13, spacingY: 15, glass: false, seed: 2 },
  { x: 256, y: 548, w: 76, h: 172, spacingX: 13, spacingY: 15, glass: true, seed: 3 },
  { x: 334, y: 458, w: 96, h: 262, spacingX: 14, spacingY: 15, glass: false, seed: 4 },
  { x: 434, y: 502, w: 106, h: 218, spacingX: 13, spacingY: 15, glass: true, seed: 5 },
  { x: 532, y: 522, w: 84, h: 198, spacingX: 12, spacingY: 15, glass: false, seed: 6 },
  { x: 876, y: 482, w: 166, h: 238, spacingX: 16, spacingY: 15, glass: false, seed: 7 },
  { x: 1044, y: 488, w: 92, h: 232, spacingX: 14, spacingY: 15, glass: true, seed: 8 },
  { x: 1296, y: 482, w: 144, h: 238, spacingX: 16, spacingY: 16, glass: false, seed: 9 }
];

@Component({
  selector: 'app-background-effects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './background-effects.component.html',
  styleUrls: ['./background-effects.component.scss', './water-motion.component.scss', './mobile-background.component.scss']
})
export class BackgroundEffectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  isDarkMode = false;
  ambientEnabled = true;
  weather: MadisonWeather;

  readonly buildingFaces = BUILDING_FACES;
  readonly windows: BuildingWindow[] = this.buildSkylineWindows();
  readonly stars: Star[] = this.buildStars();
  readonly facadeDetails = this.buildFacadeDetails();
  readonly windowFrames = this.buildWindowFrames();
  readonly windowHalos = this.buildWindowHalos();
  readonly reflectedWindows = this.buildReflectedWindows();
  readonly grain = this.buildGrain();
  readonly reflectionLayers = this.buildReflectionLayers();
  readonly rippleLayers = this.buildRippleLayers();
  readonly waveBands = this.buildWaveBands();
  readonly dockPlanks = this.buildDockPlanks();
  readonly terraceArches = [516, 572, 628, 684, 740, 796, 852];
  readonly domeColumns = [652, 663, 674, 685, 696, 707, 718, 729, 740, 751, 762, 773, 784];
  readonly domeRibs = [
    'M720 330 C688 354 670 384 665 412',
    'M720 330 C700 356 689 385 686 412',
    'M720 330 C711 357 706 385 705 412',
    'M720 330 C729 357 734 385 735 412',
    'M720 330 C740 356 751 385 754 412',
    'M720 330 C752 354 770 384 775 412'
  ];
  readonly capitolReflectionBars = [
    { x: 676, y: 738, w: 88, o: 0.36 },
    { x: 664, y: 750, w: 112, o: 0.28 },
    { x: 682, y: 764, w: 76, o: 0.24 },
    { x: 658, y: 780, w: 124, o: 0.18 },
    { x: 672, y: 798, w: 96, o: 0.15 },
    { x: 652, y: 818, w: 136, o: 0.11 },
    { x: 678, y: 840, w: 84, o: 0.08 },
    { x: 666, y: 864, w: 108, o: 0.05 }
  ];
  readonly beaconReflectionBars = [
    { x: 392, y: 740, w: 20, o: 0.36 },
    { x: 386, y: 756, w: 32, o: 0.28 },
    { x: 390, y: 774, w: 24, o: 0.22 },
    { x: 382, y: 796, w: 40, o: 0.16 },
    { x: 388, y: 820, w: 28, o: 0.12 },
    { x: 384, y: 848, w: 36, o: 0.08 }
  ];
  readonly shorelineLamps = [190, 260, 355, 455, 520, 610, 720, 830, 920, 1005, 1095, 1185, 1275];
  readonly shorelineTrees = [
    { cx: 140, r: 16 }, { cx: 164, r: 20 }, { cx: 294, r: 18 }, { cx: 314, r: 15 },
    { cx: 1124, r: 17 }, { cx: 1146, r: 22 }, { cx: 1172, r: 15 }, { cx: 1248, r: 18 }
  ];
  readonly trafficCars: TrafficCar[] = [
    { direction: 'east', y: 722, length: 14, duration: 28, delay: -6, warmLight: true },
    { direction: 'east', y: 722, length: 18, duration: 41, delay: -24, warmLight: true },
    { direction: 'east', y: 722, length: 13, duration: 35, delay: -15, warmLight: false },
    { direction: 'west', y: 726, length: 15, duration: 31, delay: -11, warmLight: true },
    { direction: 'west', y: 726, length: 17, duration: 46, delay: -32, warmLight: true },
    { direction: 'west', y: 726, length: 13, duration: 26, delay: -19, warmLight: false }
  ];
  readonly planes: FlightPlane[] = [
    {
      startX: -90,
      startY: 195,
      endX: 1540,
      endY: 118,
      angle: -2.7,
      scale: 0.9,
      duration: 118,
      delay: -18,
      showContrail: true
    },
    {
      startX: 1530,
      startY: 156,
      endX: -80,
      endY: 224,
      angle: 2.4,
      scale: 0.72,
      duration: 164,
      delay: -82,
      showContrail: false
    }
  ];

  private ctx?: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private splashes: WaterSplash[] = [];
  private animationFrameId?: number;
  private subs = new Subscription();
  private width = 0;
  private height = 0;
  private lastFlashAt = 0;
  private flashAlpha = 0;
  private readonly mediaQuery =
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  private readonly compactViewport =
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px), (pointer: coarse)') : null;
  private readonly resizeHandler = () => this.onResize();
  private readonly visibilityHandler = () => this.syncAnimationState();

  constructor(
    private readonly weatherService: WeatherService,
    private readonly darkModeService: DarkModeService,
    private readonly zone: NgZone
  ) {
    this.weather = this.weatherService.getWeatherSnapshot();
  }

  get skyClass(): string {
    const mode = this.isDarkMode || !this.weather.isDay ? 'sky-night' : 'sky-day';
    const mood = !this.isDarkMode && this.weather.isDay && this.weather.effect === 'clear'
      ? 'sky-sunset'
      : `sky-${this.weather.effect}`;
    const ambient = this.ambientEnabled ? 'ambient-on' : 'ambient-off';
    return `${mode} ${mood} ${ambient}`;
  }

  get showClouds(): boolean {
    return this.weather.effect === 'cloudy' || this.weather.effect === 'rain' ||
      this.weather.effect === 'snow' || this.weather.effect === 'storm' ||
      this.weather.effect === 'fog';
  }

  get showStars(): boolean {
    return (this.isDarkMode || !this.weather.isDay) && this.weather.effect === 'clear';
  }

  get showBoat(): boolean {
    return this.weather.effect !== 'storm' && this.weather.effect !== 'fog';
  }

  get showTraffic(): boolean {
    return this.ambientEnabled && this.weather.effect !== 'fog';
  }

  get showPlanes(): boolean {
    return this.ambientEnabled && this.weather.effect !== 'storm';
  }

  get showBirds(): boolean {
    return this.ambientEnabled &&
      !this.isDarkMode &&
      this.weather.isDay &&
      (this.weather.effect === 'clear' || this.weather.effect === 'cloudy');
  }

  get celestialCx(): number {
    return this.isDarkMode || !this.weather.isDay ? 1140 : 310;
  }

  get celestialCy(): number {
    return this.isDarkMode || !this.weather.isDay ? 155 : 225;
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      this.ctx = canvas.getContext('2d') ?? undefined;
      this.initCanvas();
    }

    this.subs.add(
      combineLatest([
        this.darkModeService.darkMode$,
        this.weatherService.weather$,
        this.weatherService.ambientEnabled$
      ]).subscribe(([dark, weather, ambient]) => {
        const effectChanged = this.weather.effect !== weather.effect;
        this.isDarkMode = dark;
        this.weather = weather;
        this.ambientEnabled = ambient;
        if (effectChanged || this.particles.length === 0) {
          this.createParticles(weather.effect);
          this.splashes = [];
        }
        this.syncAnimationState();
      })
    );

    document.addEventListener('visibilitychange', this.visibilityHandler);
    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.resizeHandler, { passive: true });
    });
  }

  ngOnDestroy(): void {
    this.stopAnimation();
    this.subs.unsubscribe();
    document.removeEventListener('visibilitychange', this.visibilityHandler);
    window.removeEventListener('resize', this.resizeHandler);
  }

  private onResize(): void {
    // Mobile browser chrome changes height while scrolling without changing the scene width.
    if (this.compactViewport?.matches && window.innerWidth === this.width) return;
    this.initCanvas();
    this.createParticles(this.weather.effect);
  }

  private initCanvas(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = canvas.parentElement?.clientHeight || window.innerHeight;
    canvas.width = Math.floor(this.width * dpr);
    canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private syncAnimationState(): void {
    const reduced = this.mediaQuery?.matches ?? false;
    const shouldAnimate = this.ambientEnabled && !reduced && !document.hidden && !!this.ctx;

    if (!shouldAnimate || this.weather.effect === 'clear') {
      this.stopAnimation();
      this.clearCanvas();
      return;
    }

    if (!this.animationFrameId) {
      // Canvas frames do not change Angular bindings.
      this.zone.runOutsideAngular(() => this.animate(performance.now()));
    }
  }

  private stopAnimation(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = undefined;
    }
  }

  private clearCanvas(): void {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private createParticles(effect: WeatherEffect): void {
    const compact = this.width < 768;
    const count =
      effect === 'snow' ? (compact ? 45 : 95) :
      effect === 'rain' ? (compact ? 55 : 110) :
      effect === 'storm' ? (compact ? 80 : 160) :
      effect === 'fog' ? (compact ? 5 : 9) :
      effect === 'cloudy' ? (compact ? 12 : 24) :
      0;

    this.particles = Array.from({ length: count }, () => {
      if (effect === 'rain' || effect === 'storm') {
        return {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: effect === 'storm' ? 14 + Math.random() * 14 : 10 + Math.random() * 10,
          speedX: effect === 'storm' ? -2.2 - Math.random() * 1.4 : -1.1 - Math.random() * 0.6,
          speedY: effect === 'storm' ? 11 + Math.random() * 6 : 8 + Math.random() * 4,
          alpha: 0.14 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2
        };
      }
      if (effect === 'fog') {
        return {
          x: Math.random() * this.width,
          y: this.height * (0.25 + Math.random() * 0.55),
          size: 220 + Math.random() * 260,
          speedX: 0.18 + Math.random() * 0.22,
          speedY: 0,
          alpha: 0.04 + Math.random() * 0.05,
          phase: Math.random() * Math.PI * 2
        };
      }
      if (effect === 'cloudy') {
        return {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          size: 1 + Math.random() * 1.8,
          speedX: 0.12 + Math.random() * 0.25,
          speedY: 0.18 + Math.random() * 0.28,
          alpha: 0.06 + Math.random() * 0.1,
          phase: Math.random() * Math.PI * 2
        };
      }
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 1.2 + Math.random() * 2.8,
        speedX: -0.35 + Math.random() * 0.7,
        speedY: 0.65 + Math.random() * 1.35,
        alpha: 0.28 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2
      };
    });
  }

  private animate(now: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);
    const effect = this.weather.effect;
    const isBrightDay = !this.isDarkMode && this.weather.isDay;
    // Match the SVG's xMidYMax slice transform when placing rain splashes.
    const sceneScale = Math.max(this.width / 1440, this.height / 900);
    const waterTop = Math.max(0, this.height + (728 - 900) * sceneScale);

    if (effect === 'storm') {
      if (now - this.lastFlashAt > 7000 + Math.random() * 6000) {
        this.lastFlashAt = now;
        this.flashAlpha = 0.14;
      }
      if (this.flashAlpha > 0.004) {
        ctx.fillStyle = `rgba(215, 228, 255, ${this.flashAlpha})`;
        ctx.fillRect(0, 0, this.width, this.height);
        this.flashAlpha *= 0.88;
      }
    }

    if (effect === 'rain' || effect === 'storm') {
      ctx.strokeStyle = isBrightDay ? '#cbd5e1' : '#b8ccf0';
      ctx.lineWidth = effect === 'storm' ? 1.25 : 1;
      for (const p of this.particles) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.speedX * 1.4, p.y + p.size);
        ctx.stroke();

        p.x += p.speedX;
        p.y += p.speedY;
        if (p.y > this.height + 20 || p.x < -20) {
          if (p.y >= waterTop && this.splashes.length < 36 && Math.random() < 0.35) {
            this.splashes.push({
              x: p.x,
              y: waterTop + Math.random() * (this.height - waterTop),
              radius: 1,
              maxRadius: effect === 'storm' ? 14 : 10,
              alpha: 0.24
            });
          }
          p.y = -20 - Math.random() * 80;
          p.x = Math.random() * (this.width + 120);
        }
      }

      ctx.lineWidth = 0.9;
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const s = this.splashes[i];
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.radius * 1.8, s.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        s.radius += 0.45;
        s.alpha *= 0.92;
        if (s.radius >= s.maxRadius || s.alpha < 0.02) {
          this.splashes.splice(i, 1);
        }
      }
    } else if (effect === 'fog') {
      for (const p of this.particles) {
        const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.size);
        const rgb = isBrightDay ? '241, 240, 236' : '160, 174, 198';
        grad.addColorStop(0, `rgba(${rgb}, ${p.alpha})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.speedX;
        if (p.x - p.size > this.width) p.x = -p.size;
      }
    } else {
      ctx.fillStyle = isBrightDay ? '#ffffff' : '#e6eefc';
      for (const p of this.particles) {
        p.phase += 0.015;
        p.x += p.speedX + Math.sin(p.phase) * (effect === 'snow' ? 0.35 : 0.08);
        p.y += p.speedY;

        if (p.y > this.height + 10) {
          p.y = -10;
          p.x = Math.random() * this.width;
        }
        if (p.x > this.width + 10) p.x = -10;
        if (p.x < -10) p.x = this.width + 10;

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    this.animationFrameId = requestAnimationFrame((ts) => this.animate(ts));
  }

  private buildFacadeDetails(): FacadeDetail[] {
    const buildFace = (
      x: number,
      y: number,
      w: number,
      h: number,
      spacingX: number,
      spacingY: number,
      glass: boolean
    ): FacadeDetail => {
      const joints: string[] = [];
      const edges: string[] = [];
      for (let yy = y + spacingY; yy < y + h; yy += spacingY) {
        joints.push(`M${x + 1} ${yy}h${w - 2}`);
        edges.push(`M${x + 2} ${yy + 1}h${w - 4}`);
      }
      for (let xx = x + spacingX; xx < x + w; xx += spacingX) {
        joints.push(`M${xx} ${y + 2}v${h - 4}`);
      }
      edges.push(`M${x + 1} ${y + 2}v${h - 4}`);
      const sideWidth = Math.round(w * (glass ? 0.12 : 0.16));
      const side = `M${x + w - sideWidth} ${y + 3} L${x + w} ${y} V${y + h} L${x + w - sideWidth} ${y + h - 3} Z`;
      const cornice = `M${x + 1} ${y + 2} H${x + w - 1} M${x + 1} ${y + 5} H${x + w - 1}`;
      const marks: string[] = [];
      if (!glass) {
        for (let i = 0; i < Math.round(w * h / 220); i++) {
          const seed = x * 7 + i * 11;
          const mx = x + 2 + seededFraction(seed + 1) * (w - 12);
          const my = y + 7 + seededFraction(seed + 2) * (h - 12);
          const length = 1 + seededFraction(seed + 3) * 6;
          marks.push(`M${mx.toFixed(1)} ${my.toFixed(1)}h${length.toFixed(1)}`);
        }
      }
      return { x, y, w, h, glass, joints: joints.join(' '), edges: edges.join(' '),
        side, cornice, weathering: marks.join(' ') };
    };

    const faces = BUILDING_FACES.map(({ x, y, w, h, spacingX, spacingY, glass }) =>
      buildFace(x, y, w, h, spacingX, spacingY, glass)
    );

    return [...faces, buildFace(1126, 660, 178, 60, 14, 15, true)];
  }

  private buildGrain(): { light: string; dark: string } {
    const light: string[] = [];
    const dark: string[] = [];
    for (let i = 0; i < 1200; i++) {
      const x = (seededFraction(i * 3 + 1) * 160).toFixed(1);
      const y = (seededFraction(i * 3 + 2) * 160).toFixed(1);
      (i % 2 ? light : dark).push(`M${x} ${y}h0.1`);
    }
    return { light: light.join(' '), dark: dark.join(' ') };
  }

  private buildWindowFrames(): { recesses: string; panes: string; highlights: string } {
    const recesses: string[] = [];
    const panes: string[] = [];
    const highlights: string[] = [];
    for (const face of BUILDING_FACES) {
      const cols = Math.floor((face.w - 4) / face.spacingX);
      const rows = Math.floor((face.h - 4) / face.spacingY);
      const w = Math.max(5, Math.min(8, face.spacingX - 6));
      const h = Math.max(6, Math.min(9, face.spacingY - 6));
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = face.x + col * face.spacingX + Math.floor((face.spacingX - w) / 2);
          const y = face.y + row * face.spacingY + Math.floor((face.spacingY - h) / 2);
          recesses.push(`M${x - 1} ${y - 1}h${w + 2}v${h + 2}h-${w + 2}Z`);
          panes.push(`M${x} ${y}h${w}v${h}h-${w}Z`);
          if (seededFraction(face.seed * 83 + row * 17 + col) > 0.42) {
            highlights.push(`M${x} ${y + h + 1}h${w} M${x + 1} ${y + 1}l${Math.min(3, w - 2)} 1.5`);
          }
        }
      }
    }
    return { recesses: recesses.join(' '), panes: panes.join(' '), highlights: highlights.join(' ') };
  }

  private buildReflectedWindows(): { color: string; path: string }[] {
    const groups = new Map<string, string[]>();
    for (const win of this.windows) {
      const paths = groups.get(win.color) ?? [];
      paths.push(`M${win.x} ${win.y}h${win.w}v${win.h}h-${win.w}Z`);
      groups.set(win.color, paths);
    }
    return Array.from(groups, ([color, paths]) => ({ color, path: paths.join(' ') }));
  }

  private buildWindowHalos(): { warm: string; cool: string } {
    const warm: string[] = [];
    const cool: string[] = [];
    for (const win of this.windows) {
      (win.warm ? warm : cool).push(`M${win.x} ${win.y}h${win.w}v${win.h}h-${win.w}Z`);
    }
    return { warm: warm.join(' '), cool: cool.join(' ') };
  }

  private buildReflectionLayers(): StrokeLayer[] {
    const warm: string[] = [];
    const cool: string[] = [];
    for (const [index, win] of this.windows.entries()) {
      if (seededFraction(index + 20) < 0.42) continue;
      for (let j = 0; j < 3; j++) {
        const seed = index * 13 + j * 7 + 31;
        const depth = seededFraction(seed);
        const y = 732 + depth * depth * 163;
        const spread = (y - 728) / 172;
        const center = win.x + win.w / 2 + (seededFraction(seed + 1) - 0.5) * spread * 13;
        const width = (2 + seededFraction(seed + 2) * 9) * (0.55 + spread);
        (win.warm ? warm : cool).push(`M${center.toFixed(1)} ${y.toFixed(1)}h${width.toFixed(1)}`);
      }
    }
    return [
      { path: warm.join(' '), color: '#f3cf90', opacity: 0.25, width: 1.1 },
      { path: cool.join(' '), color: '#b0c8e2', opacity: 0.18, width: 0.9 }
    ];
  }

  private buildWaveBands(): { path: string; width: number; opacity: number }[] {
    const ranges = [
      { top: 734, bottom: 772, min: 15, max: 55, width: 0.7, opacity: 0.16 },
      { top: 770, bottom: 834, min: 30, max: 90, width: 1, opacity: 0.2 },
      { top: 830, bottom: 898, min: 55, max: 140, width: 1.3, opacity: 0.23 }
    ];
    return ranges.map((range, band) => {
      const paths: string[] = [];
      for (let i = 0; i < 42; i++) {
        const seed = band * 1000 + i * 7 + 41;
        const x = -40 + seededFraction(seed) * 1480;
        const y = range.top + seededFraction(seed + 1) * (range.bottom - range.top);
        const length = range.min + seededFraction(seed + 2) * (range.max - range.min);
        const rise = (0.5 + seededFraction(seed + 3)) * (band + 1);
        paths.push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(length * 0.45).toFixed(1)} -${rise.toFixed(1)} ${length.toFixed(1)} 0`);
      }
      return { path: paths.join(' '), width: range.width, opacity: range.opacity };
    });
  }

  private buildDockPlanks(): string {
    const joints: string[] = [];
    // Interpolate between the two edges of the dock in perspective.
    for (let i = 1; i < 15; i++) {
      const t = i / 15;
      const x1 = 1085 + 86 * t;
      const y1 = 734 + 29 * t;
      const x2 = 1103 + 87 * t;
      const y2 = 730 + 24 * t;
      joints.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
    return joints.join(' ');
  }

  private buildRippleLayers(): StrokeLayer[] {
    const paths: string[][] = [[], [], []];
    for (let i = 0; i < 560; i++) {
      const depth = seededFraction(i * 5 + 101);
      const x = seededFraction(i * 5 + 102) * 1440;
      const y = 730 + depth * depth * 168;
      const length = (2 + seededFraction(i * 5 + 103) * 24) * (0.35 + depth * 1.8);
      const bend = (seededFraction(i * 5 + 104) - 0.5) * 1.4 * depth;
      const layer = i % 3;
      paths[layer].push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(length / 2).toFixed(1)} ${bend.toFixed(1)} ${length.toFixed(1)} 0`);
    }
    return paths.map((path, i) => ({
      path: path.join(' '),
      opacity: [0.11, 0.16, 0.22][i],
      width: [0.55, 0.7, 0.85][i]
    }));
  }

  private buildSkylineWindows(): BuildingWindow[] {
    const wins: BuildingWindow[] = [];
    let livingCount = 0;

    for (const face of BUILDING_FACES) {
      const cols = Math.floor((face.w - 4) / face.spacingX);
      const rows = Math.floor((face.h - 4) / face.spacingY);
      const paneW = Math.max(5, Math.min(8, face.spacingX - 6));
      const paneH = Math.max(6, Math.min(9, face.spacingY - 6));
      const insetX = Math.floor((face.spacingX - paneW) / 2);
      const insetY = Math.floor((face.spacingY - paneH) / 2);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const frac = seededFraction(face.seed * 1000 + r * 31 + c * 17);
          if (frac <= 0.36) continue;

          const isLiving = livingCount < 24 && frac > 0.74 && (r + c) % 3 === 0;
          if (isLiving) livingCount++;

          const shadeFrac = seededFraction(face.seed * 3000 + r * 19 + c * 11);
          const shadeHeight = shadeFrac > 0.65 ? Math.round(paneH * (0.25 + shadeFrac * 0.35)) : 0;

          const warm = frac > 0.48;
          const tones = warm ? WARM_WINDOW_TONES : COOL_WINDOW_TONES;
          const tone = Math.floor(seededFraction(face.seed * 101 + (Math.floor(c / 2) * 7 + r * 31)) * tones.length);

          wins.push({
            x: face.x + c * face.spacingX + insetX,
            y: face.y + r * face.spacingY + insetY,
            w: paneW,
            h: paneH,
            opacity: frac > 0.8 ? 0.88 : frac > 0.58 ? 0.58 : 0.28,
            warm,
            color: tones[tone],
            shadeHeight,
            deskGlow: frac > 0.78 && !face.glass,
            living: isLiving,
            cycleDuration: isLiving ? 26 + Math.round(frac * 58) : undefined,
            cycleDelay: isLiving ? -Math.round(seededFraction(face.seed * 97 + r * 13 + c) * 40) : undefined
          });
        }
      }
    }

    return wins;
  }

  private buildStars(): Star[] {
    return Array.from({ length: 42 }, (_, i) => {
      const h1 = Math.sin((i + 1) * 78.233) * 43758.5453;
      const h2 = Math.sin((i + 1) * 39.425) * 19283.1234;
      const f1 = h1 - Math.floor(h1);
      const f2 = h2 - Math.floor(h2);
      return {
        x: Math.round(f1 * 1440),
        y: Math.round(f2 * 360),
        r: f1 > 0.78 ? 1.8 : f1 > 0.45 ? 1.2 : 0.8,
        phase: f2 * 6,
        opacity: 0.35 + f1 * 0.55
      };
    });
  }
}

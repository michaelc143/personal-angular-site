import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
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

interface BuildingWindow {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  warm: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  opacity: number;
}

@Component({
  selector: 'app-background-effects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './background-effects.component.html',
  styleUrls: ['./background-effects.component.scss']
})
export class BackgroundEffectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  isDarkMode = false;
  ambientEnabled = true;
  weather: MadisonWeather;

  readonly windows: BuildingWindow[] = this.buildSkylineWindows();
  readonly stars: Star[] = this.buildStars();
  readonly terraceArches = [516, 572, 628, 684, 740, 796, 852];
  readonly domeColumns = [656, 668, 680, 692, 704, 716, 728, 740, 752, 764, 776];
  readonly domeRibs = [
    'M720 330 C692 355 676 385 671 412',
    'M720 330 C704 358 693 386 690 412',
    'M720 330 C714 358 709 386 708 412',
    'M720 330 C726 358 731 386 732 412',
    'M720 330 C736 358 747 386 750 412',
    'M720 330 C748 355 764 385 769 412'
  ];
  readonly capitolReflectionBars = [
    { x: 678, y: 738, w: 84, o: 0.36 },
    { x: 668, y: 750, w: 104, o: 0.28 },
    { x: 686, y: 764, w: 68, o: 0.24 },
    { x: 662, y: 780, w: 116, o: 0.18 },
    { x: 676, y: 798, w: 88, o: 0.15 },
    { x: 656, y: 818, w: 128, o: 0.11 },
    { x: 682, y: 840, w: 76, o: 0.08 },
    { x: 668, y: 864, w: 104, o: 0.05 }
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

  private ctx?: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private animationFrameId?: number;
  private subs = new Subscription();
  private width = 0;
  private height = 0;
  private lastFlashAt = 0;
  private flashAlpha = 0;
  private readonly mediaQuery =
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  private readonly visibilityHandler = () => this.syncAnimationState();

  constructor(
    private readonly weatherService: WeatherService,
    private readonly darkModeService: DarkModeService
  ) {
    this.weather = this.weatherService.getWeatherSnapshot();
  }

  get skyClass(): string {
    if (this.isDarkMode || !this.weather.isDay) {
      return `sky-night sky-${this.weather.effect}`;
    }
    return `sky-day sky-${this.weather.effect}`;
  }

  get showClouds(): boolean {
    return this.weather.effect === 'cloudy' || this.weather.effect === 'rain' ||
      this.weather.effect === 'snow' || this.weather.effect === 'storm' ||
      this.weather.effect === 'fog';
  }

  get showStars(): boolean {
    return (this.isDarkMode || !this.weather.isDay) && this.weather.effect === 'clear';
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
        }
        this.syncAnimationState();
      })
    );

    document.addEventListener('visibilitychange', this.visibilityHandler);
  }

  ngOnDestroy(): void {
    this.stopAnimation();
    this.subs.unsubscribe();
    document.removeEventListener('visibilitychange', this.visibilityHandler);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.initCanvas();
    this.createParticles(this.weather.effect);
  }

  private initCanvas(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    canvas.width = Math.floor(this.width * dpr);
    canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private syncAnimationState(): void {
    const reduced = this.mediaQuery?.matches ?? false;
    const shouldAnimate = this.ambientEnabled && !reduced && !document.hidden && !!this.ctx;

    if (!shouldAnimate) {
      this.stopAnimation();
      this.clearCanvas();
      return;
    }

    if (this.weather.effect === 'clear') {
      this.stopAnimation();
      this.clearCanvas();
      return;
    }

    if (!this.animationFrameId) {
      this.animate(performance.now());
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
        // Gentle faint ambient flurries/dust for calm overcast atmosphere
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
      // Snow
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
          p.y = -20 - Math.random() * 80;
          p.x = Math.random() * (this.width + 120);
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
      // Snow or subtle overcast ambient drift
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

  private buildSkylineWindows(): BuildingWindow[] {
    const wins: BuildingWindow[] = [];
    const addGrid = (
      startX: number,
      startY: number,
      cols: number,
      rows: number,
      gapX: number,
      gapY: number,
      w: number,
      h: number,
      seed: number
    ) => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hash = Math.sin((seed + r * 31 + c * 17) * 12.9898) * 43758.5453;
          const frac = hash - Math.floor(hash);
          if (frac > 0.36) {
            wins.push({
              x: startX + c * gapX,
              y: startY + r * gapY,
              w,
              h,
              opacity: frac > 0.8 ? 0.88 : frac > 0.58 ? 0.58 : 0.28,
              warm: frac > 0.48
            });
          }
        }
      }
    };

    // Far left mid-rise
    addGrid(14, 520, 6, 8, 16, 16, 8, 9, 1);
    // Left cream mid-rise
    addGrid(168, 566, 6, 7, 13, 15, 7, 9, 2);
    // Left inner dark building
    addGrid(266, 560, 4, 8, 13, 15, 6, 8, 3);
    // Tall left tower (below beacon)
    addGrid(348, 470, 5, 11, 14, 15, 8, 8, 4);
    // Left-center mid blocks
    addGrid(446, 512, 6, 8, 13, 15, 7, 8, 5);
    addGrid(540, 535, 5, 6, 12, 15, 6, 8, 6);
    // Right-center wide stone block
    addGrid(892, 498, 9, 9, 16, 15, 8, 8, 7);
    // Right-center darker glass tower
    addGrid(1056, 502, 5, 10, 14, 15, 8, 8, 8);
    // Far right warm block
    addGrid(1308, 498, 7, 9, 16, 16, 8, 9, 9);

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

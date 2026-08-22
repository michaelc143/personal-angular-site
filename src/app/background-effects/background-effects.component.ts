import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
};

/**
 * Ambient "constellation" canvas. Warm-minimal rules:
 * - ink-colored, very low alpha (texture, not spectacle)
 * - slower drift than before; nodes breathe subtly instead of flickering
 * - theme color is cached and refreshed only on theme change / resize,
 *   not every animation frame
 */
@Component({
  selector: 'app-background-effects',
  standalone: true,
  templateUrl: './background-effects.component.html',
  styleUrls: ['./background-effects.component.scss']
})
export class BackgroundEffectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private nodes: Node[] = [];
  private numNodes = 28;
  private animationFrameId?: number;

  /** Cached per-theme draw color + alphas; refreshed via MutationObserver on body class. */
  private theme = { line: '#1f1e1d', node: '#1f1e1d', nodeAlpha: 0.18, lineAlpha: 0.05 };
  private themeObserver?: MutationObserver;
  private readonly mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  ngAfterViewInit() {
    if (this.mediaQuery.matches) return;

    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.refreshTheme();
    this.observeThemeChanges();
    this.initCanvas();
    this.createNodes();
    this.animate();
  }

  ngOnDestroy() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    this.themeObserver?.disconnect();
  }

  initCanvas() {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  @HostListener('window:resize')
  onResize() {
    this.initCanvas();
  }

  /** Watch body.light-mode/dark-mode flips so colors follow the theme without per-frame DOM reads. */
  private observeThemeChanges() {
    this.themeObserver = new MutationObserver(() => this.refreshTheme());
    this.themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  private refreshTheme() {
    const dark = document.body.classList.contains('dark-mode');
    this.theme = dark
      ? { line: '#f0eee6', node: '#7fb069', nodeAlpha: 0.16, lineAlpha: 0.06 }
      : { line: '#3d3d3a', node: '#4a8c3e', nodeAlpha: 0.22, lineAlpha: 0.07 };
  }

  private createNodes() {
    const nodeCount = window.innerWidth < 768 ? Math.round(this.numNodes / 2) : this.numNodes;
    this.nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius: 1 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2
    }));
  }

  private animate() {
    const { width, height } = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, width, height);

    // Connections — hairline-faint web
    this.ctx.strokeStyle = this.theme.line;
    this.ctx.globalAlpha = this.theme.lineAlpha;
    this.ctx.lineWidth = 1;
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dist = Math.hypot(this.nodes[i].x - this.nodes[j].x, this.nodes[i].y - this.nodes[j].y);
        if (dist < 170) {
          // fade lines with distance so edges dissolve instead of cutting off
          this.ctx.globalAlpha = this.theme.lineAlpha * (1 - dist / 170);
          this.ctx.beginPath();
          this.ctx.moveTo(this.nodes[i].x, this.nodes[i].y);
          this.ctx.lineTo(this.nodes[j].x, this.nodes[j].y);
          this.ctx.stroke();
        }
      }
    }

    // Nodes — slow drift with a gentle breathing pulse
    for (const node of this.nodes) {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;
      node.phase += 0.008;

      const breathe = 1 + Math.sin(node.phase) * 0.25;
      this.ctx.fillStyle = this.theme.node;
      this.ctx.globalAlpha = this.theme.nodeAlpha * breathe;
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, node.radius * breathe, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }
}

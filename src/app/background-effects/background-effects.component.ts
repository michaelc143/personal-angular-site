import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-background-effects',
  standalone: true,
  templateUrl: './background-effects.component.html',
  styleUrls: ['./background-effects.component.scss']
})
export class BackgroundEffectsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private nodes: any[] = [];
  private numNodes = 40;
  private animationFrameId?: number;

  ngAfterViewInit() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.initCanvas();
    this.createNodes();
    this.animate();
  }

  ngOnDestroy() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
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

  createNodes() {
    const nodeCount = window.innerWidth < 768 ? this.numNodes / 2 : this.numNodes;
    this.nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: Math.random()
      }));
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
    
    // Get theme-aware color from CSS variables
    const styles = getComputedStyle(document.body);
    const primaryColor = styles.getPropertyValue('--text-secondary').trim() || '#5a6a7a';
    
    // Draw connections
    this.ctx.strokeStyle = primaryColor;
    this.ctx.globalAlpha = 0.24;
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dist = Math.hypot(this.nodes[i].x - this.nodes[j].x, this.nodes[i].y - this.nodes[j].y);
        if (dist < 150) {
          this.ctx.beginPath();
          this.ctx.moveTo(this.nodes[i].x, this.nodes[i].y);
          this.ctx.lineTo(this.nodes[j].x, this.nodes[j].y);
          this.ctx.stroke();
        }
      }
    }

    // Draw nodes and update positions
    for (let node of this.nodes) {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > window.innerWidth) node.vx *= -1;
      if (node.y < 0 || node.y > window.innerHeight) node.vy *= -1;

      this.ctx.fillStyle = primaryColor;
      this.ctx.globalAlpha = 0.55;
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }
}

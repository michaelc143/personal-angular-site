import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, ChildrenOutletContexts } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatRippleModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AppDarkModeToggleComponent } from './app-dark-mode-toggle/app-dark-mode-toggle.component';
import { BackgroundEffectsComponent } from './background-effects/background-effects.component';
import { routeAnimation } from './animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    RouterOutlet,
    AppDarkModeToggleComponent, 
    BackgroundEffectsComponent,
    MatButtonModule, 
    MatIconModule, 
    MatMenuModule, 
    MatRippleModule, 
    MatTooltipModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  animations: [routeAnimation]
})
export class AppComponent {
  title = 'personal-angular-site';

  // Route transition animations are skipped for users who prefer reduced motion
  readonly prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private contexts: ChildrenOutletContexts) {}

  getRouteAnimationData() {
    if (this.prefersReducedMotion) return undefined;
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.['animation'];
  }
}

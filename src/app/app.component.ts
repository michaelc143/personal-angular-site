import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, ChildrenOutletContexts } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatRippleModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Observable } from 'rxjs';
import { AppDarkModeToggleComponent } from './app-dark-mode-toggle/app-dark-mode-toggle.component';
import { BackgroundEffectsComponent } from './background-effects/background-effects.component';
import { MadisonWeather, WeatherService } from './services/weather.service';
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
export class AppComponent implements OnInit {
  title = 'personal-angular-site';
  weather$: Observable<MadisonWeather>;
  ambientEnabled$: Observable<boolean>;

  // Route transition animations are skipped for users who prefer reduced motion
  readonly prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private contexts: ChildrenOutletContexts,
    private weatherService: WeatherService
  ) {
    this.weather$ = this.weatherService.weather$;
    this.ambientEnabled$ = this.weatherService.ambientEnabled$;
  }

  ngOnInit(): void {
    this.weatherService.ensureLoaded();
  }

  toggleAmbientWeather(): void {
    this.weatherService.toggleAmbient();
  }

  getWeatherIcon(weather: MadisonWeather): string {
    switch (weather.effect) {
      case 'clear':
        return weather.isDay ? 'wb_sunny' : 'nights_stay';
      case 'rain':
        return 'grain';
      case 'snow':
        return 'ac_unit';
      case 'storm':
        return 'thunderstorm';
      case 'fog':
        return 'foggy';
      default:
        return 'cloud';
    }
  }

  getRouteAnimationData() {
    if (this.prefersReducedMotion) return undefined;
    return this.contexts.getContext('primary')?.route?.snapshot?.data?.['animation'];
  }
}

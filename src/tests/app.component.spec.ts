import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from 'src/app/app.component';
import { AppDarkModeToggleComponent } from 'src/app/app-dark-mode-toggle/app-dark-mode-toggle.component';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRippleModule } from '@angular/material/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { WeatherService } from 'src/app/services/weather.service';

const weatherServiceMock = {
  weather$: of({
    tempF: 28,
    weatherCode: 71,
    label: 'Light Snow',
    effect: 'snow' as const,
    isDay: false,
    windMph: 6,
    precipitation: 0.1,
    fetchedAt: Date.now()
  }),
  ambientEnabled$: of(true),
  ensureLoaded: () => {},
  toggleAmbient: () => {},
  getWeatherSnapshot: () => ({
    tempF: 28,
    weatherCode: 71,
    label: 'Light Snow',
    effect: 'snow' as const,
    isDay: false,
    windMph: 6,
    precipitation: 0.1,
    fetchedAt: Date.now()
  }),
  getAmbientEnabledSnapshot: () => true
};

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule(
      {
        imports: [
          AppComponent,
          AppDarkModeToggleComponent,
          RouterTestingModule,
          MatCardModule,
          MatIconModule,
          MatSlideToggleModule,
          MatButtonModule,
          MatMenuModule,
          MatTooltipModule,
          MatRippleModule,
          NoopAnimationsModule
        ],
        providers: [
          { provide: WeatherService, useValue: weatherServiceMock }
        ]
      }
    ).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it(`should have as title 'personal-angular-site'`, () => {
    expect(component.title).toEqual('personal-angular-site');
  });

  it('should generate the toolbar with weather pill', () => {
    expect(fixture.debugElement.query(By.css('.toolbar'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('app-app-dark-mode-toggle'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('.weather-pill'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('.weather-pill')).nativeElement.textContent).toContain('Madison, WI');
    expect(fixture.debugElement.query(By.css('.menu-btn'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('.github-link'))).toBeTruthy();
    expect(fixture.debugElement.query(By.css('.toolbar-name'))).toBeTruthy();
  });

  it('should render the ambient weather toggle button', () => {
    const toggle = fixture.debugElement.query(By.css('.ambient-toggle'));
    expect(toggle).toBeTruthy();
    expect(toggle.nativeElement.textContent).toContain('Ambient Weather: On');
  });

  it('should render a router outlet', () => {
    expect(fixture.debugElement.query(By.css('router-outlet'))).toBeTruthy();
  });

  it('should render the footer home link', () => {
    const link = fixture.debugElement.query(By.css('.footer-home'));
    expect(link).toBeTruthy();
    expect(link.attributes['routerLink']).toBe('');
  });

  it('should link the resume in the nav to the local PDF', () => {
    const link = fixture.debugElement.query(By.css('.toolbar-nav a[href="/resume.pdf"]'));
    expect(link).toBeTruthy();
    expect(link.nativeElement.textContent.trim()).toBe('Resume');
    expect(link.attributes['target']).toBe('_blank');
    expect(link.attributes['rel']).toBe('noopener');
  });

  it('should link the resume in the pages menu to the local PDF', () => {
    fixture.debugElement.query(By.css('.menu-btn')).nativeElement.click();
    fixture.detectChanges();

    const menuLink = document.querySelector('a[aria-label="resume"]');
    expect(menuLink).toBeTruthy();
    expect(menuLink?.getAttribute('href')).toBe('/resume.pdf');
    expect(menuLink?.getAttribute('target')).toBe('_blank');
    expect(menuLink?.getAttribute('rel')).toBe('noopener');
  });
});

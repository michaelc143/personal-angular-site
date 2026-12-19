import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomePageComponent } from 'src/app/home-page/home-page.component';
import { MatCardModule } from '@angular/material/card';
import { By } from '@angular/platform-browser';
import { DarkModeService } from 'src/app/services/dark-mode.service';
import { of } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { ViewCounterService } from 'src/app/services/view-counter.service';

const darkModeServiceMock = { darkMode$: of(false) };
const viewCounterServiceMock = {
  getViewCount: () => of({ count: 10 }),
  incrementViewCount: () => Promise.resolve()
};

describe('HomePageComponent', () => {
  let component: HomePageComponent;
  let fixture: ComponentFixture<HomePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent, MatCardModule, NoopAnimationsModule],
      providers: [
        { provide: DarkModeService, useValue: darkModeServiceMock },
        { provide: ActivatedRoute, useValue: { params: of({}) } },
        { provide: ViewCounterService, useValue: viewCounterServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the homepage title in h1', () => {
    const h1 = fixture.debugElement.query(By.css('mat-card-title h1'));
    expect(h1).toBeTruthy();
    expect((h1.nativeElement as HTMLElement).textContent?.trim()).toBe(component.homepageTitle);
  });

  it('should render the subtitle in h2', () => {
    const h2 = fixture.debugElement.query(By.css('.subtitle'));
    expect(h2).toBeTruthy();
    expect((h2.nativeElement as HTMLElement).textContent?.trim()).toBe(component.toolbarTip);
  });

  it('should render the profile image with correct alt text', () => {
    const image = fixture.debugElement.query(By.css('.profile-pic'));
    expect(image).toBeTruthy();
    expect((image.nativeElement as HTMLImageElement).alt).toContain('Photo of Michael Corbishley');
  });

  it('should render the first paragraph with correct content', () => {
    const paragraphs = fixture.debugElement.queryAll(By.css('.bio-text p'));
    expect(paragraphs.length).toBeGreaterThan(0);
    expect((paragraphs[0].nativeElement as HTMLElement).textContent).toContain(component.para1.slice(0, 20));
  });

  it('should render a mat-card', () => {
    expect(fixture.debugElement.query(By.css('mat-card'))).toBeTruthy();
  });

  it('should render the tech stack section', () => {
    expect(fixture.debugElement.query(By.css('.tech-stack'))).toBeTruthy();
  });

  it('should render fifteen categorized tech stack pills across three groups with Java and without PyTorch', () => {
    const groups = fixture.debugElement.queryAll(By.css('.tech-row'));
    const pills = fixture.debugElement.queryAll(By.css('.tech-pill'));
    const techText = fixture.debugElement.query(By.css('.tech-stack')).nativeElement.textContent;
    expect(groups.length).toBe(3);
    expect(pills.length).toBe(15);
    expect(groups[0].nativeElement.textContent).toContain('Java');
    expect(techText).not.toContain('PyTorch');
  });

  it('should render the CTA links section with primary and secondary actions', () => {
    const cta = fixture.debugElement.query(By.css('.cta-links'));
    expect(cta).toBeTruthy();
    expect(cta.nativeElement.textContent).toContain('View My Work');
    expect(cta.nativeElement.textContent).toContain('Get in Touch');
    expect(cta.nativeElement.textContent).toContain('Read Resume');
  });

  it('should not apply dark-mode-card class by default', () => {
    const card = fixture.debugElement.query(By.css('mat-card'));
    expect((card.nativeElement as HTMLElement).classList.contains('dark-mode-card')).toBeFalse();
  });

  it('should apply dark-mode-card class when isDarkMode is true', () => {
    component.isDarkMode = true;
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.css('mat-card'));
    expect((card.nativeElement as HTMLElement).classList.contains('dark-mode-card')).toBeTrue();
  });
});

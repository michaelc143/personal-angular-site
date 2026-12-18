import { MatChipsModule } from "@angular/material/chips";
import { ExperiencePageComponent } from "src/app/experience-page/experience-page.component";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDividerModule } from "@angular/material/divider";
import { MatCardModule } from "@angular/material/card";
import { MatExpansionModule } from "@angular/material/expansion";
import { NoopAnimationsModule } from "@angular/platform-browser/animations";
import { By } from "@angular/platform-browser";
import { DarkModeService } from 'src/app/services/dark-mode.service';
import { of } from 'rxjs';

const darkModeServiceMock = { darkMode$: of(false) };

describe('ExperiencePageComponent', () => {
  let component: ExperiencePageComponent;
  let fixture: ComponentFixture<ExperiencePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ExperiencePageComponent,
        MatChipsModule,
        MatDividerModule,
        MatCardModule,
        MatExpansionModule,
        NoopAnimationsModule
      ],
      providers: [{ provide: DarkModeService, useValue: darkModeServiceMock }]
    }).compileComponents();
    fixture = TestBed.createComponent(ExperiencePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // --- Section headings ---
  // Section titles are h2 elements under a single sr-only page h1.

  it('should render a single page h1', () => {
    const headings = fixture.debugElement.queryAll(By.css('h1'));
    expect(headings.length).toBe(1);
  });

  it('should render Experience, Education, and Skills section headings', () => {
    const headings = fixture.debugElement.queryAll(By.css('h2.section-heading'));
    const texts = headings.map(h => (h.nativeElement as HTMLElement).textContent?.trim());
    expect(texts).toEqual(['Experience', 'Education', 'Skills']);
  });

  // --- Jobs ---

  it('should render the correct number of job cards', () => {
    const timelines = fixture.debugElement.queryAll(By.css('.timeline'));
    const jobTimeline = timelines[0]; // First timeline is jobs
    const jobCards = jobTimeline.queryAll(By.css('.job-card'));
    expect(jobCards.length).toBe(component.jobs.length);
  });

  it('should render each job role and company', () => {
    component.jobs.forEach(job => {
      const roles = fixture.debugElement.queryAll(By.css('.job-role'));
      const companies = fixture.debugElement.queryAll(By.css('.job-company'));
      const roleTexts = roles.map(r => (r.nativeElement as HTMLElement).textContent?.trim());
      const companyTexts = companies.map(c => (c.nativeElement as HTMLElement).textContent?.trim());
      expect(roleTexts).toContain(job.role);
      expect(companyTexts).toContain(job.company);
    });
  });

  it('should render each job date range', () => {
    component.jobs.forEach(job => {
      const dates = fixture.debugElement.queryAll(By.css('.job-date'));
      const dateTexts = dates.map(d => (d.nativeElement as HTMLElement).textContent?.trim());
      expect(dateTexts).toContain(job.dateRange);
    });
  });

  it('should render bullet points for every job', () => {
    const timelines = fixture.debugElement.queryAll(By.css('.timeline'));
    const jobTimeline = timelines[0]; // First timeline is jobs
    const jobCards = jobTimeline.queryAll(By.css('.job-card'));
    jobCards.forEach(card => {
      const bullets = card.queryAll(By.css('li'));
      expect(bullets.length).toBeGreaterThan(0);
    });
  });

  it('should have the current Esker role as the first job', () => {
    expect(component.jobs[0].role).toBe('Development Consultant');
    expect(component.jobs[0].company).toBe('Esker');
  });

  it('should have the internship as the last job', () => {
    const last = component.jobs[component.jobs.length - 1];
    expect(last.company).toBe('Entegral Holdings');
  });

  // --- Education ---

  it('should render the correct number of education cards', () => {
    const educationCards = fixture.debugElement.queryAll(By.css('.timeline')).slice(1);
    const cards = educationCards.length > 0 ? educationCards[0].queryAll(By.css('.job-card')) : [];
    expect(cards.length).toBe(component.education.length);
  });

  it('should render education degree and school', () => {
    component.education.forEach(edu => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain(edu.degree);
      expect(text).toContain(edu.school);
      expect(text).toContain(edu.major);
    });
  });

  it('should render education concentration when present', () => {
    component.education.forEach(edu => {
      if (edu.concentration) {
        const text = fixture.nativeElement.textContent;
        expect(text).toContain(edu.concentration);
      }
    });
  });

  it('should have UW-Madison as education', () => {
    const uwMadison = component.education.find(edu => edu.school === 'University of Wisconsin - Madison');
    expect(uwMadison).toBeTruthy();
    expect(uwMadison!.degree).toBe('B.S.');
    expect(uwMadison!.major).toBe('Computer Science');
    expect(uwMadison!.concentration).toBe('Software Engineering and Architecture');
    expect(uwMadison!.dateRange).toBe('2020 - 2024');
  });

  // --- Skills ---

  it('should render the correct number of skill group sections', () => {
    expect(fixture.debugElement.queryAll(By.css('.skill-section')).length).toBe(component.skillGroups.length);
  });

  it('should render a chip for every skill item', () => {
    const totalItems = component.skillGroups.reduce((sum, g) => sum + g.items.length, 0);
    expect(fixture.debugElement.queryAll(By.css('mat-chip')).length).toBe(totalItems);
  });

  it('should render the correct number of chips-list containers', () => {
    expect(fixture.debugElement.queryAll(By.css('.chips-list')).length).toBe(component.skillGroups.length);
  });

  it('should have a Languages skill group', () => {
    const group = component.skillGroups.find(g => g.title === 'Languages');
    expect(group).toBeTruthy();
    expect(group!.items.length).toBeGreaterThan(0);
  });

  it('should have a Databases skill group with MySQL', () => {
    const group = component.skillGroups.find(g => g.title === 'Databases');
    expect(group).toBeTruthy();
    const labels = group!.items.map(i => i.label);
    expect(labels).toContain('MySQL');
  });

  it('should not have React Native in the Languages group', () => {
    const group = component.skillGroups.find(g => g.title === 'Languages');
    const labels = group!.items.map(i => i.label);
    expect(labels).not.toContain('React Native');
  });

  it('should render a mat-divider between sections', () => {
    expect(fixture.debugElement.query(By.css('mat-divider'))).toBeTruthy();
  });

  // --- Dark mode ---

  it('should not apply dark-mode class by default', () => {
    const div = fixture.debugElement.query(By.css('.experience-page-div'));
    expect((div.nativeElement as HTMLElement).classList.contains('dark-mode')).toBeFalse();
  });

  it('should apply dark-mode class when isDarkMode is true', () => {
    component.isDarkMode = true;
    fixture.detectChanges();
    const div = fixture.debugElement.query(By.css('.experience-page-div'));
    expect((div.nativeElement as HTMLElement).classList.contains('dark-mode')).toBeTrue();
  });

  // --- Color contrast regression tests (guards against white-on-light MDC theme leak) ---

  function parseRgb(color: string): [number, number, number] {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) {
      throw new Error(`Unable to parse RGB color: ${color}`);
    }
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  function relativeLuminance([r, g, b]: [number, number, number]): number {
    const toLinear = (channel: number) => {
      const normalized = channel / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : Math.pow((normalized + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  }

  function contrastRatio(fg: string, bg: string): number {
    const l1 = relativeLuminance(parseRgb(fg));
    const l2 = relativeLuminance(parseRgb(bg));
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  it('should render skill chip labels with WCAG AA contrast (>= 4.5:1) in light mode', () => {
    document.body.classList.remove('dark-mode');
    document.body.classList.add('light-mode');
    component.isDarkMode = false;
    fixture.detectChanges();

    const chips = fixture.debugElement.queryAll(By.css('mat-chip'));
    expect(chips.length).toBeGreaterThan(0);

    chips.forEach(chipDe => {
      const chipEl = chipDe.nativeElement as HTMLElement;
      const labelEl = chipEl.querySelector('.mdc-evolution-chip__text-label') as HTMLElement;
      expect(labelEl).toBeTruthy();
      expect(labelEl.textContent?.trim().length).toBeGreaterThan(0);

      const fg = getComputedStyle(labelEl).color;
      const bg = getComputedStyle(chipEl).backgroundColor;
      const ratio = contrastRatio(fg, bg);
      expect(ratio)
        .withContext(`Chip "${labelEl.textContent?.trim()}" contrast too low in light mode: fg=${fg}, bg=${bg}`)
        .toBeGreaterThanOrEqual(4.5);
    });
  });

  it('should render skill chip labels with WCAG AA contrast (>= 4.5:1) in dark mode', () => {
    document.body.classList.remove('light-mode');
    document.body.classList.add('dark-mode');
    component.isDarkMode = true;
    fixture.detectChanges();

    const chips = fixture.debugElement.queryAll(By.css('mat-chip'));
    expect(chips.length).toBeGreaterThan(0);

    chips.forEach(chipDe => {
      const chipEl = chipDe.nativeElement as HTMLElement;
      const labelEl = chipEl.querySelector('.mdc-evolution-chip__text-label') as HTMLElement;
      expect(labelEl).toBeTruthy();

      const fg = getComputedStyle(labelEl).color;
      const bg = getComputedStyle(chipEl).backgroundColor;
      const ratio = contrastRatio(fg, bg);
      expect(ratio)
        .withContext(`Chip "${labelEl.textContent?.trim()}" contrast too low in dark mode: fg=${fg}, bg=${bg}`)
        .toBeGreaterThanOrEqual(4.5);
    });

    // Clean up body classes so subsequent specs see a neutral state
    document.body.classList.remove('dark-mode');
  });
});

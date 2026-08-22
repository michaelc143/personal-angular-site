import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';
import { ProjectsPageComponent } from 'src/app/projects-page/projects-page.component';
import { By } from '@angular/platform-browser';
import { MatExpansionModule } from '@angular/material/expansion';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatTooltipModule } from '@angular/material/tooltip';

describe('ProjectsPageComponent', () => {
  let component: ProjectsPageComponent;
  let fixture: ComponentFixture<ProjectsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsPageComponent, MatCardModule, MatExpansionModule, NoopAnimationsModule, MatTooltipModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // --- Page structure ---

  it('should render the page title', () => {
    expect(fixture.nativeElement.querySelector('.projects-title')).toBeTruthy();
  });

  it('should render five project cards', () => {
    expect(fixture.debugElement.queryAll(By.css('mat-card')).length).toEqual(5);
  });

  // --- Project titles (data integrity) ---

  it('should have correct WebApp Template title', () => {
    expect(component.appTemplateTitle).toBe('Enterprise-Scale Architecture Kit');
  });

  it('should have correct Euchre title', () => {
    expect(component.euchreTitle).toBe('Realtime Multiplayer Euchre Engine');
  });

  it('should have correct BasketballReference title', () => {
    expect(component.bballTitle).toBe('Automated Data Extraction Pipeline');
  });

  it('should have correct Employee Payroll title', () => {
    expect(component.employeeTitle).toBe('Full-Stack ERP Human Capital API');
  });

  it('should have correct Machine Learning title', () => {
    expect(component.machineLearningTitle).toBe('AI Road Condition Classifier');
  });

  // --- Project link sections (DOM presence) ---
  // All projects share the single .project-links class for their links row.

  it('should render a link section for every project', () => {
    const sections = fixture.nativeElement.querySelectorAll('.project-links');
    expect(sections.length).toBe(component.projects.length);
  });

  it('should render a link section on each project card', () => {
    const cards = fixture.nativeElement.querySelectorAll('.project-card');
    cards.forEach((card: HTMLElement) => {
      expect(card.querySelector('.project-links')).toBeTruthy();
    });
  });

  // --- Links open in new tab ---

  it('should have all project link section anchors open in a new tab', () => {
    const linkSections = fixture.nativeElement.querySelectorAll('.project-links');
    expect(linkSections.length).toBeGreaterThan(0);
    linkSections.forEach((section: HTMLElement) => {
      const anchors: NodeListOf<HTMLAnchorElement> = section.querySelectorAll('a[href^="https"]');
      anchors.forEach((link) => {
        expect(link.target).toBe('_blank');
      });
    });
  });
});

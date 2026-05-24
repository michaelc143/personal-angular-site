import { AppDarkModeToggleComponent } from "src/app/app-dark-mode-toggle/app-dark-mode-toggle.component";
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BehaviorSubject, Observable } from 'rxjs';
import { DarkModeService } from 'src/app/services/dark-mode.service';
import { NoopAnimationsModule } from "@angular/platform-browser/animations";

class MockDarkModeService {
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  darkMode$: Observable<boolean> = this.darkModeSubject.asObservable();
  toggle = jasmine.createSpy('toggle').and.callFake(() => {
    this.darkModeSubject.next(!this.darkModeSubject.value);
  });
  enable = jasmine.createSpy('enable');
  disable = jasmine.createSpy('disable');
}

describe('DarkModeComponent', () => {
  let component: AppDarkModeToggleComponent;
  let fixture: ComponentFixture<AppDarkModeToggleComponent>;
  let mockService: MockDarkModeService;

  beforeEach(async () => {
    localStorage.clear();
    mockService = new MockDarkModeService();

    await TestBed.configureTestingModule({
      imports: [
        AppDarkModeToggleComponent, 
        MatIconModule, 
        MatButtonModule, 
        MatTooltipModule, 
        NoopAnimationsModule
      ],
      providers: [{ provide: DarkModeService, useValue: mockService }]
    }).compileComponents();
  });

  it('should initialize dark mode from localStorage', () => {
    localStorage.setItem('darkMode', 'true');
    fixture = TestBed.createComponent(AppDarkModeToggleComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
    expect(mockService.enable).toHaveBeenCalled();
  });

  it('should save dark mode to localStorage on toggle', () => {
    fixture = TestBed.createComponent(AppDarkModeToggleComponent);
    component = fixture.componentInstance;
    component.onToggle();
    expect(localStorage.getItem('darkMode')).toBe('true');
  });
});

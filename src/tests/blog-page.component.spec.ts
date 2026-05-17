import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BlogPageComponent } from '../app/blog-page/blog-page.component';
import { ViewCounterService } from '../app/services/view-counter.service';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

describe('BlogPageComponent', () => {
  let component: BlogPageComponent;
  let fixture: ComponentFixture<BlogPageComponent>;
  let mockViewService: jasmine.SpyObj<ViewCounterService>;

  beforeEach(async () => {
    mockViewService = jasmine.createSpyObj('ViewCounterService', ['getViewCount', 'incrementViewCount']);

    await TestBed.configureTestingModule({
      imports: [BlogPageComponent],
      providers: [
        { provide: ViewCounterService, useValue: mockViewService },
        { provide: ActivatedRoute, useValue: { snapshot: {} } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BlogPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

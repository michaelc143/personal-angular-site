import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BlogPostComponent } from '../app/blog-post/blog-post.component';
import { ActivatedRoute } from '@angular/router';
import { ViewCounterService } from '../app/services/view-counter.service';
import { of } from 'rxjs';

describe('BlogPostComponent', () => {
  let component: BlogPostComponent;
  let fixture: ComponentFixture<BlogPostComponent>;
  let mockViewService: jasmine.SpyObj<ViewCounterService>;

  beforeEach(async () => {
    mockViewService = jasmine.createSpyObj('ViewCounterService', ['getViewCount', 'incrementViewCount']);
    mockViewService.getViewCount.and.returnValue(of({ count: 5 }));

    await TestBed.configureTestingModule({
      imports: [BlogPostComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'test-id' } } } },
        { provide: ViewCounterService, useValue: mockViewService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BlogPostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display post title', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Post not found');
  });

  it('should display coming soon text', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Content coming soon.');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BlogPostComponent } from '../app/blog-post/blog-post.component';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ViewCounterService } from '../app/services/view-counter.service';
import { of } from 'rxjs';
import { BLOG_POSTS } from '../app/types/blog.model';

describe('BlogPostComponent', () => {
  let component: BlogPostComponent;
  let fixture: ComponentFixture<BlogPostComponent>;
  let mockViewService: jasmine.SpyObj<ViewCounterService>;
  let router: Router;
  let navigateByUrlSpy: jasmine.Spy;
  const knownPost = BLOG_POSTS[0];

  async function setupWithParam(id: string): Promise<void> {
    mockViewService = jasmine.createSpyObj('ViewCounterService', ['getViewCount', 'incrementViewCount']);
    mockViewService.getViewCount.and.returnValue(of({ count: 5 }));

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BlogPostComponent, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } },
        { provide: ViewCounterService, useValue: mockViewService }
      ]
    }).compileComponents();

    // Spy on the real Router so routerLink keeps working while we can
    // assert programmatic redirects to the not-found page.
    router = TestBed.inject(Router);
    navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.resolveTo();

    fixture = TestBed.createComponent(BlogPostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('with a known post id', () => {
    beforeEach(async () => setupWithParam(knownPost.id));

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display the post title', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('h1')?.textContent).toContain(knownPost.title);
    });

    it('should increment the view counter for the post', () => {
      expect(mockViewService.incrementViewCount).toHaveBeenCalledWith(`blog-views/${knownPost.id}`);
    });
  });

  describe('with an unknown post id', () => {
    beforeEach(async () => setupWithParam('garbage-id'));

    it('should not hit the view counter at all', () => {
      expect(mockViewService.getViewCount).not.toHaveBeenCalled();
      expect(mockViewService.incrementViewCount).not.toHaveBeenCalled();
    });

    it('should redirect to the not-found page', () => {
      expect(navigateByUrlSpy).toHaveBeenCalledWith('/404');
    });
  });
});

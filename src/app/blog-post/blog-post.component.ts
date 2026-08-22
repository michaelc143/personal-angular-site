import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ViewCounterService } from '../services/view-counter.service';
import { AsyncPipe, NgIf } from '@angular/common';
import { BLOG_POSTS } from '../types/blog.model';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink],
  templateUrl: './blog-post.component.html',
  styleUrls: ['./blog-post.component.scss']
})
export class BlogPostComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private viewService = inject(ViewCounterService);

  /** Resolved post metadata; null when the route id does not match a known post. */
  readonly post = BLOG_POSTS.find(p => p.id === this.route.snapshot.paramMap.get('id')) ?? null;
  readonly postId = this.post?.id ?? '';
  viewCount$ = this.post
    ? this.viewService.getViewCount(`blog-views/${this.postId}`)
    : undefined;

  ngOnInit() {
    // Unknown ids must not hit Firestore; send visitors to the 404 page instead.
    if (!this.post) {
      void this.router.navigateByUrl('/404');
      return;
    }
    this.viewService.incrementViewCount(`blog-views/${this.postId}`);
  }

  getPostTitle(): string {
    return this.post?.title ?? 'Post not found';
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ViewCounterService } from '../services/view-counter.service';
import { AsyncPipe, NgIf } from '@angular/common';
import { BLOG_POSTS } from '../blog-page/blog-data';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink],
  templateUrl: './blog-post.component.html',
  styleUrls: ['./blog-post.component.scss']
})
export class BlogPostComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private viewService = inject(ViewCounterService);
  postId = this.route.snapshot.paramMap.get('id')!;
  viewCount$ = this.viewService.getViewCount(`blog-views/${this.postId}`);

  ngOnInit() {
    this.viewService.incrementViewCount(`blog-views/${this.postId}`);
  }

  getPostTitle(): string {
    return BLOG_POSTS.find(p => p.id === this.postId)?.title || 'Post not found';
  }
}

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BLOG_POSTS } from '../types/blog.model';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-blog-page',
  standalone: true,
  imports: [RouterLink, NgFor],
  templateUrl: './blog-page.component.html',
  styleUrls: ['./blog-page.component.scss']
})
export class BlogPageComponent {
  posts = BLOG_POSTS;
}

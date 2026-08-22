import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Michael Corbishley | Software Engineer',
    loadComponent: () => import('./home-page/home-page.component').then(m => m.HomePageComponent)
  },
  {
    path: 'experience',
    title: 'Experience & Skills | Michael Corbishley',
    loadComponent: () => import('./experience-page/experience-page.component').then(m => m.ExperiencePageComponent)
  },
  {
    path: 'projects',
    title: 'Projects | Michael Corbishley',
    loadComponent: () => import('./projects-page/projects-page.component').then(m => m.ProjectsPageComponent)
  },
  {
    path: 'blog',
    title: 'Blog | Michael Corbishley',
    loadComponent: () => import('./blog-page/blog-page.component').then(m => m.BlogPageComponent)
  },
  {
    path: 'blog/:id',
    title: 'Blog | Michael Corbishley',
    loadComponent: () => import('./blog-post/blog-post.component').then(m => m.BlogPostComponent)
  },
  {
    path: '**',
    title: 'Page Not Found | Michael Corbishley',
    loadComponent: () => import('./not-found/not-found.component').then(m => m.NotFoundComponent)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }

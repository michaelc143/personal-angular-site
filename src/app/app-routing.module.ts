import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./home-page/home-page.component').then(m => m.HomePageComponent) 
  },
  { 
    path: 'experience', 
    loadComponent: () => import('./experience-page/experience-page.component').then(m => m.ExperiencePageComponent) 
  },
  { 
    path: 'projects', 
    loadComponent: () => import('./projects-page/projects-page.component').then(m => m.ProjectsPageComponent) 
  },
  { 
    path: 'blog', 
    loadComponent: () => import('./blog-page/blog-page.component').then(m => m.BlogPageComponent) 
  },
  { 
    path: 'blog/:id', 
    loadComponent: () => import('./blog-post/blog-post.component').then(m => m.BlogPostComponent) 
  },
  { 
    path: '**', 
    loadComponent: () => import('./not-found/not-found.component').then(m => m.NotFoundComponent) 
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { DarkModeService } from '../services/dark-mode.service';
import { ViewCounterService } from '../services/view-counter.service';
import { Observable } from 'rxjs';
import { staggerAnimation } from '../animations';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
  animations: [staggerAnimation]
})
export class HomePageComponent implements OnInit {

  isDarkMode: boolean = false;
  viewCount$!: Observable<any>;

  homepageTitle: string = 'Michael Corbishley';
  toolbarTip: string = 'Software Engineer | Consultant | AI Integrator';
  para1: string = "I am a Software Development Consultant at Esker, specializing in bridging the gap between complex full-stack engineering and enterprise business strategy. I architect scalable solutions that optimize global O2C pipelines, integrating AI-driven automation into ERP ecosystems like SAP and Oracle.";
  para2: string = "With a systems-focused foundation from UW–Madison, I build high-integrity applications that transform manual business processes into automated, data-driven successes. I thrive at the intersection of technical execution and high-level consultative delivery.";

  techStacks: { alt: string; src: string }[] = [
    { alt: 'Angular', src: 'assets/logos/tech-icons/angular-icon.svg' },
    { alt: 'React', src: 'assets/logos/tech-icons/react-icon.svg' },
    { alt: 'JavaScript', src: 'assets/logos/tech-icons/javascript-icon.svg' },
    { alt: 'TypeScript', src: 'assets/logos/tech-icons/typescript-icon.svg' },
    { alt: 'HTML', src: 'assets/logos/tech-icons/html5-icon.svg' },
    { alt: 'CSS', src: 'assets/logos/tech-icons/css3-icon.svg' },
    { alt: 'C', src: 'assets/logos/tech-icons/c-icon.svg' },
    { alt: 'Python', src: 'assets/logos/tech-icons/python-icon.svg' },
    { alt: 'Java', src: 'assets/logos/tech-icons/java-icon.svg' },
    { alt: 'Spring', src: 'assets/logos/tech-icons/spring-icon.svg' },
    { alt: 'MySQL', src: 'assets/logos/tech-icons/mysql-icon.svg' },
    { alt: 'PostgreSQL', src: 'assets/logos/tech-icons/postgresql-icon.svg' },
    { alt: 'Node.js', src: 'assets/logos/tech-icons/nodejs-icon.svg' },
    { alt: 'Git', src: 'assets/logos/tech-icons/git-icon.svg' },
    { alt: 'Docker', src: 'assets/logos/tech-icons/docker-icon.svg' },
    { alt: 'GCP', src: 'assets/logos/tech-icons/gcp-icon.svg' },
    { alt: 'Firebase', src: 'assets/logos/tech-icons/firebase-icon.svg' }
  ];

  constructor(
    private darkModeService: DarkModeService,
    private viewCounterService: ViewCounterService
  ) {}

  async ngOnInit() {
    this.darkModeService.darkMode$.subscribe((darkMode: boolean) => {
      this.isDarkMode = darkMode;
    });

    if (!sessionStorage.getItem('view_incremented')) {
      await this.viewCounterService.incrementViewCount();
      sessionStorage.setItem('view_incremented', 'true');
    }

    // Now subscribe to the count AFTER the increment has potentially finished
    this.viewCount$ = this.viewCounterService.getViewCount();
  }}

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
    { alt: 'Angular', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-plain.svg' },
    { alt: 'React', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
    { alt: 'JavaScript', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-plain.svg' },
    { alt: 'TypeScript', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-plain.svg' },
    { alt: 'HTML', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-plain.svg' },
    { alt: 'CSS', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-plain.svg' },
    { alt: 'C', src: 'https://raw.githubusercontent.com/devicons/devicon/6910f0503efdd315c8f9b858234310c06e04d9c0/icons/c/c-original.svg' },
    { alt: 'Python', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-plain.svg' },
    { alt: 'Java', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg' },
    { alt: 'Spring', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg' },
    { alt: 'MySQL', src: 'https://raw.githubusercontent.com/devicons/devicon/6910f0503efdd315c8f9b858234310c06e04d9c0/icons/mysql/mysql-original.svg' },
    { alt: 'PostgreSQL', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
    { alt: 'Node.js', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
    { alt: 'Git', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg' },
    { alt: 'Docker', src: 'https://raw.githubusercontent.com/devicons/devicon/6910f0503efdd315c8f9b858234310c06e04d9c0/icons/docker/docker-plain.svg' },
    { alt: 'GCP', src: 'https://raw.githubusercontent.com/devicons/devicon/6910f0503efdd315c8f9b858234310c06e04d9c0/icons/googlecloud/googlecloud-original.svg' },
    { alt: 'Firebase', src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg' }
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

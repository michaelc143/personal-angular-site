import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DarkModeService } from '../services/dark-mode.service';
import { ViewCounterService } from '../services/view-counter.service';
import { Observable } from 'rxjs';
import { staggerAnimation } from '../animations';

export interface TechItem {
  label: string;
  src?: string;
  icon?: string;
  iconColor?: string;
}

export interface TechGroup {
  label: string;
  items: TechItem[];
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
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

  techGroups: TechGroup[] = [
    {
      label: 'Languages',
      items: [
        { label: 'JavaScript', src: 'assets/logos/tech-icons/javascript-icon.svg' },
        { label: 'TypeScript', src: 'assets/logos/tech-icons/typescript-icon.svg' },
        { label: 'Java', src: 'assets/logos/tech-icons/java-icon.svg' },
        { label: 'Python', src: 'assets/logos/tech-icons/python-icon.svg' },
        { label: 'C', src: 'assets/logos/tech-icons/c-icon.svg' },
        { label: 'Bash', src: 'assets/logos/bash-logo.png' }
      ]
    },
    {
      label: 'Frameworks & Tools',
      items: [
        { label: 'Angular', src: 'assets/logos/tech-icons/angular-icon.svg' },
        { label: 'React', src: 'assets/logos/tech-icons/react-icon.svg' },
        { label: 'Node.js', src: 'assets/logos/tech-icons/nodejs-icon.svg' },
        { label: 'Git', src: 'assets/logos/tech-icons/git-icon.svg' },
        { label: 'Docker', src: 'assets/logos/tech-icons/docker-icon.svg' }
      ]
    },
    {
      label: 'Enterprise & AI',
      items: [
        { label: 'SAP', src: 'assets/logos/sapLogo.png' },
        { label: 'AI Agents', icon: 'smart_toy', iconColor: '#c084fc' },
        { label: 'OpenAI', icon: 'hub', iconColor: '#10a37f' },
        { label: 'Skills', icon: 'lightbulb', iconColor: '#facc15' }
      ]
    }
  ];

  get totalTechCount(): number {
    return this.techGroups.reduce((sum, group) => sum + group.items.length, 0);
  }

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
  }
}

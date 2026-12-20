import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DarkModeService } from '../services/dark-mode.service';
import { ViewCounterService } from '../services/view-counter.service';
import { Observable } from 'rxjs';
import { staggerAnimation } from '../animations';
import { ProfileCardToggleComponent } from './profile-card-toggle/profile-card-toggle.component';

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
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, ProfileCardToggleComponent],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss', './profile-card-motion.component.scss'],
  animations: [staggerAnimation]
})
export class HomePageComponent implements OnInit {

  @ViewChild('cardFrame', { read: ElementRef }) private cardFrame!: ElementRef<HTMLElement>;
  @ViewChild('toggleAnchor', { read: ElementRef }) private toggleAnchor!: ElementRef<HTMLElement>;

  profileMinimized = false;
  minimizeX = 0;
  minimizeY = 0;
  minimizeScaleX = 0.1;
  minimizeScaleY = 0.1;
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

  toggleProfile(): void {
    const frame = this.cardFrame.nativeElement;
    if (this.profileMinimized) {
      const bounds = frame.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
        frame.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }

    // The frame remains untransformed so its bounds stay accurate while the card is minimized.
    const card = frame.getBoundingClientRect();
    const target = this.toggleAnchor.nativeElement.getBoundingClientRect();
    this.minimizeX = target.left + target.width / 2 - (card.left + card.width / 2);
    this.minimizeY = target.top + target.height / 2 - (card.top + card.height / 2);
    this.minimizeScaleX = Math.min(1, target.width / Math.max(1, card.width));
    this.minimizeScaleY = Math.min(1, target.height / Math.max(1, card.height));
    this.profileMinimized = !this.profileMinimized;
  }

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

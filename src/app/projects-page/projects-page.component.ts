import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { DarkModeService } from '../services/dark-mode.service';
import { Project } from '../types/project.model';

@Component({
  selector: 'app-projects-page',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatChipsModule, MatButtonModule],
  templateUrl: './projects-page.component.html',
  styleUrls: ['./projects-page.component.scss']
})
export class ProjectsPageComponent implements OnInit {

  isDarkMode = false;

  constructor(private darkModeService: DarkModeService) {}

  ngOnInit() {
    this.darkModeService.darkMode$.subscribe((darkMode: boolean) => {
      this.isDarkMode = darkMode;
    });
  }

  // Keep individual title properties for existing tests
  euchreTitle = 'Realtime Multiplayer Euchre Engine';
  bballTitle = 'Automated Data Extraction Pipeline';
  machineLearningTitle = 'AI Road Condition Classifier';

  // All projects share one links-row class; kept as a method so the
  // template binding and any tests referencing it stay stable.
  getLinkClass(_title: string): string {
    return 'project-links';
  }

  projects: Project[] = [
    {
      title: 'Realtime Multiplayer Euchre Engine',
      description: 'Realtime multiplayer card game engine featuring authoritative game-state management, server-side move validation, and WebSocket-based gameplay synchronization using Java Spring Boot.',
      image: 'assets/images/projects/euchre.png',
      imageWidth: 1200,
      imageHeight: 686,
      tags: ['Java', 'Spring Boot', 'WebSockets'],
      links: [
        { label: 'View on GitHub', url: 'https://github.com/michaelc143/Card-engine' }
      ]
    },
    {
      title: 'Automated Data Extraction Pipeline',
      description: 'A specialized Python package published to PyPI for high-throughput NBA data scraping. Optimized for reliability and ease of integration into larger data science workflows.',
      image: 'assets/images/projects/bballPackage.png',
      imageWidth: 1200,
      imageHeight: 598,
      tags: ['Python', 'ETL', 'PyPI'],
      links: [
        { label: 'View on GitHub', url: 'https://github.com/michaelc143/BballRefWebScraper' },
        { label: 'View on PyPI', url: 'https://pypi.org/project/bballRefWebScraper/' }
      ]
    },
    {
      title: 'AI Road Condition Classifier',
      description: 'A machine learning model trained for binary image classification of road surfaces. Demonstrates experience in data curation, model training, and integrating AI into functional pipelines.',
      image: 'assets/images/projects/roadMachineLearning.png',
      imageWidth: 1200,
      imageHeight: 763,
      tags: ['Python', 'Scikit-Learn', 'ML'],
      links: [
        { label: 'View on GitHub', url: 'https://github.com/michaelc143/roads-machine-learning' }
      ]
    }
  ];
}

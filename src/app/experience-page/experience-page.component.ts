import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatChipsModule } from '@angular/material/chips';
import { DarkModeService } from '../services/dark-mode.service';
import { Job, Education, SkillGroup } from '../types/experience.model';

@Component({
  selector: 'app-experience-page',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatExpansionModule, MatChipsModule],
  templateUrl: './experience-page.component.html',
  styleUrls: ['./experience-page.component.scss']
})
export class ExperiencePageComponent implements OnInit {

  isDarkMode: boolean = false;

  constructor(private darkModeService: DarkModeService) {}

  ngOnInit() {
    this.darkModeService.darkMode$.subscribe((darkMode: boolean) => {
      this.isDarkMode = darkMode;
    });
  }

  education: Education[] = [
    {
      degree: 'B.S.',
      school: 'University of Wisconsin - Madison',
      dateRange: '2020 - 2024',
      major: 'Computer Science',
      concentration: 'Software Engineering and Architecture'
    }
  ];

  jobs: Job[] = [
    {
      role: 'Development Consultant',
      company: 'Esker',
      dateRange: 'Oct. 2025 – Present',
      topics: [
        'Engineered a closed-loop prompt-learning and evaluation system that ingests user corrections to continuously improve extraction accuracy and enable touchless document processing.',
        'Architected internal AI agents, reusable skills, prompt pipelines, and automated evaluation harnesses to accelerate software delivery, cutting development time by at least 50% and improving output consistency.',
        'Built an automated data-transformation pipeline converting credit memos and Excel rebate files into standardized EDI 849 messages for SAP S/4HANA, streamlining B2B integrations for enterprise clients.',
        'Led end-to-end technical architecture, custom development, and production rollout of Order Management and Custom Inquiries solutions integrated with SAP ECC and SAP S/4HANA.'
      ]
    },
    {
      role: 'Associate Development Consultant',
      company: 'Esker',
      dateRange: 'Aug. 2024 – Oct. 2025',
      topics: [
        'Architected and built an SAP nomination-order processing solution from scratch, using AI-powered free-text extraction to automate more than 80% of nomination processing and improve data accuracy.',
        'Designed and implemented a pricing-validation system within the Order Management platform to automate customer order price checks for manufacturing ERP clients.',
        'Delivered software development and consulting solutions across Customer Service, Accounts Payable, Claims and Deductions, and custom B2B document-processing workflows.'
      ]
    },
    {
      role: 'Full Stack Software Engineer Intern',
      company: 'Entegral Holdings',
      dateRange: 'Jun. 2023 – Aug. 2023',
      topics: [
        'Built and deployed full-stack features using Angular, TypeScript, and Java Spring Boot, including new UI components and RESTful API endpoints.',
        'Migrated an internal data integrity tool to Google Cloud Platform, owning CI/CD pipeline setup via GitLab, GCP service integration, workload deployment, and observability improvements.'
      ]
    }
  ];

  skillGroups: SkillGroup[] = [
    {
      title: 'Languages',
      items: [
        { label: 'Java', logo: 'assets/logos/tech-icons/java-icon.svg' },
        { label: 'Python', logo: 'assets/logos/tech-icons/python-icon.svg' },
        { label: 'TypeScript', logo: 'assets/logos/tech-icons/typescript-icon.svg' },
        { label: 'JavaScript', logo: 'assets/logos/tech-icons/javascript-icon.svg' },
        { label: 'C', logo: 'assets/logos/tech-icons/c-icon.svg' },
        { label: 'HTML & CSS', logo: 'assets/logos/tech-icons/html5-icon.svg' },
      ]
    },
    {
      title: 'Frameworks',
      items: [
        { label: 'Angular', logo: 'assets/logos/tech-icons/angular-icon.svg' },
        { label: 'React', logo: 'assets/logos/tech-icons/react-icon.svg' },
        { label: 'React Native', logo: 'assets/logos/tech-icons/react-icon.svg' },
        { label: 'Spring Boot', logo: 'assets/logos/tech-icons/spring-icon.svg' },
        { label: 'Flask', logo: 'assets/logos/flask.png' },
        { label: 'Node.js', logo: 'assets/logos/tech-icons/nodejs-icon.svg' },
      ]
    },
    {
      title: 'Databases',
      items: [
        { label: 'MySQL', logo: 'assets/logos/tech-icons/mysql-icon.svg' },
        { label: 'PostgreSQL', logo: 'assets/logos/tech-icons/postgresql-icon.svg' },
      ]
    },
    {
      title: 'Tools & Platforms',
      items: [
        { label: 'Git', logo: 'assets/logos/tech-icons/git-icon.svg' },
        { label: 'Docker', logo: 'assets/logos/tech-icons/docker-icon.svg' },
        { label: 'Google Cloud Platform', logo: 'assets/logos/tech-icons/gcp-icon.svg' },
        { label: 'GitLab CI/CD', logo: 'assets/logos/cicd-logo.png' },
        { label: 'SAP', logo: 'assets/logos/sapLogo.png' },
        { label: 'Firebase', logo: 'assets/logos/tech-icons/firebase-icon.svg' },
      ]
    }
  ];
}

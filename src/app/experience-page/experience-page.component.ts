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
        'Drove internal AI adoption by developing Esker-specific skills, agents, prompts, and evaluation workflows that automated software delivery and consulting processes, improving development speed and output accuracy.',
        'Built a closed-loop prompt-learning and evaluation system that incorporated user corrections to continuously improve extraction accuracy and enable touchless document processing.',
        'Engineered an automated pipeline that converted credit memos and Excel rebate documents into EDI 849 messages for SAP S/4HANA, streamlining B2B document exchange for enterprise customers.',
        'Led end-to-end development and delivery of Order Management and Custom Inquiries Management implementations for enterprise customers using SAP ECC and SAP S/4HANA.',
        'Led the first auto-update Source-to-Pay implementation, delivering an automated upgrade solution for Esker\'s S2P platform.'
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
        { label: 'Java', logo: '/assets/logos/java-icon.png' },
        { label: 'Python', logo: '/assets/logos/python-logo.png' },
        { label: 'TypeScript', logo: '/assets/logos/typescript-icon.png' },
        { label: 'JavaScript', logo: '/assets/logos/js-logo.svg' },
        { label: 'C', logo: '/assets/logos/c-icon.png' },
        { label: 'HTML & CSS', logo: '/assets/logos/html-css-icon.png' },
      ]
    },
    {
      title: 'Frameworks',
      items: [
        { label: 'Angular', logo: '/assets/logos/angular-logo.png' },
        { label: 'React', logo: '/assets/logos/react-icon.png' },
        { label: 'React Native', logo: '/assets/logos/react-icon.png' },
        { label: 'Spring Boot', logo: '/assets/logos/spring-logo.png' },
        { label: 'Flask', logo: '/assets/logos/flask.png' },
      ]
    },
    {
      title: 'Databases',
      items: [
        { label: 'MySQL', logo: 'https://raw.githubusercontent.com/devicons/devicon/6910f0503efdd315c8f9b858234310c06e04d9c0/icons/mysql/mysql-original.svg' },
      ]
    },
    {
      title: 'Tools & Platforms',
      items: [
        { label: 'Git', logo: '/assets/logos/git logo.png' },
        { label: 'Docker', logo: '/assets/logos/docker-logo.svg' },
        { label: 'Google Cloud Platform', logo: '/assets/logos/gcp-icon.png' },
        { label: 'GitLab CI/CD', logo: '/assets/logos/cicd-logo.png' },
        { label: 'SAP', logo: '/assets/logos/sapLogo.png', isSAP: true },
        { label: 'Firebase', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/firebase/firebase-original.svg' },
      ]
    }
  ];
}

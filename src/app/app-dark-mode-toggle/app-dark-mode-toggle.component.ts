import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DarkModeService } from '../services/dark-mode.service';
import { Observable } from 'rxjs';
import { LocalStorageService } from '../services/local-storage.service';

@Component({
  selector: 'app-app-dark-mode-toggle',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './app-dark-mode-toggle.component.html',
  styleUrls: ['./app-dark-mode-toggle.component.scss']
})
export class AppDarkModeToggleComponent implements OnInit {
  darkMode$: Observable<boolean> = this.darkModeService.darkMode$;

  constructor(
    private darkModeService: DarkModeService,
    private localStorageService: LocalStorageService
  ) {}

  ngOnInit(): void {
    const isDark = this.localStorageService.getItem<boolean>('darkMode') !== false;
    if (isDark) {
      this.darkModeService.enable();
    } else {
      this.darkModeService.disable();
    }
  }

  onToggle(): void {
    this.darkModeService.toggle();
    this.darkMode$.subscribe(isDark => {
      this.localStorageService.setItem('darkMode', isDark);
    }).unsubscribe();
  }
}

import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DarkModeService {
  private readonly darkModeSubject: BehaviorSubject<boolean>;
  readonly darkMode$: Observable<boolean>;

  constructor(@Inject(DOCUMENT) private readonly document: Document) {
    const isDarkMode = this.document.body.classList.contains('dark-mode');

    this.darkModeSubject = new BehaviorSubject<boolean>(isDarkMode);
    this.darkMode$ = this.darkModeSubject.asObservable();

    this.applyMode(isDarkMode);
  }

  enable(): void {
    this.applyMode(true);
  }

  disable(): void {
    this.applyMode(false);
  }

  toggle(): void {
    this.applyMode(!this.darkModeSubject.value);
  }

  private applyMode(isDarkMode: boolean): void {
    this.document.body.classList.toggle('dark-mode', isDarkMode);
    this.document.body.classList.toggle('light-mode', !isDarkMode);
    this.darkModeSubject.next(isDarkMode);
  }
}

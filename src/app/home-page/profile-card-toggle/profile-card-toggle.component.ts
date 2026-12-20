import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-profile-card-toggle',
  standalone: true,
  templateUrl: './profile-card-toggle.component.html',
  styleUrls: ['./profile-card-toggle.component.scss']
})
export class ProfileCardToggleComponent {
  @Input() minimized = false;
  @Output() toggle = new EventEmitter<void>();
}

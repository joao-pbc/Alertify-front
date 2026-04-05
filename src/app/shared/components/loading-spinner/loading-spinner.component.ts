import { Component } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrapper">
      <div class="spinner-ring"></div>
    </div>
  `
})
export class LoadingSpinnerComponent {}

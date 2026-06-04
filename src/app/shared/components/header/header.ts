import { Component, inject } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class HeaderComponent {
  public search = '';

  private document = inject(DOCUMENT) as Document;

  public toggleSidebar() {
    const sidebar = this.document.querySelector('.app-sidebar');
    if (sidebar) sidebar.classList.toggle('collapsed');
    this.document.body.classList.toggle('sidebar-collapsed');
    // On small screens toggle open overlay
    if (window.innerWidth <= 900) this.document.body.classList.toggle('sidebar-open');
  }
}

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast';
import { ConfirmDialogComponent } from './shared/components/confirm-dialog/confirm-dialog';
import { SidebarComponent } from './shared/components/sidebar/sidebar';
import { HeaderComponent } from './shared/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, ConfirmDialogComponent, SidebarComponent, HeaderComponent],
  templateUrl: './app.html'
})
export class AppComponent {
  title = 'pos-panes';
}

// Para compatibilidad con exports por defecto si es necesario
export { AppComponent as App };
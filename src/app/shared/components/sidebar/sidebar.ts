import { Component, signal, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

interface MenuItem {
  id: string;
  label: string;
  icon: string; // SVG path or inline
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class SidebarComponent {
  public collapsed = signal(false);
  ngOnInit(): void {
    // Ensure body has the right class for layout (sidebar on right)
    document.body.classList.add('sidebar-right');
    if (this.collapsed()) document.body.classList.add('sidebar-collapsed');
  }

  public toggle() {
    this.collapsed.update(v => {
      const newVal = !v;
      if (newVal) document.body.classList.add('sidebar-collapsed');
      else document.body.classList.remove('sidebar-collapsed');

      // On small screens, also toggle an explicit open class to control overlay
      if (window.innerWidth <= 900) {
        if (!newVal) document.body.classList.toggle('sidebar-open');
        else document.body.classList.remove('sidebar-open');
      }

      return newVal;
    });
  }

  public menu: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'M3 3h18v4H3z M3 11h8v10H3z M13 11h8v6h-8z', route: '/admin/dashboard' },
    { id: 'caja', label: 'Caja', icon: 'M3 3h18v4H3z M3 11h8v10H3z', route: '/admin/caja' },
    { id: 'clientes', label: 'Clientes', icon: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', route: '/admin/clientes' },
    { id: 'compras', label: 'Compras', icon: 'M3 3h18v4H3z M3 11h18v10H3z', route: '/admin/compras' },
    { id: 'inventario', label: 'Inventario', icon: 'M12 2l8 6v8l-8 6-8-6V8z', route: '/admin/inventario' },
    { id: 'recetas', label: 'Recetas', icon: 'M3 6h18v2H3z M3 10h18v10H3z', route: '/admin/recetas' },
    { id: 'mermas', label: 'Mermas', icon: 'M12 2l8 6v8l-8 6-8-6V8z', route: '/admin/mermas' },
    { id: 'reportes', label: 'Reportes', icon: 'M3 3h18v4H3z M3 11h18v10H3z', route: '/admin/reportes' },
    { id: 'auditoria', label: 'Auditoría', icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', route: '/admin/auditoria' }
  ];

  // Nombre y negocio activo (estático por ahora, puede inyectarse)
  public appName = 'ENTRE PANES';
  public negocio = 'Sucursal Principal';
}

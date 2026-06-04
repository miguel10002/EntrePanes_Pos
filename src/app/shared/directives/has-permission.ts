import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { PermissionService } from '../../core/services/permission';

@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);
  private permissionService = inject(PermissionService);

  // Cada vez que escribas *hasPermission="'inventario.crear'" en tu HTML, se ejecuta esto:
  @Input() set hasPermission(permiso: string) {
    // Si tiene permiso, "dibuja" el botón/div en la pantalla
    if (this.permissionService.hasPermission(permiso)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      // Si no tiene permiso, destruye el elemento del DOM (no se puede hackear por consola)
      this.viewContainer.clear();
    }
  }
}
import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../../../core/services/customer';
import { Cliente } from '../../../../models';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './clientes.html'
})
export default class ClientesComponent {
  public customerService = inject(CustomerService);

  // Variables del formulario
  isEditing = signal(false);
  clienteActual = signal<Partial<Cliente>>({});

  abrirFormularioCrear() {
    this.isEditing.set(false);
    this.clienteActual.set({ dni: '', nombre: '', telefono: '', correo: '' });
  }

  abrirFormularioEditar(cliente: Cliente) {
    this.isEditing.set(true);
    // Hacemos una copia para no mutar el original antes de guardar
    this.clienteActual.set({ ...cliente });
  }

  guardarCliente() {
    const c = this.clienteActual();
    if (!c.dni || !c.nombre) return alert('El DNI y el Nombre son obligatorios.');

    if (this.isEditing()) {
      this.customerService.actualizarCliente(c as Cliente);
    } else {
      this.customerService.agregarCliente({
        dni: c.dni!,
        nombre: c.nombre!,
        telefono: c.telefono || '',
        correo: c.correo || ''
      });
    }

    this.clienteActual.set({}); // Limpiar formulario
    alert(this.isEditing() ? 'Cliente actualizado.' : 'Cliente registrado.');
  }

  // Utilidad para simular una compra y ver cómo funciona el CRM
  simularCompraVIP(clienteId: string) {
    const montosAleatorios = [25, 50, 120, 200];
    const monto = montosAleatorios[Math.floor(Math.random() * montosAleatorios.length)];
    this.customerService.registrarCompraCliente(clienteId, monto);
    alert(`Se simuló una compra de S/ ${monto} para este cliente. ¡Revisa cómo suben sus métricas!`);
  }
}
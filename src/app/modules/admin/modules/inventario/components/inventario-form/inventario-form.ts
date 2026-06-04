import { Component, inject, input, output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InventarioItem, EstadoStock } from '../../../../../../models';

@Component({
  selector: 'app-inventario-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './inventario-form.html'
})
export class InventarioFormComponent implements OnInit {
  private fb = inject(FormBuilder);

  // En Angular moderno, usamos input() en lugar de @Input()
  // Si nos pasan un item, es porque vamos a EDITAR. Si es null, vamos a CREAR.
  itemToEdit = input<InventarioItem | null>(null);

  // Usamos output() en lugar de @Output() y EventEmitter
  onSave = output<InventarioItem>();
  onCancel = output<void>();

  inventoryForm!: FormGroup;

  ngOnInit() {
    this.initForm();
    const item = this.itemToEdit();
    if (item) {
      this.inventoryForm.patchValue(item); // Si estamos editando, llenamos los campos
    }
  }

  private initForm() {
    this.inventoryForm = this.fb.group({
      id: [crypto.randomUUID()], // Genera un ID único automáticamente si es nuevo
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', Validators.required],
      precioVenta: [0, [Validators.required, Validators.min(0.1)]],
      categoriaId: ['cat-1', Validators.required], // Temporalmente hardcodeado hasta la Fase de Categorías
      stockActual: [0, [Validators.required, Validators.min(0)]],
      stockMinimo: [5, [Validators.required, Validators.min(1)]],
      unidadMedida: ['unidades', Validators.required],
      requiereReceta: [false],
      activo: [true]
    });
  }

  onSubmit() {
    if (this.inventoryForm.invalid) return;

    const formValue = this.inventoryForm.value;
    
    // Calculamos el estado automáticamente basado en el stock
    let estadoCalculado: EstadoStock = 'Disponible';
    if (formValue.stockActual === 0) estadoCalculado = 'Agotado';
    else if (formValue.stockActual <= formValue.stockMinimo) estadoCalculado = 'Stock Bajo';

    const itemToSave: InventarioItem = {
      ...formValue,
      estado: estadoCalculado
    };

    this.onSave.emit(itemToSave); // Enviamos los datos al componente padre
  }

  cancel() {
    this.onCancel.emit(); // Avisamos al padre que cierre el modal
  }
}
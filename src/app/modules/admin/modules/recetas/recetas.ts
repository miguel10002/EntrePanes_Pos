import { Component, inject, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../../../core/services/inventory';
import { RecipeService } from '../../../../core/services/recipe';
import { InventarioItem, IngredienteReceta } from '../../../../models';

@Component({
  selector: 'app-recetas',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './recetas.html'
})
export default class RecetasComponent {
  public inventoryService = inject(InventoryService);
  public recipeService = inject(RecipeService);

  // Computados para separar la paja del trigo
  // Productos finales (Los que requieren receta para venderse)
  public productosFinales = computed(() => 
    this.inventoryService.inventario().filter(item => item.requiereReceta)
  );

  // Insumos (Los que NO requieren receta, materia prima pura)
  public insumosDisponibles = computed(() => 
    this.inventoryService.inventario().filter(item => !item.requiereReceta)
  );

  // Estado local de la vista
  productoSeleccionado = signal<InventarioItem | null>(null);
  ingredientesActuales = signal<IngredienteReceta[]>([]);

  // Variables para el mini-formulario de agregar ingrediente
  insumoSeleccionadoId = signal('');
  cantidadInsumo = signal<number>(1);

  seleccionarProducto(producto: InventarioItem) {
    this.productoSeleccionado.set(producto);
    const recetaGuardada = this.recipeService.obtenerReceta(producto.id);
    
    if (recetaGuardada) {
      this.ingredientesActuales.set([...recetaGuardada.ingredientes]);
    } else {
      this.ingredientesActuales.set([]);
    }
  }

  agregarIngrediente() {
    const id = this.insumoSeleccionadoId();
    const cant = this.cantidadInsumo();
    
    if (!id || cant <= 0) return alert('Selecciona un insumo y una cantidad válida');

    const insumo = this.insumosDisponibles().find(i => i.id === id);
    if (!insumo) return;

    // Verificar si ya existe en la lista para no duplicar, sino sumar
    const ingredientes = [...this.ingredientesActuales()];
    const index = ingredientes.findIndex(i => i.insumoId === id);

    if (index >= 0) {
      ingredientes[index].cantidad += cant;
    } else {
      ingredientes.push({
        insumoId: insumo.id,
        nombreInsumo: insumo.nombre,
        cantidad: cant,
        unidadMedida: insumo.unidadMedida
      });
    }

    this.ingredientesActuales.set(ingredientes);
    
    // Resetear form
    this.insumoSeleccionadoId.set('');
    this.cantidadInsumo.set(1);
  }

  quitarIngrediente(insumoId: string) {
    this.ingredientesActuales.update(ings => ings.filter(i => i.insumoId !== insumoId));
  }

  guardarReceta() {
    const producto = this.productoSeleccionado();
    if (!producto) return;

    if (this.ingredientesActuales().length === 0) {
      return alert('La receta debe tener al menos un ingrediente.');
    }

    this.recipeService.guardarReceta({
      productoId: producto.id,
      ingredientes: this.ingredientesActuales(),
      ultimaActualizacion: '' // Se sobreescribe en el servicio
    });

    alert('¡Receta guardada con éxito!');
  }
}
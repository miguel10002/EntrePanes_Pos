// src/app/core/storage/storage.adapter.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageAdapter {
  
  // Guardar datos: Convierte el objeto a texto (JSON) y lo guarda
  setItem<T>(key: string, data: T): void {
    try {
      const jsonData = JSON.stringify(data);
      localStorage.setItem(key, jsonData);
    } catch (error) {
      console.error('Error guardando en localStorage', error);
    }
  }

  // Leer datos: Lee el texto y lo convierte de vuelta a objeto
  getItem<T>(key: string): T | null {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error leyendo de localStorage', error);
      return null;
    }
  }

  // Borrar una llave específica
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }
}
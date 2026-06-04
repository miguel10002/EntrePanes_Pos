import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  constructor() { }

  /**
   * EXPORTACIÓN A EXCEL (Ideal para contadores y análisis masivo)
   * Recibe cualquier arreglo de objetos JSON y lo convierte en una tabla de Excel.
   */
  public exportarArrayAExcel(datos: any[], nombreArchivo: string): void {
    if (!datos || datos.length === 0) {
      alert('No hay datos para exportar.');
      return;
    }

    // 1. Convertimos el JSON a una Hoja de Cálculo
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(datos);
    
    // 2. Creamos un Libro de Trabajo y le añadimos la hoja
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte');
    
    // 3. Descargamos el archivo físicamente
    XLSX.writeFile(workbook, `${nombreArchivo}_${new Date().getTime()}.xlsx`);
  }

  /**
   * EXPORTACIÓN A PDF (Ideal para gerencia y comprobantes inmutables)
   * Toma un ID de un elemento HTML en la pantalla y lo renderiza como PDF.
   */
  public exportarHtmlAPdf(htmlElementId: string, nombreArchivo: string): void {
    const data = document.getElementById(htmlElementId);
    
    if (!data) {
      console.error(`No se encontró el elemento HTML con ID: ${htmlElementId}`);
      return;
    }

    // Tomamos la "foto" del HTML con un factor de escala para que no salga borroso
    html2canvas(data, { scale: 2, useCORS: true }).then(canvas => {
      // Configuramos el tamaño para A4
      const imgWidth = 208; // Ancho A4 en mm (menos márgenes)
      const pageHeight = 295; // Alto A4 en mm
      const imgHeight = canvas.height * imgWidth / canvas.width;
      
      const contentDataURL = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4'); 
      
      pdf.addImage(contentDataURL, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${nombreArchivo}_${new Date().getTime()}.pdf`);
    }).catch(err => {
      console.error('Error generando el PDF', err);
      alert('Ocurrió un error al generar el PDF.');
    });
  }
}
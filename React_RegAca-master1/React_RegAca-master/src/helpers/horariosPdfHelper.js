import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logo from '../assets/logo.png';

/**
 * @param {Object} materia 
 */


export const generarPDFHorario = (materia) => {
  if (!materia || !materia.secciones || !materia.secciones.length) {
    alert('No hay información de horarios para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Horarios de Materia', 120, 50);

    doc.setFontSize(14);
    doc.setTextColor(46, 106, 114);
    doc.text('Información de la Materia', 40, 110);
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Materia: ${materia.nombre}`, 40, 130);
    doc.text(`Ciclo: ${materia.ciclo}`, 40, 150);

    const filas = materia.secciones.map((seccion) => [
      seccion.nombre.trim(),
      seccion.dias.map(d => d.trim()).join('\n'),
      seccion.bloques.map(b => b.trim()).join('\n')
    ]);

    autoTable(doc, {
      startY: 180,
      head: [['Sección', 'Días', 'Horario']],
      body: filas,
      styles: { 
        fontSize: 10, 
        halign: 'center',
        valign: 'middle',
        cellPadding: 8
      },
      headStyles: { 
        fillColor: [46, 106, 114], 
        textColor: 255, 
        fontStyle: 'bold',
        fontSize: 11
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 150 },
        1: { halign: 'center', cellWidth: 150 },
        2: { halign: 'center', cellWidth: 200 },
      },
      theme: 'grid',
      margin: { left: 40, right: 40 }
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);

    doc.save(`Horario_${materia.nombre.replace(/\s+/g, '_')}.pdf`);
  };

};

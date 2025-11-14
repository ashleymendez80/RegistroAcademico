import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logo from '../assets/logo.png';

export const generarPDFPreinscripcion = (materias, estudiante) => {
  if (!materias.length) {
    alert('No hay materias disponibles para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Preinscripción Académica', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text('Ciclo II 2025', 120, 70);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Estudiante: ${estudiante.nombresestudiante} ${estudiante.apellidosestudiante}`, 40, 100);
    doc.text(`Carnet: ${estudiante.carnetestudiante}`, 40, 120);
    doc.text(`Carrera: ${estudiante.nombre_carrera}`, 40, 140);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 40, 160);

    doc.setDrawColor(200);
    doc.line(40, 170, 555, 170);

    let currentY = 190;

    materias.forEach((materia, index) => {
      if (currentY > 700) {
        doc.addPage();
        currentY = 40;
      }

      doc.setFontSize(14);
      doc.setTextColor(46, 106, 114);
      doc.setFont(undefined, 'bold');
      doc.text(`${materia.nombre}`, 40, currentY);
      
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.setFont(undefined, 'normal');
      doc.text(`Código: ${materia.id}  |  Ciclo: ${materia.ciclo}`, 40, currentY + 18);

      currentY += 35;

      const filas = materia.secciones.map((seccion) => [
        seccion.nombre,
        seccion.dias.join(', '),
        seccion.bloques.join(' - ')
      ]);

      if (filas.length === 0) {
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text('No hay secciones disponibles', 60, currentY + 10);
        currentY += 30;
      } else {
        autoTable(doc, {
          startY: currentY,
          head: [['Sección', 'Días', 'Horario']],
          body: filas,
          styles: { 
            fontSize: 9, 
            cellPadding: 8,
            halign: 'center' 
          },
          headStyles: { 
            fillColor: [46, 106, 114], 
            textColor: 255, 
            fontStyle: 'bold',
            halign: 'center'
          },
          columnStyles: {
            0: { halign: 'center', cellWidth: 100 },
            1: { halign: 'center', cellWidth: 180 },
            2: { halign: 'center', cellWidth: 235 },
          },
          theme: 'grid',
          margin: { left: 60, right: 40 },
        });

        currentY = doc.lastAutoTable.finalY + 25;
      }

      if (index < materias.length - 1) {
        doc.setDrawColor(230);
        doc.line(40, currentY, 555, currentY);
        currentY += 20;
      }
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);
      doc.text(`Página ${i} de ${pageCount}`, 500, doc.internal.pageSize.height - 30);
    }

    doc.save(`Preinscripcion_${estudiante.carnetestudiante}.pdf`);
  };
};
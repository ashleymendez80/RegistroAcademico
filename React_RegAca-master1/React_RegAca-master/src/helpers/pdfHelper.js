import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // 👈 IMPORTANTE
import logo from '../assets/logo.png';

export const generarPDF = (misInscripciones, estudiante) => {
  if (!misInscripciones.length) {
    alert('No tienes materias inscritas para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Comprobante de Inscripción', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Estudiante: ${estudiante.nombresestudiante} ${estudiante.apellidosestudiante}`, 40, 100);
    doc.text(`Carnet: ${estudiante.carnetestudiante}`, 40, 120);
    doc.text(`Carrera: ${estudiante.nombre_carrera}`, 40, 140);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 40, 160);

    const filas = misInscripciones.map((i) => [
      i.nombre_curso,
      `Sección ${i.seccion}`,
      i.codigo_curso
    ]);

    autoTable(doc, { 
      startY: 180,
      head: [['Materia', 'Sección', 'Código']],
      body: filas,
      styles: { fontSize: 10, halign: 'center' },
      headStyles: { fillColor: [46, 106, 114], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { halign: 'left' },
        1: { halign: 'center' },
        2: { halign: 'center' },
      },
      theme: 'grid',
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);

    doc.save(`Inscripcion_${estudiante.carnetestudiante}.pdf`);
  };
};

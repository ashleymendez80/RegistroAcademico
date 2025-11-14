// notasPdfHelper.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logo from '../assets/logo.png';

export const generarPDFNotas = (cursos, estudiante, ciclo) => {
  if (!cursos.length) {
    alert('No hay notas para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;

  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Boleta de Notas', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(ciclo === 'actual' ? 'Ciclo II 2025' : 'Ciclo I 2025', 120, 70);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Estudiante: ${estudiante.name}`, 40, 100);
    doc.text(`Carnet: ${estudiante.carnet}`, 40, 120);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 40, 140);

    doc.setDrawColor(200);
    doc.line(40, 150, 555, 150);

    const filas = cursos.map(c => [
      c.materia,
      c.seccion,
      c.p1 != null ? Number(c.p1).toFixed(2) : '—',
      c.p2 != null ? Number(c.p2).toFixed(2) : '—',
      c.p3 != null ? Number(c.p3).toFixed(2) : '—',
      c.prom != null ? Number(c.prom).toFixed(2) : '—',
      c.comp != null ? Number(c.comp).toFixed(2) : '—',
      c.final != null ? Number(c.final).toFixed(2) : '—',
      c.asistencia != null ? `${c.asistencia}=100%` : '—',
    ]);

    autoTable(doc, {
      startY: 170,
      head: [['Materia', 'Sección', 'P1', 'P2', 'P3', 'Promedio', 'Complementario', 'Final', 'Asistencia']],
      body: filas,
      styles: { fontSize: 9, cellPadding: 5, halign: 'center' },
      headStyles: { fillColor: [46, 106, 114], textColor: 255, fontStyle: 'bold' },
      theme: 'grid',
      margin: { left: 40, right: 40 },
    });

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);
      doc.text(`Página ${i} de ${pageCount}`, 500, doc.internal.pageSize.height - 30);
    }

    doc.save(`Boleta_Notas_${estudiante.carnet}.pdf`);
  };
};

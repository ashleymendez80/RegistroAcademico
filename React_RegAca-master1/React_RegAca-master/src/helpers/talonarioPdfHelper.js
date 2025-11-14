// src/helpers/talonarioPdfHelper.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const money = (n) =>
  new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
    .format(Number(n || 0));

const fechaSV = (d) => {
  if (!d) return '—';
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return String(d);
  return date.toLocaleDateString('es-SV', { year: 'numeric', month: '2-digit', day: '2-digit' });
};

const agregarEncabezado = (doc, logoSrc, titulo) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = logoSrc;
    img.onload = () => {
      doc.addImage(img, 'PNG', 40, 20, 60, 60);
      doc.setFontSize(18);
      doc.setTextColor(46, 106, 114);
      doc.setFont(undefined, 'bold');
      doc.text(titulo, 120, 45);
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      doc.text('DIASHMON UNIVERSITY', 120, 65);
      resolve();
    };
    img.onerror = resolve;
  });

const piePagina = (doc) => {
  const h = doc.internal.pageSize.height;
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.setFont(undefined, 'normal');
  doc.text('Diashmon University - Registro Académico', 40, h - 28);
};

const lineaDato = (doc, y, label, valor = '—') => {
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold'); doc.text(label, 40, y);
  doc.setFont(undefined, 'normal'); doc.text(String(valor ?? '—'), 140, y);
  return y + 18;
};

/**
 * Genera un PDF donde CADA PÁGINA es una CUOTA (para pagos independientes).
 * @param {Object} args
 * @param {string} args.logoSrc
 * @param {Object} args.student  { carnet, name|nombre, carrera }
 * @param {Array}  args.cuotasPendientes [{ciclo,ncuota,npe,idpago,vence,monto,estado}]
 * @param {string} [args.titulo]
 * @returns jsPDF
 */
export const buildTalonarioDoc = async ({ logoSrc, student, cuotasPendientes = [], titulo = 'TALONARIO DE CUOTAS (1 por página)' }) => {
  const doc = new jsPDF('p', 'pt');

  if (!cuotasPendientes.length) {
    await agregarEncabezado(doc, logoSrc, titulo);
    let y = 110;
    doc.setFontSize(12);
    doc.text('No hay cuotas pendientes para mostrar.', 40, y);
    piePagina(doc);
    return doc;
  }

  for (let i = 0; i < cuotasPendientes.length; i++) {
    const c = cuotasPendientes[i];

    if (i > 0) doc.addPage();
    await agregarEncabezado(doc, logoSrc, titulo);

    let y = 110;
    y = lineaDato(doc, y, 'Alumno:', student?.name || student?.nombre || '—');
    y = lineaDato(doc, y, 'Carnet:', student?.carnet || '—');
    if (student?.carrera) y = lineaDato(doc, y, 'Carrera:', student.carrera);

    y += 6;
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.setFont(undefined, 'italic');
    doc.text('Documento válido para presentación en colecturía. Vence 30 días después de su emisión.', 40, y);
    doc.setTextColor(0);

    const startY = y + 18;
    autoTable(doc, {
      startY,
      head: [['Ciclo', 'N° Cuota', 'NPE / Ref.', 'Fecha vencimiento', 'Monto']],
      body: [[
        c?.ciclo || '—',
        c?.ncuota ?? '—',
        c?.npe || String(c?.idpago ?? '').padStart(8, '0'),
        fechaSV(c?.vence),
        money(c?.monto),
      ]],
      styles: { fontSize: 11, cellPadding: 8, lineColor: [200, 200, 200], lineWidth: 0.5, minCellHeight: 18 },
      headStyles: { fillColor: [46, 106, 114], textColor: 255, fontStyle: 'bold', halign: 'center' },
      columnStyles: {
        0: { cellWidth: 90 },
        1: { cellWidth: 80, halign: 'center' },
        2: { cellWidth: 150, halign: 'center' },
        3: { cellWidth: 120, halign: 'center' },
        4: { cellWidth: 80, halign: 'right' },
      },
      margin: { left: 40, right: 40 },
      theme: 'grid',
    });

    let y2 = doc.lastAutoTable.finalY + 24;

    doc.setFont(undefined, 'bold');
    doc.text(`TOTAL A PAGAR: ${money(c?.monto)}`, 40, y2);
    y2 += 28;

    doc.setFont(undefined, 'normal');
    doc.text('Firma de caja:', 40, y2);
    doc.line(120, y2 + 2, 300, y2 + 2);
    doc.text('Sello:', 350, y2);
    doc.rect(390, y2 - 12, 120, 60);

    piePagina(doc);
    const { width, height } = doc.internal.pageSize;
    doc.setFontSize(9);
    doc.text(`Página ${i + 1} de ${cuotasPendientes.length}`, width - 40, height - 28, { align: 'right' });
  }

  return doc;
};

export const descargarTalonario = async (args) => {
  const doc = await buildTalonarioDoc(args);
  const year = new Date().getFullYear();
  doc.save(`Talonario_${year}.pdf`);
};

export const abrirTalonarioEnNavegador = async (args) => {
  const doc = await buildTalonarioDoc(args);
  const url = doc.output('bloburl');
  window.open(url, '_blank', 'noopener,noreferrer');
};

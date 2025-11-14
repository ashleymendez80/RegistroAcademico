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

const agregarPieDePagina = (doc) => {
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont(undefined, 'normal');
  doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);
};

const lineaCampo = (doc, y, label, valor = '', ancho = 320) => {
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text(label, 40, y);
  const w = doc.getTextWidth(label);
  doc.setFont(undefined, 'normal');
  if (valor) doc.text(String(valor), 40 + w + 8, y);
  else doc.line(40 + w + 5, y + 2, 40 + w + ancho, y + 2);
  return y + 20;
};

export const generarBoletaCuota = async ({ logoSrc, student, cuota }) => {
  const doc = new jsPDF('p', 'pt');
  await agregarEncabezado(doc, logoSrc, 'BOLETA DE PAGO - COLECTURÍA');
  let y = 110;
  y = lineaCampo(doc, y, 'Alumno:', student?.nombre || '—');
  y = lineaCampo(doc, y, 'Carnet:', student?.carnet || '—');
  y = lineaCampo(doc, y, 'Carrera:', student?.carrera || '—');
  y += 5;

  autoTable(doc, {
    startY: y,
    head: [['Ciclo', 'N° Cuota', 'NPE / Ref.', 'Fecha Vencimiento', 'Monto']],
    body: [[
      cuota?.ciclo || '—',
      cuota?.ncuota ?? '—',
      cuota?.npe || String(cuota?.idpago ?? '').padStart(8, '0'),
      fechaSV(cuota?.vence),
      money(cuota?.monto),
    ]],
    headStyles: { fillColor: [46, 106, 114], textColor: 255 },
    margin: { left: 50, right: 40 },
  });

  y = doc.lastAutoTable.finalY + 40;
  doc.setFont(undefined, 'bold');
  doc.text(`Total a pagar: ${money(cuota?.monto)}`, 50, y);
  agregarPieDePagina(doc);
  doc.save(`Boleta_Cuota_${cuota?.ncuota || ''}.pdf`);
};

export const generarComprobantePago = async ({ logoSrc, student, pago }) => {
  const doc = new jsPDF('p', 'pt');
  await agregarEncabezado(doc, logoSrc, 'COMPROBANTE DE PAGO');
  doc.setFontSize(80);
  doc.setTextColor(200, 0, 0);
  doc.setFont(undefined, 'bold');
  const { width, height } = doc.internal.pageSize;
  doc.text('PAGADO', width / 2, height / 2, { align: 'center', angle: 30 });
  let y = 110;

  y = lineaCampo(doc, y, 'Alumno:', student?.nombre || '—');
  y = lineaCampo(doc, y, 'Carnet:', student?.carnet || '—');
  y = lineaCampo(doc, y, 'Carrera:', student?.carrera || '—');
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [['Fecha pago', 'Tipo', 'Concepto', 'Referencia', 'Autorización', 'Monto']],
    body: [[
      pago?.fecha || '—',
      pago?.tipopago || 'Cuota',
      pago?.concepto || '—',
      pago?.ref || '—',
      pago?.aut || '—',
      money(pago?.monto),
    ]],
    headStyles: { fillColor: [46, 106, 114], textColor: 255 },
    margin: { left: 50, right: 40 },
  });

  y = doc.lastAutoTable.finalY + 30;
  doc.setFont(undefined, 'bold');
  doc.text(`TOTAL: ${money(pago?.monto)}`, 50, y);
  agregarPieDePagina(doc);
  doc.save(`Comprobante_${pago?.ref || 'pago'}.pdf`);
};

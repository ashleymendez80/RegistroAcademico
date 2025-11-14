import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const agregarEncabezado = (doc, logo, titulo) => {
  const img = new Image();
  img.src = logo;
  
  return new Promise((resolve) => {
    img.onload = () => {
      doc.addImage(img, 'PNG', 40, 20, 60, 60);

      doc.setFontSize(18);
      doc.setTextColor(46, 106, 114);
      doc.setFont(undefined, 'bold');
      doc.text(titulo, 120, 45);

      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text('DIASHMON UNIVERSITY', 120, 65);

      resolve();
    };
  });
};

const agregarPieDePagina = (doc) => {
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont(undefined, 'normal');
  doc.text('Diashmon University - Registro Académico', 40, doc.internal.pageSize.height - 30);
};

const agregarCampo = (doc, y, label, ancho = 300) => {
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text(label, 40, y);
  
  const labelWidth = doc.getTextWidth(label);
  doc.line(40 + labelWidth + 5, y + 2, 40 + labelWidth + ancho, y + 2);
  
  return y + 25;
};

export const generarRetiroMaterias = async (logo) => {
  const doc = new jsPDF('p', 'pt');
  
  await agregarEncabezado(doc, logo, 'SOLICITUD DE RETIRO DE MATERIAS');
  
  let y = 110;
  
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('CICLO: _________ 20___', 40, y);
  y += 30;

  y = agregarCampo(doc, y, 'Nombre completo:');
  y = agregarCampo(doc, y, 'Carnet:');
  y = agregarCampo(doc, y, 'Carrera:');
  y = agregarCampo(doc, y, 'Motivo por el cual retira las materias:');

  y += 5;

  doc.setFontSize(9);
  doc.setFont(undefined, 'italic');
  doc.setTextColor(80);
  const nota = 'La fecha límite para retirar materias es hasta los segundos exámenes parciales; después de éstos,';
  const nota2 = 'las asignaturas quedan reprobadas si no alcanzan la puntuación necesaria para aprobarlas.';
  doc.text(nota, 40, y);
  y += 12;
  doc.text(nota2, 40, y);
  y += 25;

  doc.setTextColor(0);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Materias a retirar:', 40, y);
  y += 15;

  autoTable(doc, {
    startY: y,
    head: [['Nombre de la materia', 'Sección']],
    body: Array(6).fill(['', '']),
    styles: { 
      fontSize: 10,
      cellPadding: 10,
      minCellHeight: 30,
      lineColor: [200, 200, 200],
      lineWidth: 0.5
    },
    headStyles: { 
      fillColor: [46, 106, 114], 
      textColor: 255,
      fontStyle: 'bold',
      halign: 'center'
    },
    columnStyles: {
      0: { cellWidth: 400 },
      1: { cellWidth: 115, halign: 'center' }
    },
    margin: { left: 40, right: 40 },
    theme: 'grid'
  });

  y = doc.lastAutoTable.finalY + 35;

  doc.setFont(undefined, 'normal');
  doc.text('Santa Ana, _____________________', 40, y);
  y += 50;

  const indicacionesY = y;
  doc.setFillColor(245, 247, 250);
  doc.rect(40, indicacionesY - 15, 515, 85, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(40, indicacionesY - 15, 515, 85);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('INDICACIONES', 50, indicacionesY);
  y = indicacionesY + 20;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('1. Completar este formulario con toda la información solicitada', 50, y);
  y += 15;
  doc.text('2. Adjuntar comprobante de pago ($5.00)', 50, y);
  y += 15;
  doc.text('3. Presentar documentos en Registro Académico', 50, y);

  agregarPieDePagina(doc);
  doc.save('Retiro_Materias.pdf');
};

export const generarRetiroUniversidad = async (logo) => {
  const doc = new jsPDF('p', 'pt');
  
  await agregarEncabezado(doc, logo, 'RETIRO DE LA UNIVERSIDAD');
  
  let y = 110;
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('CICLO: _________ 20___', 40, y);
  doc.text('N° de factura: ___________', 300, y);
  y += 30;

  y = agregarCampo(doc, y, 'Nombre completo:');
  y = agregarCampo(doc, y, 'Carnet:');
  y = agregarCampo(doc, y, 'Carrera:');
  y = agregarCampo(doc, y, 'Motivo por el cual se retira:');

  y += 5;

  doc.setFontSize(9);
  doc.setFont(undefined, 'italic');
  doc.setTextColor(80);
  const nota = 'La fecha límite para retiro es hasta los segundos exámenes parciales; después de éstos,';
  const nota2 = 'las asignaturas quedan reprobadas si no alcanzan la puntuación necesaria para aprobarlas.';
  doc.text(nota, 40, y);
  y += 12;
  doc.text(nota2, 40, y);
  y += 25;

  doc.setTextColor(0);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Materias inscritas este ciclo:', 40, y);
  y += 15;

  autoTable(doc, {
    startY: y,
    head: [['Nombre de la materia', 'Sección']],
    body: Array(6).fill(['', '']),
    styles: { 
      fontSize: 10,
      cellPadding: 10,
      minCellHeight: 30,
      lineColor: [200, 200, 200],
      lineWidth: 0.5
    },
    headStyles: { 
      fillColor: [46, 106, 114], 
      textColor: 255,
      fontStyle: 'bold',
      halign: 'center'
    },
    columnStyles: {
      0: { cellWidth: 400 },
      1: { cellWidth: 115, halign: 'center' }
    },
    margin: { left: 40, right: 40 },
    theme: 'grid'
  });

  y = doc.lastAutoTable.finalY + 35;

  doc.setFont(undefined, 'normal');
  doc.text('Santa Ana, _____________________', 40, y);
  y += 50;

  const indicacionesY = y;
  doc.setFillColor(245, 247, 250);
  doc.rect(40, indicacionesY - 15, 515, 85, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(40, indicacionesY - 15, 515, 85);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('INDICACIONES', 50, indicacionesY);
  y = indicacionesY + 20;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('1. Completar este formulario con toda la información solicitada', 50, y);
  y += 15;
  doc.text('2. Adjuntar Solvencia Económica y Solvencia de Biblioteca', 50, y);
  y += 15;
  doc.text('3. Adjuntar comprobante de pago ($5.00)', 50, y);
  y += 15;
  doc.text('4. Presentar documentos en Registro Académico', 50, y);

  agregarPieDePagina(doc);
  doc.save('Retiro_Universidad.pdf');
};

export const generarSolicitudDocumentos = async (logo) => {

  const doc = new jsPDF('p', 'pt');

  await agregarEncabezado(doc, logo, 'SOLICITUD DE DOCUMENTOS');

  let y = 110;

  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('CICLO: _________ 20___', 40, y);
  y += 30;

  doc.setFont(undefined, 'bold');
  doc.text('DATOS DEL ESTUDIANTE', 40, y);
  y += 20;

  doc.setFont(undefined, 'normal');
  y = agregarCampo(doc, y, 'Nombre Completo:', 350);

  doc.setFontSize(11);
  doc.text('Carnet:', 40, y);
  const carnetW = doc.getTextWidth('Carnet:');
  doc.line(40 + carnetW + 5, y + 2, 230, y + 2);

  doc.text('N° de teléfono:', 250, y);
  const telW = doc.getTextWidth('N° de teléfono:');
  doc.line(250 + telW + 5, y + 2, 555, y + 2);
  y += 25;


  doc.setFont(undefined, 'bold');
  doc.text('TIPO DE DOCUMENTO A SOLICITAR', 40, y);
  y += 15;

  const documentosData = [
    ['Certificación de materias cursadas', ''],
    ['Certificación de Prácticas Docentes', ''],
    ['Certificación de Programas (especificar en Observaciones)', ''],
    ['Pensum Certificado', ''],
    ['Certificación de Distribución de Horas de la Carrera', ''],
    ['Certificación de Finalización de Plan de Estudio', ''],
    ['Certificación de Atestado', ''],
    ['Traducción (indicar documento y # páginas en Observaciones)', '']
  ];

  autoTable(doc, {
    startY: y,
    head: [['DOCUMENTO', 'MARCAR']],
    body: documentosData,
    styles: {
      fontSize: 10,
      cellPadding: 6,
      lineColor: [200, 200, 200],
      lineWidth: 0.5,
      minCellHeight: 18
    },
    headStyles: {
      fillColor: [46, 106, 114],
      textColor: 255,
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 10
    },
    columnStyles: {
      0: { cellWidth: 450 },
      1: { cellWidth: 65, halign: 'center' }
    },
    margin: { left: 40, right: 40 },
    theme: 'grid'
  });

  y = doc.lastAutoTable.finalY + 20;

  doc.setFont(undefined, 'bold');
  doc.text('CONSTANCIAS', 40, y);
  y += 15;

  const constanciasData = [
    ['Constancia de Inscripción de Ciclo (indicar ciclo y año en Observaciones)', ''],
    ['Constancia de finalización de plan de estudio', ''],
    ['Constancia de porcentaje de materias aprobadas', ''],
    ['Constancia de 70% de asignaturas aprobadas', ''],
    ['Constancia de Horario de clases', ''],
    ['Constancia de haber entregado Documentos para Graduación', ''],
    ['Otras constancias (especificar en Observaciones)', '']
  ];

  autoTable(doc, {
    startY: y,
    head: [['CONSTANCIA', 'MARCAR']],
    body: constanciasData,
    styles: {
      fontSize: 10,
      cellPadding: 6,
      lineColor: [200, 200, 200],
      lineWidth: 0.5,
      minCellHeight: 18
    },
    headStyles: {
      fillColor: [46, 106, 114],
      textColor: 255,
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 10
    },
    columnStyles: {
      0: { cellWidth: 450 },
      1: { cellWidth: 65, halign: 'center' }
    },
    margin: { left: 40, right: 40 },
    theme: 'grid'
  });

  y = doc.lastAutoTable.finalY + 20;

  doc.setFont(undefined, 'normal');
  y = agregarCampo(doc, y, 'Observaciones:', 420);

  const boxY = y;
  doc.setFillColor(245, 247, 250);
  doc.rect(40, boxY - 15, 515, 80, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(40, boxY - 15, 515, 80);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('INDICACIONES', 50, boxY);
  y = boxY + 20;


  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('1. Completar este formulario con toda la información solicitada', 50, y);
  y += 15;
  doc.text('2. Adjuntar comprobante de pago ($5.00)', 50, y);
  y += 15;
  doc.text('3. Presentar documentos en Registro Académico', 50, y);

  agregarPieDePagina(doc);
  doc.save('Solicitud_Documentos.pdf');
};

export const generarSolicitudConsejoAcademico = async (logo) => {
  const doc = new jsPDF('p', 'pt');

  await agregarEncabezado(doc, logo, 'SOLICITUD AL CONSEJO ACADÉMICO');

  let y = 110;

  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('CICLO: _________ 20___', 40, y);
  y += 30;

  y = agregarCampo(doc, y, 'Nombre completo:', 350);

  doc.text('Carnet:', 40, y);
  const carnetW = doc.getTextWidth('Carnet:');
  doc.line(40 + carnetW + 5, y + 2, 555, y + 2);
  y += 25;

  y = agregarCampo(doc, y, 'Carrera:', 350);
  y += 10;

  doc.setFont(undefined, 'bold');
  doc.text('Descripción de lo que solicita (clara y concisa):', 40, y);
  y += 20;

  doc.setFont(undefined, 'normal');
  for (let i = 0; i < 3; i++) { doc.line(40, y, 555, y); y += 22; }
  y += 10;

  doc.setFont(undefined, 'bold');
  doc.text('Justificación o Razones:', 40, y);
  y += 20;

  doc.setFont(undefined, 'normal');
  for (let i = 0; i < 3; i++) { doc.line(40, y, 555, y); y += 22; }
  y += 15;

  y = agregarCampo(doc, y, 'Anexo:', 400);
  y += 10;

  doc.text('Santa Ana, _____________________', 40, y);
  y += 45;

  doc.setFillColor(245, 247, 250);
  doc.rect(40, y - 15, 515, 110, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(40, y - 15, 515, 110);

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('RESOLUCIÓN DEL CONSEJO ACADÉMICO', 50, y);
  y += 25;

  doc.setFont(undefined, 'normal');
  doc.text('Aprobada ____________     Denegada ____________', 50, y);
  y += 25;

  doc.text('Observaciones:', 50, y);
  doc.line(140, y + 2, 545, y + 2);
  y += 20;

  doc.text('Acta No.:', 50, y);
  doc.line(110, y + 2, 280, y + 2);
  doc.text('Fecha:', 300, y);
  doc.line(350, y + 2, 545, y + 2);

  y += 50;

  const sendY = y;
  doc.setFillColor(245, 247, 250);
  doc.rect(40, sendY - 15, 515, 75, 'F');
  doc.setDrawColor(200, 200, 200);
  doc.rect(40, sendY - 15, 515, 75);

  doc.setFont(undefined, 'bold');
  doc.text('INDICACIONES', 50, sendY);
  y = sendY + 20;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('1. Completar este formulario con toda la información solicitada', 50, y);
  y += 15;
  doc.text('2. Adjuntar comprobante de pago ($5.00)', 50, y);
  y += 15;
  doc.text('3. Presentar documentos en Registro Académico', 50, y);

 
  agregarPieDePagina(doc);
  doc.save('Solicitud_Consejo_Academico.pdf');
};
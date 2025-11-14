// Archivo: src/utils/reportesPdf.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import logo from '../assets/logo.png';

/**
 * Genera PDF con los últimos inicios de sesión
 * @param {Array} usuarios - Array de usuarios con last_login
 */
export const generarPDFUltimosLogins = (usuarios) => {
  if (!usuarios || usuarios.length === 0) {
    alert('No hay información de inicios de sesión para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Últimos Inicios de Sesión', 120, 50);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 40, 100);

    const filas = usuarios
      .filter(u => u.last_login)
      .sort((a, b) => new Date(b.last_login) - new Date(a.last_login))
      .slice(0, 10) 
      .map((usuario) => {
        const fecha = new Date(usuario.last_login);
        return [
          usuario.IdUsuario.toString(),
          usuario.Username,
          fecha.toLocaleDateString('es-ES'),
          fecha.toLocaleTimeString('es-ES')
        ];
      });

    autoTable(doc, {
      startY: 120,
      head: [['ID', 'Usuario', 'Fecha', 'Hora']],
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
        0: { halign: 'center', cellWidth: 60 },
        1: { halign: 'center', cellWidth: 180 },
        2: { halign: 'center', cellWidth: 120 },
        3: { halign: 'center', cellWidth: 120 }
      },
      theme: 'grid',
      margin: { left: 57.5, right: 57.5 }
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Diashmon University - Panel Administrativo', 40, doc.internal.pageSize.height - 30);

    doc.save(`Ultimos_Logins_${new Date().toISOString().split('T')[0]}.pdf`);
  };
};

/**
 * Genera PDF con usuarios activos
 * @param {Array} usuarios - Array de usuarios
 */
export const generarPDFUsuariosActivos = (usuarios) => {
  const usuariosActivos = usuarios.filter(u => u.is_active);
  
  if (!usuariosActivos || usuariosActivos.length === 0) {
    alert('No hay usuarios activos para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Usuarios Activos', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total de usuarios activos: ${usuariosActivos.length}`, 40, 100);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 40, 120);

    const filas = usuariosActivos
      .sort((a, b) => a.IdUsuario - b.IdUsuario)
      .map((usuario) => [
        usuario.IdUsuario.toString(),
        usuario.Username
      ]);

    autoTable(doc, {
      startY: 140,
      head: [['ID', 'Usuario']],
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
        1: { halign: 'center', cellWidth: 250 }
      },
      theme: 'grid',
      margin: { left: 97.5, right: 97.5 }
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Diashmon University - Panel Administrativo', 40, doc.internal.pageSize.height - 30);

    doc.save(`Usuarios_Activos_${new Date().toISOString().split('T')[0]}.pdf`);
  };
};

/**
 *  Genera PDF con usuarios inactivos
 * @param {Array} usuarios - Array de usuarios
 */

export const generarPDFUsuariosInactivos = (usuarios) => {
  const usuariosInactivos = usuarios.filter(u => !u.is_active);

  if (!usuariosInactivos || usuariosInactivos.length === 0) {
    alert('No hay usuarios inactivos para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Usuarios Inactivos', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total de usuarios inactivos: ${usuariosInactivos.length}`, 40, 100);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 40, 120);

    const filas = usuariosInactivos
      .sort((a, b) => a.IdUsuario - b.IdUsuario)
      .map((usuario) => [
        usuario.IdUsuario?.toString() ?? '',
        usuario.Username ?? '',
        usuario.Estado ?? 'Inactivo',
      ]);

    autoTable(doc, {
      startY: 140,
      head: [['ID', 'Usuario']],
      body: filas,
      styles: {
        fontSize: 10,
        halign: 'center',
        valign: 'middle',
        cellPadding: 8,
      },
      headStyles: {
        fillColor: [46, 106, 114],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 11,
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 150 },
        1: { halign: 'center', cellWidth: 250 },
      },
      theme: 'grid',
      margin: { left: 97.5, right: 97.5 },
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      'Diashmon University - Panel Administrativo',
      40,
      doc.internal.pageSize.height - 30
    );

    doc.save(`Usuarios_Inactivos_${new Date().toISOString().split('T')[0]}.pdf`);
  };
};



/**
 * Genera PDF con personal interno (staff)
 * @param {Array} usuarios - Array de usuarios
 */
export const generarPDFPersonalInterno = (usuarios) => {
  const staff = usuarios.filter(u => u.is_staff);
  
  if (!staff || staff.length === 0) {
    alert('No hay personal interno para imprimir.');
    return;
  }

  const doc = new jsPDF('p', 'pt');

  const img = new Image();
  img.src = logo;
  img.onload = () => {
    doc.addImage(img, 'PNG', 40, 20, 60, 60);

    doc.setFontSize(20);
    doc.setTextColor(46, 106, 114);
    doc.text('Personal Interno', 120, 50);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total de personal interno: ${staff.length}`, 40, 100);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 40, 120);

    const filas = staff
      .sort((a, b) => a.IdUsuario - b.IdUsuario)
      .map((usuario) => [
        usuario.IdUsuario.toString(),
        usuario.Username,
        'Staff',
        usuario.is_superuser ? 'Sí' : 'No'
      ]);

    autoTable(doc, {
      startY: 140,
      head: [['ID', 'Usuario', 'Rol', 'Superusuario']],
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
        0: { halign: 'center', cellWidth: 60 },
        1: { halign: 'center', cellWidth: 200 },
        2: { halign: 'center', cellWidth: 120 },
        3: { halign: 'center', cellWidth: 120 }
      },
      theme: 'grid',
      margin: { left: 47.5, right: 47.5 }
    });

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Diashmon University - Panel Administrativo', 40, doc.internal.pageSize.height - 30);

    doc.save(`Personal_Interno_${new Date().toISOString().split('T')[0]}.pdf`);
  };
};
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Tipos para los diferentes registros
interface RegistroNacimiento {
  id: number;
  dni_nac: string;
  nom_nac: string;
  fch_nac: string;
  nom_padre: string;
  nom_madre: string;
  fch_inscripcion: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
}

interface RegistroMatrimonio {
  id: number;
  dni_conyuge1: string;
  nom_conyuge1: string;
  dni_conyuge2: string;
  nom_conyuge2: string;
  fch_matrimonio: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
}

interface RegistroDefuncion {
  id: number;
  nom_difunto: string;
  dni_difunto: string;
  fch_defuncion: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
}

interface RegistroAtencion {
  id: number;
  anio: number;
  n: string;
  fecha: string;
  trabajador: string;
  n_trabajador: string;
  solicitante: string;
  dni_ruc: string;
  expediente: string;
  recibo: string;
  estado: string;
  documento_path: string;
  activo: boolean;
  activo: boolean;
}

/**
 * Genera un PDF para un registro de nacimiento
 */
export const generarPDFNacimiento = (registro: RegistroNacimiento) => {
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(18);
  doc.text('Registro de Nacimiento', 20, 20);
  doc.setFontSize(12);
  
  // Información del registro
  const body = [
    ['Campo', 'Valor'],
    ['ID', registro.id.toString()],
    ['DNI', registro.dni_nac],
    ['Nombre', registro.nom_nac],
    ['Fecha de Nacimiento', registro.fch_nac.split('T')[0]],
    ['Nombre del Padre', registro.nom_padre],
    ['Nombre de la Madre', registro.nom_madre],
    ['Fecha de Inscripción', registro.fch_inscripcion.split('T')[0]],
    ['Número de Libro', registro.n_libro],
    ['Número de Folio', registro.n_folio],
    ['Activo', registro.activo ? 'Sí' : 'No']
  ];
  
  // Tabla con autotable
  autoTable(doc, {
    head: [body[0]],
    body: body.slice(1),
    startY: 30,
    styles: {
      cellPadding: 4,
      fontSize: 10
    },
    headStyles: {
      fillColor: [30, 41, 59], // bg-slate-800
      textColor: [255, 255, 255]
    }
  });
  
  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 10);
  }
  
  // Guardar el PDF
  doc.save(`registro_nacimiento_${registro.id}.pdf`);
};

/**
 * Genera un PDF para un registro de matrimonio
 */
export const generarPDFMatrimonio = (registro: RegistroMatrimonio) => {
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(18);
  doc.text('Registro de Matrimonio', 20, 20);
  doc.setFontSize(12);
  
  // Información del registro
  const body = [
    ['Campo', 'Valor'],
    ['ID', registro.id.toString()],
    ['DNI Cónyuge 1', registro.dni_conyuge1],
    ['Nombre Cónyuge 1', registro.nom_conyuge1],
    ['DNI Cónyuge 2', registro.dni_conyuge2],
    ['Nombre Cónyuge 2', registro.nom_conyuge2],
    ['Fecha de Matrimonio', registro.fch_matrimonio.split('T')[0]],
    ['Número de Libro', registro.n_libro],
    ['Número de Folio', registro.n_folio],
    ['Activo', registro.activo ? 'Sí' : 'No']
  ];
  
  // Tabla con autotable
  autoTable(doc, {
    head: [body[0]],
    body: body.slice(1),
    startY: 30,
    styles: {
      cellPadding: 4,
      fontSize: 10
    },
    headStyles: {
      fillColor: [30, 41, 59], // bg-slate-800
      textColor: [255, 255, 255]
    }
  });
  
  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 10);
  }
  
  // Guardar el PDF
  doc.save(`registro_matrimonio_${registro.id}.pdf`);
};

/**
 * Genera un PDF para un registro de defunción
 */
export const generarPDFDefuncion = (registro: RegistroDefuncion) => {
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(18);
  doc.text('Registro de Defunción', 20, 20);
  doc.setFontSize(12);
  
  // Información del registro
  const body = [
    ['Campo', 'Valor'],
    ['ID', registro.id.toString()],
    ['Nombre Difunto', registro.nom_difunto],
    ['DNI Difunto', registro.dni_difunto],
    ['Fecha de Defunción', registro.fch_defuncion.split('T')[0]],
    ['Número de Libro', registro.n_libro],
    ['Número de Folio', registro.n_folio],
    ['Activo', registro.activo ? 'Sí' : 'No']
  ];
  
  // Tabla con autotable
  autoTable(doc, {
    head: [body[0]],
    body: body.slice(1),
    startY: 30,
    styles: {
      cellPadding: 4,
      fontSize: 10
    },
    headStyles: {
      fillColor: [30, 41, 59], // bg-slate-800
      textColor: [255, 255, 255]
    }
  });
  
  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 10);
  }
  
  // Guardar el PDF
  doc.save(`registro_defuncion_${registro.id}.pdf`);
};

/**
 * Genera un PDF para un registro de atención
 */
export const generarPDFAtencion = (registro: RegistroAtencion) => {
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(18);
  doc.text('Registro de Atención', 20, 20);
  doc.setFontSize(12);
  
  // Información del registro
  const body = [
    ['Campo', 'Valor'],
    ['ID', registro.id.toString()],
    ['DNI Solicitante', registro.dni_solicitante],
    ['Nombre Solicitante', registro.nom_solicitante],
    ['Tipo de Atención', registro.tipo_atencion],
    ['Descripción', registro.descripcion],
    ['Fecha de Atención', registro.fecha_atencion.split('T')[0]],
    ['Estado', registro.estado],
    ['Observaciones', registro.observaciones],
    ['Activo', registro.activo ? 'Sí' : 'No']
  ];
  
  // Tabla con autotable
  autoTable(doc, {
    head: [body[0]],
    body: body.slice(1),
    startY: 30,
    styles: {
      cellPadding: 4,
      fontSize: 10
    },
    headStyles: {
      fillColor: [30, 41, 59], // bg-slate-800
      textColor: [255, 255, 255]
    }
  });
  
  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 10);
  }
  
  // Guardar el PDF
  doc.save(`registro_atencion_${registro.id}.pdf`);
};

/**
 * Genera un reporte PDF con múltiples registros
 */
export const generarReporteRegistros = (registros: any[], titulo: string, tipo: string) => {
  const doc = new jsPDF();
  
  // Título
  doc.setFontSize(18);
  doc.text(titulo, 20, 20);
  doc.setFontSize(12);
  
  // Preparar los datos para la tabla
  let headers: string[] = [];
  let data: string[][] = [];
  
  if (registros.length > 0) {
    // Definir encabezados según el tipo de registro
    switch(tipo) {
      case 'nacimiento':
        headers = ['ID', 'DNI', 'Nombre', 'Fecha Nac.', 'Padre', 'Madre', 'Estado'];
        data = registros.map((r: RegistroNacimiento) => [
          r.id.toString(),
          r.dni_nac,
          r.nom_nac,
          r.fch_nac.split('T')[0],
          r.nom_padre,
          r.nom_madre,
          r.activo ? 'Activo' : 'Inactivo'
        ]);
        break;
      case 'matrimonio':
        headers = ['ID', 'DNI Cónyuge 1', 'Nombre Cónyuge 1', 'DNI Cónyuge 2', 'Nombre Cónyuge 2', 'Fecha Mat.', 'Estado'];
        data = registros.map((r: RegistroMatrimonio) => [
          r.id.toString(),
          r.dni_conyuge1,
          r.nom_conyuge1,
          r.dni_conyuge2,
          r.nom_conyuge2,
          r.fch_matrimonio.split('T')[0],
          r.activo ? 'Activo' : 'Inactivo'
        ]);
        break;
      case 'defuncion':
        headers = ['ID', 'DNI Difunto', 'Nombre Difunto', 'DNI Familiar', 'Nombre Familiar', 'Fecha Def.', 'Estado'];
        data = registros.map((r: RegistroDefuncion) => [
          r.id.toString(),
          r.dni_difunto,
          r.nom_difunto,
          r.dni_familiar,
          r.nom_familiar,
          r.fch_defuncion.split('T')[0],
          r.activo ? 'Activo' : 'Inactivo'
        ]);
        break;
      case 'atencion':
        headers = ['ID', 'DNI Solicitante', 'Nombre Solicitante', 'Tipo Atención', 'Fecha Atención', 'Estado'];
        data = registros.map((r: RegistroAtencion) => [
          r.id.toString(),
          r.dni_solicitante,
          r.nom_solicitante,
          r.tipo_atencion,
          r.fecha_atencion.split('T')[0],
          r.estado
        ]);
        break;
      default:
        headers = ['ID', 'Nombre', 'Estado'];
        data = registros.map(r => [r.id?.toString() || '', r.nom_nac || r.nom_conyuge1 || r.nom_difunto || r.nom_solicitante || '', (r.activo ? 'Activo' : 'Inactivo')]);
    }
  }
  
  // Agregar encabezados a la data para autotable
  const tableData = [headers, ...data];
  
  // Tabla con autotable
  autoTable(doc, {
    head: [tableData[0]],
    body: tableData.slice(1),
    startY: 30,
    styles: {
      cellPadding: 4,
      fontSize: 10
    },
    headStyles: {
      fillColor: [30, 41, 59], // bg-slate-800
      textColor: [255, 255, 255]
    }
  });
  
  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 10);
  }
  
  // Guardar el PDF
  doc.save(`${titulo.replace(/\s+/g, '_')}.pdf`);
};
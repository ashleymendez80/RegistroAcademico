import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {generarPDF} from '../helpers/pdfHelper';
import {
  LogOut,
  User,
  Home,
  ChevronRight,
  Eye,
  Printer,
  X,
  AlertTriangle,
  CheckCircle2,
  Download
} from 'lucide-react';
import logo from '../assets/logo.png';

const Inscripcion = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [step, setStep] = useState('intro');

  const [seleccion, setSeleccion] = useState({});

  const [modalOpen, setModalOpen] = useState(false);
  const [materiaActiva, setMateriaActiva] = useState(null);

 const [student, setStudent] = useState({
  carnet: '',
  name: '',
  career: '',
  codigoCarrera: '',
});

useEffect(() => {
  const estudiante = JSON.parse(localStorage.getItem('estudiante'));
  if (estudiante) {
    setStudent({
      carnet: estudiante.carnetestudiante || '',
      name: `${estudiante.nombresestudiante || ''} ${estudiante.apellidosestudiante || ''}`,
      career: estudiante.nombre_carrera || '',
      codigoCarrera: estudiante.codigo_carrera || '',
    });
  }
}, []);



  const [DATA, setData] = useState([]);

  useEffect(() => {
   const fetchAsignaciones = async () => {
  try {
    const token = localStorage.getItem('access');
    const response = await axios.get('http://127.0.0.1:8000/api/asignaciones/', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const CICLO_INSCRIPCION = 3; // Ajustá según el ciclo activo
    const asignacionesFiltradas = response.data.filter(
      (a) => a.idciclo === CICLO_INSCRIPCION
    );

    console.log(`📚 Materias del ciclo ${CICLO_INSCRIPCION}:`, asignacionesFiltradas.length);

const materiasAgrupadas = {};

asignacionesFiltradas.forEach((a) => {
  if (!materiasAgrupadas[a.codigo_curso]) {
    materiasAgrupadas[a.codigo_curso] = {
      id: a.codigo_curso, 
      nombre: a.nombre_curso,
      codigo: a.codigo_curso,
      ciclo: a.nombre_ciclo,
      secciones: [],
    };
  }

  materiasAgrupadas[a.codigo_curso].secciones.push({
    id: a.seccion,
    nombre: `Sección ${a.seccion}`,
    dias: a.dias ? a.dias.split(' - ') : [],
    bloques: a.horas ? a.horas.split(' - ') : [],
    cupos: a.capacidad_aula || 'N/D',
    idasignacioncurso: a.idasignacioncurso,
  });
});

const asignacionesTransformadas = Object.values(materiasAgrupadas);
console.log('📊 Materias agrupadas:', asignacionesTransformadas);
setData(asignacionesTransformadas);

  } catch (error) {
    console.error('❌ Error al obtener asignaciones:', error);
  }
};

fetchAsignaciones(); 

}, []);


  const abrirModal = (m) => {
    setMateriaActiva(m);
    setModalOpen(true);
  };
  const cerrarModal = () => {
    setModalOpen(false);
    setMateriaActiva(null);
  };

  const toggleSeccion = (materia, secId) => {
    setSeleccion((prev) => ({ ...prev, [materia.id]: prev[materia.id] === secId ? undefined : secId }));
  };

  const [acepto, setAcepto] = useState(false);
  const continuarASeleccion = () => setStep('seleccion');
  const confirmarInscripcion = async () => {
  try {
    const fechaActual = new Date().toISOString().split('T')[0];

    const seleccionadas = Object.entries(seleccion).filter(([, sec]) => !!sec);

    if (seleccionadas.length === 0) {
      alert('❌ No has seleccionado ninguna materia.');
      return;
    }

    const estudiante = JSON.parse(localStorage.getItem('estudiante'));
    const idEstudiante = estudiante?.idestudiante;

    if (!idEstudiante) {
      alert('❌ No se encontró información del estudiante.');
      return;
    }

    const token = localStorage.getItem('access');
    let errores = 0;
    let exitosas = 0;

    for (const [codigoCurso, seccionId] of seleccionadas) {
      try {
        const materia = DATA.find((m) => m.id === codigoCurso);

        if (!materia) {
          console.error(`❌ No se encontró la materia con código: ${codigoCurso}`);
          errores++;
          continue;
        }

        const seccionObj = materia.secciones.find((s) => s.id === seccionId);

        if (!seccionObj) {
          console.error(`❌ No se encontró la sección ${seccionId} para ${materia.nombre}`);
          errores++;
          continue;
        }

        const payload = {
          idestudiante: idEstudiante,
          idasignacioncurso: seccionObj.idasignacioncurso,
          fechainscripcion: fechaActual,
        };

        console.log(`📝 Inscribiendo: ${materia.nombre} - Sección ${seccionId}`, payload);

        await axios.post('http://127.0.0.1:8000/api/inscripcion/', payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        exitosas++;
      } catch (error) {
        console.error(`❌ Error al inscribir materia:`, error);
        console.error(`Respuesta del servidor:`, error.response?.data);
        errores++;
      }
    }

    if (exitosas > 0 && errores === 0) {
      alert(`✅ Inscripción completada: ${exitosas} materia(s) inscrita(s) exitosamente.`);
      setStep('completada');
    } else if (exitosas > 0 && errores > 0) {
      alert(`⚠️ Inscripción parcial: ${exitosas} materia(s) inscrita(s), ${errores} con error.`);
      setStep('completada');
    } else {
      alert('❌ No se pudo completar la inscripción. Intenta nuevamente.');
    }

  } catch (error) {
    console.error('❌ Error general al inscribir:', error);
    alert('Ocurrió un error al procesar la inscripción.');
  }
};
const [materiasInscritas, setMateriasInscritas] = useState([]);
const [misInscripciones, setMisInscripciones] = useState([]);

useEffect(() => {
  const fetchInscripcionesExistentes = async () => {
    
    try {
      const estudiante = JSON.parse(localStorage.getItem('estudiante'));
      const idEstudiante = estudiante?.idestudiante;

      if (!idEstudiante) return;

      const CICLO_INSCRIPCION = 3;
      const token = localStorage.getItem('access');

      const response = await axios.get(
        `http://127.0.0.1:8000/api/inscripciones/estudiante/${idEstudiante}/ciclo/${CICLO_INSCRIPCION}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('✅ Inscripciones del ciclo actual:', response.data);

      const codigosInscritos = response.data.map(insc => insc.codigo_curso);
      setMateriasInscritas(codigosInscritos);

      console.log('📋 Códigos de materias inscritas:', codigosInscritos);
    } catch (error) {
      console.error('❌ Error al cargar inscripciones existentes:', error);
    }
  };

  fetchInscripcionesExistentes();
}, []);

useEffect(() => {
  const fetchMisInscripciones = async () => {
    try {
      const estudiante = JSON.parse(localStorage.getItem('estudiante'));
      const idEstudiante = estudiante?.idestudiante;

      if (!idEstudiante) return;

      const CICLO_INSCRIPCION = 3;
      const token = localStorage.getItem('access');

      const response = await axios.get(
        `http://127.0.0.1:8000/api/inscripciones/estudiante/${idEstudiante}/ciclo/${CICLO_INSCRIPCION}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMisInscripciones(response.data);
      console.log('📊 Mis inscripciones del ciclo actual:', response.data);
    } catch (error) {
      console.error('❌ Error al cargar inscripciones:', error);
    }
  };

  if (step === 'completada') {
    fetchMisInscripciones();
  }
}, [step]);

  const descargarComprobante = () => {
    const filas = Object.entries(seleccion)
      .filter(([, s]) => !!s)
      .map(([codigo, s]) => `${codigo} - Sección ${s}`)
      .join('\n');
    alert(filas ? `Comprobante de inscripción:\n${filas}` : 'No hay materias inscritas.');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header
        className="text-white shadow-lg"
        style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-700 transition-all"
            >
              <User size={20} className="text-slate-700" />
            </button>
            <span className="font-semibold">{student.carnet}</span>

            {showProfileModal && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileModal(false)} />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">{student.carnet}</h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">{student.name}</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            Cerrar sesión
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 container mx-auto px-6 py-8">
        {/* Logo + universidad */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto">
            <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain" />
          </div>
          <p className="text-sm font-medium text-gray-600 mt-2 tracking-wide">
            DIASHMON UNIVERSITY
          </p>
        </div>

        {/* Breadcrumb */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Inscripción</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">
              {step === 'intro' && 'Instrucciones'}
              {step === 'seleccion' && 'Inscripción'}
              {step === 'completada' && 'Inscripción Completada'}
            </h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* ======== ETAPA 1: INSTRUCCIONES ======== */}
          {step === 'intro' && (
            <div className="px-8 md:px-10 pb-10">
              <div className="border border-gray-200 rounded-xl p-6 md:p-8">
                <div className="flex items-center gap-2 text-gray-700 font-semibold mb-4">
                  <AlertTriangle size={18} className="text-yellow-600" />
                  Instrucciones y Advertencias Previas a la Inscripción
                </div>

                <ol className="list-decimal pl-6 space-y-4 text-sm text-gray-700">
                  <li>
                    <span className="font-semibold">Período de Inscripción:</span>
                    <ul className="list-disc pl-6 mt-2 space-y-1">
                      <li>
                        Tu ventana de tiempo para inscribir o modificar tus materias es del
                        {' '}[11/11/2025] al [15/11/25] a las [12:00:00].
                      </li>
                      <li>Pasada esta fecha, el sistema se cerrará y no podrás realizar ningún cambio.</li>
                    </ul>
                  </li>
                  <li>
                    <span className="font-semibold">Verificación de Requisitos:</span> Es tu responsabilidad
                    verificar que cumples con los prerrequisitos. El sistema puede invalidar la inscripción si no se cumplen.
                  </li>
                  <li>
                    <span className="font-semibold text-red-600">Confirmación y Bloqueo (Irreversible):</span>
                    {' '}Al confirmar tu inscripción, tus materias quedarán bloqueadas. No habrá adiciones/eliminaciones posteriores.
                  </li>
                  <li>
                    <span className="font-semibold">Conflictos de horario:</span> Evita materias con choques de horario;
                    el sistema puede no detectarlos automáticamente.
                  </li>
                  <li>
                    <span className="font-semibold">Carga académica:</span> Máximo permitido para este ciclo: <b>4 materias</b>.
                  </li>
                  <li>
                    ¿Listo para comenzar? Marca la casilla y continúa.
                  </li>
                </ol>

                <div className="mt-6 flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={acepto}
                      onChange={(e) => setAcepto(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-[#2E6A72] focus:ring-0"
                    />
                    He leído, entendido y acepto las condiciones y advertencias.
                  </label>
                </div>

                <div className="mt-6">
                  <button
                    disabled={!acepto}
                    onClick={continuarASeleccion}
                    className={`px-4 py-2 rounded-md text-white text-sm font-medium ${
                      acepto
                        ? 'bg-indigo-700 hover:bg-indigo-800'
                        : 'bg-indigo-300 cursor-not-allowed'
                    }`}
                  >
                    Continuar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ======== ETAPA 2: SELECCIÓN ======== */}
          {step === 'seleccion' && (
            <>
              {/* Aviso gris como tu captura */}
              <div className="px-8 md:px-10 pt-4">
                <div className="bg-gray-200 rounded-md text-sm text-gray-700 px-4 py-3 mb-4 flex items-center gap-2">
                  <AlertTriangle size={16} />
                  <span>
                    <b>ADVERTENCIA:</b> Al confirmar esta inscripción, <b>NO</b> podrás realizar cambios posteriormente.
                    Asegúrate de que las materias seleccionadas son correctas.
                  </span>
                </div>
              </div>

              {/* Tabla de materias */}
              <div className="px-8 md:px-10 pb-6">
                <div className="overflow-x-auto rounded-xl border">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Nombre de la materia</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Ciclo</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Sección</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
<tbody className="bg-white divide-y divide-gray-100">
  {DATA.filter(m => !materiasInscritas.includes(m.id)).map((m) => (
    <tr key={m.id} className="hover:bg-gray-50">
      <td className="px-6 py-4 text-gray-700 text-sm">{m.nombre}</td>
      <td className="px-6 py-4 text-center text-gray-700">{m.ciclo}</td>
      <td className="px-6 py-4 text-center text-gray-700">
        {seleccion[m.id] ? `Sección ${seleccion[m.id]}` : '-'}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => abrirModal(m)}
            className="flex items-center gap-2 bg-[#2E6A72] hover:bg-[#25585E] text-white text-xs font-semibold px-3 py-2 rounded-md transition-colors"
          >
            <Eye size={16} /> ver
          </button>
        </div>
      </td>
    </tr>
  ))}
  {DATA.filter(m => !materiasInscritas.includes(m.id)).length === 0 && (
    <tr>
      <td className="px-6 py-8 text-center text-gray-600" colSpan={4}>
        No hay materias disponibles para inscribir.
      </td>
    </tr>
  )}
</tbody>
                  </table>
                </div>
              </div>

              {/* Botón Confirmar inscripción */}
              <div className="px-8 md:px-10 pb-10">
                <button
                  onClick={confirmarInscripcion}
                  className="inline-flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-medium px-4 py-2 rounded-md"
                >
                  <CheckCircle2 size={16} />
                  Confirmar inscripción
                </button>
              </div>
            </>
          )}

          {/* ======== ETAPA 3: COMPLETADA ======== */}
          {step === 'completada' && (
            <div className="px-8 md:px-10 pb-12">
              <div className="border border-gray-200 rounded-xl p-6 md:p-8">
                {/* Encabezado de datos del alumno */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-40 text-gray-600 font-semibold">Carnet:</span>
                      <span className="text-gray-800">{(student.carnet || '').replace('-', '–')}</span>

                    </div>
                    <div className="flex items-center">
                      <span className="w-40 text-gray-600 font-semibold">Nombre:</span>
                      <span className="text-gray-800">{student.name || ''}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="w-40 text-gray-600 font-semibold">Carrera:</span>
                      <span className="text-gray-800">{student.career || ''}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-40 text-gray-600 font-semibold">Código de Carrera:</span>
                      <span className="text-gray-800">{student.codigoCarrera || ''}</span>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-gray-200 my-4" />

                {/* Tabla resumen */}
                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre de la materia</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Sección</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Matrícula</th>
                      </tr>
                    </thead>
                    {/* <tbody className="bg-white divide-y divide-gray-100">
                      
                     {Object.entries(seleccion)
                        .filter(([, s]) => !!s)
                        .map(([codigo, sec]) => {
                          const m = DATA.find((x) => x.id === parseInt(codigo));
                          return (
                            <tr key={codigo}>
                              <td className="px-6 py-4 text-sm text-gray-800">{m?.nombre || codigo}</td>
                              <td className="px-6 py-4 text-center text-gray-800">{sec}</td>
                              <td className="px-6 py-4 text-center text-gray-800">1</td>
                            </tr>
                          );
                        })}
                    
                    </tbody> */}
                    <tbody className="bg-white divide-y divide-gray-100">
  {misInscripciones.length ? (
    misInscripciones.map((insc) => (
      <tr key={insc.idinscripcion}>
        <td className="px-6 py-4 text-sm text-gray-800">{insc.nombre_curso}</td>
        <td className="px-6 py-4 text-center text-gray-800">{insc.seccion}</td>
        <td className="px-6 py-4 text-center text-gray-800">{insc.codigo_curso}</td>
      </tr>
    ))
  ) : (
    <tr>
      <td className="px-6 py-8 text-center text-gray-600" colSpan={3}>
        No tienes materias inscritas.
      </td>
    </tr>
  )}
</tbody>

                  </table>
                </div>

                {/* Acciones */}
                <div className="mt-6 flex flex-wrap gap-3">
                  {/* <button
                    onClick={descargarComprobante}
                    className="inline-flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-medium px-4 py-2 rounded-md"
                  >
                    <Download size={16} />
                    Descargar comprobante de inscripción
                  </button> */}
                  <button
                    onClick={() => generarPDF(misInscripciones, JSON.parse(localStorage.getItem('estudiante')))}
                    className="inline-flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-medium px-4 py-2 rounded-md"
                  >
                    <Download size={16} />
                    Descargar comprobante de inscripción
                  </button>

                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-white py-6" style={{ backgroundColor: '#28383E' }}>
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <img src={logo} alt="Diashmon University Logo" className="w-10 h-10 object-contain" />
            </div>
            <span className="font-medium">Diashmon University</span>
          </div>
          <span className="text-sm">Registro Académico</span>
        </div>
      </footer>

      {/* ===== Modal Secciones ===== */}
      {modalOpen && materiaActiva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={cerrarModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-[min(1100px,95vw)] p-6 md:p-8">
            {/* Encabezado Materia + Código */}
            <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Materia</p>
                <h3 className="text-2xl font-bold tracking-wide text-gray-800">{materiaActiva.nombre}</h3>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Código</p>
                <h4 className="text-2xl font-bold tracking-wide text-gray-800">{materiaActiva.codigo}</h4>
              </div>
              <button onClick={cerrarModal} className="absolute top-3 right-3 p-2 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            {/* Tabla de secciones */}
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-lg font-semibold text-gray-700">Secciones disponibles</th>
                    <th className="px-6 py-4 text-center text-lg font-semibold text-gray-700">Días</th>
                    <th className="px-6 py-4 text-center text-lg font-semibold text-gray-700">Horario</th>
                    <th className="px-6 py-4 text-center text-lg font-semibold text-gray-700">Cupos</th>
                    <th className="px-6 py-4 text-center" />
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {materiaActiva.secciones.length ? (
                    materiaActiva.secciones.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-700 font-medium text-base">{s.nombre}</td>
                        <td className="px-6 py-4 text-center text-gray-700 text-base">
                          <div className="flex flex-col items-center gap-1">
                            {s.dias.map((d, i) => (<span key={i}>{d}</span>))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700 text-base">
                          <div className="flex flex-col items-center gap-1">
                            {s.bloques.map((b, i) => (<span key={i}>{b}</span>))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700">{s.cupos}</td>
                        <td className="px-6 py-4 text-center">
                          <label className="inline-flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={seleccion[materiaActiva.id] === s.id}
                              onChange={() => toggleSeccion(materiaActiva, s.id)}
                              className="w-5 h-5 rounded border-2 border-gray-300 focus:ring-0 text-[#2E6A72]"
                            />
                          </label>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-6 py-8 text-center text-gray-600" colSpan={5}>
                        No hay secciones disponibles.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Acciones */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={cerrarModal}
                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cerrar
              </button>
              <button
                onClick={cerrarModal}
                className="px-4 py-2 rounded-lg bg-[#2E6A72] text-white hover:bg-[#25585E]"
              >
                Guardar selección
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inscripcion;
import React, { useMemo, useState, useEffect } from 'react';
import { LogOut, User, Home, ChevronRight, Eye, Printer, X } from 'lucide-react';
import logo from '../assets/logo.png';
import axios from 'axios';
import { generarPDFPreinscripcion } from '../helpers/preinscripcionPdfHelper';

const Preinscripcion = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [materiaActiva, setMateriaActiva] = useState(null);
  const [DATA, setDATA] = useState([]);

  const [student, setStudent] = useState({
    carnet: '',
    name: '',
  });

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("access");
        const response = await axios.get("http://127.0.0.1:8000/api/estudiante/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const estudianteData = response.data;
        setStudent({
          carnet: estudianteData.carnetestudiante || '',
          name: `${estudianteData.nombresestudiante} ${estudianteData.apellidosestudiante}`.trim(),
        });

        localStorage.setItem('estudiante', JSON.stringify(estudianteData));
      } catch (err) {
        console.error("❌ Error al cargar datos del estudiante:", err);
      }
    };

    fetchStudentData();
  }, []);

  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await axios.get('http://127.0.0.1:8000/api/preinscripcion/', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const CICLO_PREINSCRIPCION = 3;
        const asignacionesFiltradas = response.data.filter((asignacion) => {
         return asignacion.idciclo === CICLO_PREINSCRIPCION;
        });
        const materiasMap = {};
        asignacionesFiltradas.forEach((asignacion) => {
          const nombreCurso = asignacion.nombre_curso;
          const codigoCurso = asignacion.codigo_curso;
          const ciclo = asignacion.nombre_ciclo;

          if (!materiasMap[nombreCurso]) {
            materiasMap[nombreCurso] = {
              id: codigoCurso,
              nombre: nombreCurso,
              ciclo: ciclo,
              secciones: [],
            };
          }

          materiasMap[nombreCurso].secciones.push({
            id: asignacion.seccion,
            nombre: `Sección ${asignacion.seccion}`,
            dias: asignacion.dias.split(' - '),
            bloques: asignacion.horas.split(' - '),
          });
        });

        const materiasArray = Object.values(materiasMap);
        setDATA(materiasArray);
        console.log('✅ Materias cargadas:', materiasArray);
      } catch (error) {
        console.error('❌ Error al obtener materias:', error);
      }
    };
    fetchMaterias();
  }, []);

  const materias = useMemo(() => {
    if (!query.trim()) return DATA;
    const q = query.toLowerCase();
    return DATA.filter((m) => m.nombre.toLowerCase().includes(q) || m.id.toLowerCase().includes(q));
  }, [query, DATA]);

  const abrirModal = (m) => {
    setMateriaActiva(m);
    setModalOpen(true);
  };
  
  const cerrarModal = () => {
    setModalOpen(false);
    setMateriaActiva(null);
  };

  const descargar = () => {
    const estudianteData = JSON.parse(localStorage.getItem('estudiante'));
    if (!estudianteData) {
      alert('No se encontraron datos del estudiante.');
      return;
    }
    generarPDFPreinscripcion(DATA, estudianteData);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="text-white shadow-lg" style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}>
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
        {/* Logo + U */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto">
            <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain" />
          </div>
          <p className="text-sm font-medium text-gray-600 mt-2 tracking-wide">DIASHMON UNIVERSITY</p>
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
          <span className="text-gray-600">Preinscripción</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Preinscripción</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Aviso gris */}
          <div className="px-8 md:px-10">
            <div className="bg-gray-200 rounded-md text-sm text-gray-700 px-4 py-3 mb-4">
              Preinscripción Académica Ciclo II 2025. Selecciona las materias de tu interés a continuación.
            </div>
          </div>

          {/* Tabla */}
          <div className="px-8 md:px-10 pb-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-sm text-gray-600">Busca por nombre o código.</p>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-full md:w-80 px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Nombre de la materia</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Ciclo</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {materias.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-700 text-sm">{m.nombre}</td>
                      <td className="px-6 py-4 text-center text-gray-700">{m.ciclo}</td>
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
                </tbody>
              </table>
            </div>
          </div>

          {/* Botón descargar */}
          <div className="px-8 md:px-10 pb-8">
            <button onClick={descargar} className="inline-flex items-center gap-2 bg-[#2E6A72] hover:bg-[#25585E] text-white text-sm font-medium px-4 py-2 rounded-md">
              <Printer size={16} /> Descargar Preinscripción
            </button>
          </div>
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

      {/* ===== Modal inline (mismo archivo) ===== */}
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
                <h4 className="text-2xl font-bold tracking-wide text-gray-800">{materiaActiva.id}</h4>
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
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-6 py-8 text-center text-gray-600" colSpan={3}>No hay secciones disponibles.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Acciones */}
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={cerrarModal} className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 hover:bg-gray-300">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Preinscripcion;
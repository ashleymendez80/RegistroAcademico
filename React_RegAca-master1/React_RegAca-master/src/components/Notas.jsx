import React, { useMemo, useState, useEffect } from 'react';
import { LogOut, User, Home, ChevronRight, FileText, Calendar as CalendarIcon, X } from 'lucide-react';
import axios from 'axios';
import logo from '../assets/logo.png';
import { generarPDFNotas } from '../helpers/notasPdfHelper';

const TEAL = '#2E6A72';

const Notas = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tab, setTab] = useState('actual'); 
  const [cursos, setCursos] = useState([]); 
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCourse, setModalCourse] = useState(null);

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
    const fetchNotas = async () => {
      try {
        const token = localStorage.getItem('access');
        const ciclo = tab === 'actual' ? 2 : 1;
        const res = await axios.get('http://127.0.0.1:8000/api/notas/', {
        headers: { Authorization: `Bearer ${token}` },
        params: { ciclo }  
      });

        let data = res.data;

        const cursosMap = data.map(n => ({
          codigo: n.asignacioncurso?.codigo_curso || '---',
          materia: n.asignacioncurso?.nombre_curso || 'Materia',
          seccion: n.asignacioncurso?.seccion || '',
          p1: n.p1,
          p2: n.p2,
          p3: n.p3,
          prom: n.promedio,
          comp: n.complementario,
          final: n.notafinal,
          asistencia: n.asistencia,
          detalle: n.detalle, 
          idnota: n.idnota,  
        }));

        setCursos(cursosMap);
      } catch (error) {
        console.error('Error al cargar las notas:', error);
      }
    };

    fetchNotas();
  }, [tab]);

  const openModal = (course, periodoKey) => {
    setModalCourse({ course, periodoKey });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalCourse(null);
  };

  const titlePeriodo = useMemo(
    () => (tab === 'actual' ? 'Ciclo II año 2025' : 'Ciclo I año 2025'),
    [tab]
  );

  const NotaCell = ({ value, course, periodoKey }) => {
    const has = value !== null && value !== undefined;
    return (
      <td className="border border-gray-300 text-center align-middle">
        {has ? (
          <button
            onClick={() => openModal(course, periodoKey)}
            className="inline-block px-2 py-1 rounded hover:bg-gray-100 transition-colors text-gray-800 font-medium"
            title="Ver detalle"
          >
            {Number(value).toFixed(2)}
          </button>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="text-white shadow-lg" style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}>
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 relative">
{/* Perfil */}
<div className="flex items-center gap-3">
  {/* Icono clicable */}
  <div
    className="w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer"
    onClick={() => setShowProfileModal(!showProfileModal)}
  >
    <User size={20} className="text-slate-700" />
  </div>

  {/* Carnet, no clicable */}
  <div className="flex flex-col">
    <span className="font-semibold">{student.carnet}</span>
  </div>
</div>
</div>
{/* Modal del perfil */}
{showProfileModal && (
  <>
    {/* Fondo negro transparente para cerrar al hacer click afuera */}
    <div
      className="fixed inset-0 z-10"
      onClick={() => setShowProfileModal(false)}
    />
    <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
      <div className="p-6 text-center space-y-2">
        <h3 className="text-2xl font-bold text-gray-700">{student.carnet}</h3>
        <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
        <p className="text-sm font-semibold text-gray-800 leading-tight">{student.name}</p>
      </div>
    </div>
  </>
)}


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
          <span className="text-gray-600">Notas</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Header card */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Notas</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Tabs */}
          <div className="px-8 md:px-10 pt-3">
            <div className="inline-flex bg-gray-100 rounded-md overflow-hidden">
              <button
                className={`px-4 py-2 text-sm font-medium ${tab === 'actual' ? 'bg-[#2E6A72] text-white' : 'text-gray-700 hover:bg-gray-200'}`}
                onClick={() => setTab('actual')}
              >
                Ciclo actual
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${tab === 'anterior' ? 'bg-[#2E6A72] text-white' : 'text-gray-700 hover:bg-gray-200'}`}
                onClick={() => setTab('anterior')}
              >
                Ciclo anterior
              </button>
            </div>
          </div>

          {/* Tabla */}
          <div className="px-6 md:px-8 pb-8">
            <div className="border rounded-xl overflow-x-auto mt-4">
              {/* Título del periodo */}
              <div className="px-4 py-3 text-sm font-semibold text-gray-700 bg-gray-50 border-b rounded-t-xl">
                {titlePeriodo}
              </div>

              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-white text-gray-600">
                    <th className="border border-gray-300 px-3 py-2 text-left w-[34%]">Materia</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Sección</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Primer periodo</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Segundo Periodo</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Tercer periodo</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Promedio Ciclo</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Complementario</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Nota final</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Asistencia</th>
                  </tr>
                </thead>
                <tbody>
                  {cursos.map((c, idx) => (
                      <tr key={`${c.codigo}-${idx}`} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>

                      <td className="border border-gray-300 px-3 py-2 text-gray-800">{c.materia}</td>
                      <td className="border border-gray-300 text-center">{c.seccion}</td>

                      <NotaCell value={c.p1} course={c} periodoKey="p1" />
                      <NotaCell value={c.p2} course={c} periodoKey="p2" />
                      <NotaCell value={c.p3} course={c} periodoKey="p3" />

                      <td className="border border-gray-300 text-center">{c.prom ?? <span className="text-gray-400">—</span>}</td>
                      <td className="border border-gray-300 text-center">{c.comp ?? <span className="text-gray-400">—</span>}</td>
                      <td className="border border-gray-300 text-center">{c.final ?? <span className="text-gray-400">—</span>}</td>
                      <td className="border border-gray-300 text-center">{c.asistencia ?? <span className="text-gray-400">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Botones inferiores */}
              <div className="flex items-center gap-3 p-4">
                <button
                  className="inline-flex items-center gap-2 text-xs bg-gray-200 text-gray-700 px-3 py-2 rounded-md hover:bg-gray-300"
                  onClick={() => generarPDFNotas(cursos, student, tab)}
                >
                  <FileText size={14} />
                  Boleta de notas
                </button>
              </div>

              <div className="text-[11px] text-gray-500 px-4 pb-4">
                Dar un clic sobre la nota para ver el respectivo detalle del periodo
              </div>
            </div>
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

      {/* MODAL de detalle */}
      {modalOpen && modalCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500">Materia</p>
                <h3 className="text-2xl font-bold text-gray-800">{modalCourse.course.materia}</h3>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Código</p>
                <p className="text-2xl font-bold text-gray-800">{modalCourse.course.codigo}</p>
              </div>
              <button onClick={closeModal} className="absolute right-4 top-4 p-2 rounded hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            {/* Tabla detalle */}
            <div className="rounded-2xl border overflow-hidden">
              <div className="grid grid-cols-7">
                {['Eva. 01', 'Eva. 02', 'Eva. 03', 'Eva. 04', 'Eva. 05', 'Parcial', 'Asistencia'].map((h, i) => (
                  <div
                    key={h + i}
                    className="py-4 text-center font-semibold text-white text-lg"
                    style={{
                      backgroundColor: TEAL,
                      borderTopLeftRadius: i === 0 ? '14px' : 0,
                      borderTopRightRadius: i === 6 ? '14px' : 0,
                    }}
                  >
                    {h}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 bg-white">
                {[0, 1, 2, 3, 4].map((idx) => {
                  const det = (modalCourse.course.detalle?.[modalCourse.periodoKey] || [])[idx];
                  const pct = det?.pct ?? 0;
                  const nota = det?.nota ?? null;
                  return (
                    <div key={'eva' + idx} className="border p-4 text-center">
                      <div className="text-gray-700 font-semibold"><span className="underline">% Nota</span></div>
                      <div className="mt-2 text-gray-800">{pct ? `${pct}%` : <span className="text-gray-400">—</span>}</div>
                      <div className="mt-1 text-gray-500">{nota != null ? Number(nota).toFixed(1) : <span className="text-gray-300">—</span>}</div>
                    </div>
                  );
                })}

                {/* Parcial */}
                <div className="border p-4 text-center">
                  <div className="text-gray-700 font-semibold"><span className="underline">50%</span></div>
                  <div className="mt-2 text-gray-800">10.0</div>
                </div>

                {/* Asistencia */}
                <div className="border p-4 text-center">
                  <div className="text-gray-700 font-semibold">&nbsp;</div>
                  <div className="mt-2 text-gray-800">100%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notas;

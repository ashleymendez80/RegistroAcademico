import React, { useState, useEffect } from 'react';
import { LogOut, User, Home, ChevronRight } from 'lucide-react';
import axios from 'axios';
import logo from '../assets/logo.png';

const STATUS_STYLES = {
  approved: 'bg-[#2E6A72] text-white border border-[#2E6A72]',
  pending: 'bg-gray-100 text-gray-700 border border-gray-300',
};

const Pensum = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [student, setStudent] = useState({
    carnet: '',
    name: '',
  });

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await axios.get('http://127.0.0.1:8000/api/estudiante/me', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const estudianteData = response.data;
        setStudent({
          carnet: estudianteData.carnetestudiante || '',
          name: `${estudianteData.nombresestudiante} ${estudianteData.apellidosestudiante}`.trim(),
        });
      } catch (err) {
        console.error('❌ Error al cargar datos del estudiante:', err);
      }
    };

    fetchStudentData();
  }, []);

  useEffect(() => {
    const fetchPensum = async () => {
      try {
        const token = localStorage.getItem('access');
        const response = await axios.get('http://127.0.0.1:8000/api/pensum/estudiante/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = response.data;
        
        const formattedCycles = data.map((ciclo) => ({
          title: ciclo.titulo,
          courses: ciclo.cursos.map((curso) => ({
            code: `${curso.numero} ${curso.codigo}`,
            name: curso.nombre,
            status: curso.status,
            score: curso.notafinal ? curso.notafinal.toFixed(2) : '-',
          }))
        }));

        setCycles(formattedCycles);
      } catch (error) {
        console.error('❌ Error al cargar pensum:', error);
        if (error.response?.status === 404) {
          alert('No se encontró el pensum para tu carrera. Contacta a administración.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPensum();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600 text-lg">Cargando pensum...</div>
      </div>
    );
  }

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
          <span className="text-gray-600">Pensum</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">{student.name || 'Pensum'}</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          <div className="px-4 md:px-6 pb-8">
            <div className="overflow-x-auto">
              <div className="min-w-[1280px] px-4 md:px-6 pb-2">
                {/* Cabeceras */}
                <div 
                  className="grid gap-3 mb-2" 
                  style={{ gridTemplateColumns: `repeat(${cycles.length}, minmax(0, 1fr))` }}
                >
                  {cycles.map((c) => (
                    <div key={c.title} className="text-center">
                      <span className="inline-block bg-gray-500 text-white text-xs rounded-full px-3 py-1">
                        {c.title}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Malla */}
                <div 
                  className="grid gap-2" 
                  style={{ gridTemplateColumns: `repeat(${cycles.length}, minmax(0, 1fr))` }}
                >
                  {cycles.map((c) => (
                    <div key={c.title} className="space-y-3">
                      {c.courses.map((course) => (
                        <div
                          key={course.code}
                          className={`rounded-md text-xs shadow-sm flex flex-col h-32 ${STATUS_STYLES[course.status]}`}
                        >
                          {/* Código */}
                          <div className="px-3 pt-2 font-semibold tracking-wide leading-none h-5">
                            {course.code}
                          </div>

                          {/* Nombre (ajustable) */}
                          <div className="px-3 mt-2 leading-tight flex-1 overflow-hidden">
                            <span className="block text-[0.7rem]" style={{ lineHeight: '1.1' }}>
                              {course.name}
                            </span>
                          </div>

                          {/* Nota final */}
                          <div className="mt-auto px-3 py-2 flex items-center justify-center bg-white/20">
                            <span className="inline-block bg-white/30 text-current rounded px-2 py-0.5">
                              {course.score}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Leyenda */}
                <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-3 rounded bg-[#2E6A72]" />
                    <span>Materia cursada y aprobada</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-4 h-3 rounded bg-gray-300" />
                    <span>Materia sin cursar/aprobar</span>
                  </div>
                </div>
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
    </div>
  );
};

export default Pensum;
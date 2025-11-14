// src/components/Talonario.jsx
import React, { useEffect, useState } from 'react';
import { LogOut, User, Home, ChevronRight, Download, ExternalLink } from 'lucide-react';
import logo from '../assets/logo.png';
import { descargarTalonario, abrirTalonarioEnNavegador } from '../helpers/talonarioPdfHelper';

const API = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

const Talonario = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [student, setStudent] = useState({
    id: null,
    carnet: '',
    name: '',
    carrera: '',
  });
  const [cuotas, setCuotas] = useState([]); 
  const [loading, setLoading] = useState(true);

  const authHeaders = () => {
    const access = localStorage.getItem('access');
    return access ? { Authorization: `Bearer ${access}` } : {};
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
       
        const r1 = await fetch(`${API}/api/estudiante/me`, { headers: { ...authHeaders() } });
        if (!r1.ok) throw new Error('No autorizado');
        const s = await r1.json();

        const name = [s?.nombresestudiante, s?.apellidosestudiante].filter(Boolean).join(' ').trim();
        const studentObj = {
          id: s?.idestudiante ?? null,
          carnet: s?.carnetestudiante ?? '',
          name,
          carrera: s?.nombre_carrera ?? '—',
        };
        setStudent(studentObj);

        if (studentObj.id) {
          const r2 = await fetch(`${API}/api/pagos/cuotas?estudiante_id=${studentObj.id}`);
          const data = await r2.json();
          setCuotas(Array.isArray(data) ? data : []);
        } else {
          setCuotas([]);
        }
      } catch (e) {
        console.error('Talonario load error:', e);
        setCuotas([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const cuotasPendientes = (cuotas || []).filter(c => (c?.estado || '').toLowerCase() !== 'cancelado');

  const handleDownload = async () => {
    if (loading) return;
    await descargarTalonario({
      logoSrc: logo,
      student,
      cuotasPendientes,
    });
  };

  const handleOpenInBrowser = async () => {
    if (loading) return;
    await abrirTalonarioEnNavegador({
      logoSrc: logo,
      student,
      cuotasPendientes,
    });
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
            <span className="font-semibold">{student.carnet || '—'}</span>

            {showProfileModal && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileModal(false)} />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">{student.carnet || '—'}</h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {student.name || '—'}
                    </p>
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
        {/* Logo + nombre de la U (fuera de la tarjeta) */}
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
          <span className="text-gray-600">Talonario</span>
        </div>

        {/* Tarjeta principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Talonario</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Contenido */}
          <div className="px-8 md:px-10 pb-12">
            <div className="border rounded-xl p-6 md:p-10">
              <div className="max-w-2xl mx-auto text-center">
                <h3 className="text-sm md:text-base font-semibold text-gray-700 mb-6">
                  {student.name || '—'}
                </h3>

                <p className="text-sm text-gray-600 mb-6">
                  Obtén tu talonario <span className="font-semibold">{new Date().getFullYear()}</span>
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
                  <button
                    disabled={loading}
                    onClick={handleDownload}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-md text-white font-medium shadow-sm transition-all bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60"
                  >
                    <Download size={18} />
                    Descargar
                  </button>
                  <button
                    disabled={loading}
                    onClick={handleOpenInBrowser}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2 rounded-md text-white font-medium shadow-sm transition-all bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <ExternalLink size={18} />
                    Abrir en el navegador
                  </button>
                </div>

                <p className="text-xs text-gray-500">
                  {loading
                    ? 'Cargando cuotas pendientes...'
                    : `Se mostrarán ${cuotasPendientes.length} cuota(s) a cancelar.`}
                </p>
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

export default Talonario;

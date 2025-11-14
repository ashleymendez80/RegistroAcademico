import React, { useState, useEffect } from "react";
import {
  LogOut,
  User,
  Home,
  ChevronRight,
  Folder,
  BadgeInfo,
} from "lucide-react";
import api from "../api";
import logo from "../assets/logo.png";
import {
  generarRetiroMaterias,
  generarRetiroUniversidad,
  generarSolicitudDocumentos,
  generarSolicitudConsejoAcademico,
} from "../helpers/tramitesPdfHelper";

const Tramites = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const [studentData, setStudentData] = useState({
    carnet: '',
    name: '',
  });

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem('access');
        if (!token) {
          throw new Error('No hay token de autenticación');
        }

        const response = await api.get('/api/estudiante/me', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const estudianteData = response.data;
        setStudentData({
          carnet: estudianteData.carnetestudiante || '',
          name: `${estudianteData.nombresestudiante} ${estudianteData.apellidosestudiante}`.trim(),
        });

        localStorage.setItem('estudiante', JSON.stringify(estudianteData));
      } catch (err) {
        console.error('❌ Error al cargar datos del estudiante:', err);
      }
    };

    fetchStudentData();
  }, []);

  const tramites = [
    { title: 'Reingreso', disabled: true, generador: null },
    { title: 'Cambio de materia', disabled: true, generador: null },
    { title: 'Reingreso y cambio de materia', disabled: true, generador: null },
    { title: 'Adición de materias', disabled: true, generador: null },
    { title: 'Retiro de materias', disabled: true, generador: null },
    { title: 'Reingreso y adición de materias', disabled: true, generador: null },
    { 
      title: 'Retiro de materias', 
      disabled: false, 
      generador: generarRetiroMaterias
    },
    { title: 'Examen complementario', disabled: true, generador: null },
    { 
      title: 'Retiro de la universidad', 
      disabled: false, 
      generador: generarRetiroUniversidad
    },
    { 
      title: 'Solicitud de documentos', 
      disabled: false, 
      generador: generarSolicitudDocumentos
    },
    { title: 'Resolución de problemas', disabled: true, generador: null },
    { 
      title: 'Solicitud a Consejo Académico', 
      disabled: false, 
      generador: generarSolicitudConsejoAcademico
    },
  ];

 const handleDescargar = async (tramite) => {
  if (tramite.generador) {
    try {
      await tramite.generador(logo);  // ✅ Ya pasa el logo
    } catch (error) {
      console.error('Error al generar documento:', error);
    }
  }
};

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header
        className="text-white shadow-lg"
        style={{ background: "linear-gradient(to right, #374F59, #5B7680)" }}
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-700 transition-all"
            >
              <User size={20} className="text-slate-700" />
            </button>
            <span className="font-semibold">{studentData.carnet}</span>

            {showProfileModal && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProfileModal(false)}
                />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">
                      {studentData.carnet}
                    </h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {studentData.name}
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
        {/* Logo + universidad (fuera de la tarjeta) */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto">
            <img
              src={logo}
              alt="Diashmon University Logo"
              className="w-24 h-24 object-contain"
            />
          </div>
          <p className="text-sm font-medium text-gray-600 mt-2 tracking-wide">
            DIASHMON UNIVERSITY
          </p>
        </div>

        {/* Breadcrumb alineado con la tarjeta */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button
            onClick={() => onNavigate("dashboard")}
            className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Trámites</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Trámites</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Caja de pasos (gris) */}
          <div className="px-8 md:px-10 pb-10">
            <div className="bg-gray-100 border rounded-lg p-4 md:p-5">
              <div className="flex items-start gap-3 mb-2">
                <BadgeInfo size={18} className="text-slate-700 mt-0.5" />
                <p className="font-semibold text-gray-700 text-sm">
                  Pasos para realizar trámites académicos:
                </p>
              </div>
              <ol className="text-sm text-gray-700 space-y-1 pl-7 list-decimal">
                <li>
                  Descargar el respectivo formulario según trámite a realizar
                </li>
                <li>
                  Completar el formulario con toda la información solicitada
                </li>
                <li>
                  Enviar formulario debidamente completado junto con los demás
                  documentos o comprobantes solicitados al email indicado en el
                  respectivo formulario
                </li>
              </ol>
            </div>
          </div>

          {/* Lista de trámites */}
          <div className="px-8 md:px-10 pb-12">
            <div className="border rounded-xl">
              {tramites.map((t, idx) => (
                <div
                  key={`${t.title}-${idx}`}
                  className={`flex items-center justify-between gap-4 px-4 md:px-5 py-3 border-b last:border-b-0 ${
                    t.disabled ? "bg-white" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3 text-gray-700">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#2E6A72]/20">
                      <Folder size={18} className="text-[#2E6A72]" />
                    </span>
                    <span className="text-sm">{t.title}</span>
                  </div>

                  {t.disabled ? (
                    <span className="text-xs select-none bg-gray-200 text-gray-700 px-3 py-1 rounded-md">
                      No disponible actualmente
                    </span>
                  ) : (
                    <button
                      onClick={() => handleDescargar(t)}
                      className="text-xs bg-[#2E6A72] hover:bg-[#25585E] text-white px-3 py-1 rounded-md transition-colors"
                    >
                      Descargar formulario
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="text-white py-6"
        style={{ backgroundColor: "#28383E" }}
      >
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <img
                src={logo}
                alt="Diashmon University Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <span className="font-medium">Diashmon University</span>
          </div>
          <span className="text-sm">Registro Académico</span>
        </div>
      </footer>
    </div>
  );
};

export default Tramites;

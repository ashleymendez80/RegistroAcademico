import React, { useState, useEffect } from 'react';
import { LogOut, PenTool, Printer, FileText, Archive, Grid, Clock, Calendar, Link, CreditCard, Wallet, User, Edit } from 'lucide-react';
import api from '../api';
import logo from '../assets/logo.png';
import user from '../assets/user.png';

const Dashboard = ({ username, onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [studentData, setStudentData] = useState({
    photo: user,
    carnet: 'Cargando...',
    name: 'CARGANDO INFORMACIÓN...',
    career: 'CARGANDO...'
  });

  const menuItems = [
    { id: 1, name: 'Inscripción', icon: PenTool },
    { id: 2, name: 'Preinscripción', icon: Printer },
    { id: 3, name: 'Notas', icon: FileText },
    { id: 4, name: 'Expediente', icon: Archive },
    { id: 5, name: 'Pensum', icon: Grid },
    { id: 6, name: 'Horarios', icon: Clock },
    { id: 7, name: 'Calendario', icon: Calendar },
    { id: 8, name: 'Trámites', icon: Link },
    { id: 9, name: 'Pagos', icon: CreditCard },
    { id: 10, name: 'Talonario', icon: Wallet },
    { id: 11, name: 'Carnet', icon: User },
  ];

useEffect(() => {
  fetchStudentData();
}, []);

const fetchStudentData = async () => {
  try {
    const token = localStorage.getItem('access');
    
    if (!token) {
      console.error('No hay token de autenticación');
      return;
    }

    const response = await api.get('/api/estudiante/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Datos del estudiante:', response.data);
    
    const formattedData = {
      photo: user,
      carnet: response.data.carnetestudiante || 'N/A',
      name: `${response.data.nombresestudiante || ''} ${response.data.apellidosestudiante || ''}`.trim().toUpperCase() || 'NOMBRE NO DISPONIBLE',
      career: response.data.nombre_carrera?.toUpperCase() || 'SIN CARRERA ASIGNADA'
    };
    
    setStudentData(formattedData);
  } catch (err) {
    console.error('❌ Error al cargar datos:', err);
    
    setStudentData({
      photo: user,
      carnet: 'N/A',
      name: 'ERROR AL CARGAR DATOS',
      career: 'NO DISPONIBLE'
    });
  }
};

  const handleMenuItemClick = (itemId) => {
    if (itemId === 10) onNavigate('talonario');
    else if (itemId === 8) onNavigate('tramites');
    else if (itemId === 5) onNavigate('pensum');
    else if (itemId === 7) onNavigate('calendario');
    else if (itemId === 3) onNavigate('notas');
    else if (itemId === 4) onNavigate('expediente');
    else if (itemId === 6) onNavigate('horarios');
    else if (itemId === 2) onNavigate('preinscripcion');
    else if (itemId === 1) onNavigate('inscripcion');
    else if (itemId === 9) onNavigate('pagos');
    else if (itemId === 11) onNavigate('carnet');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="text-white shadow-lg" style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}>
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-700 transition-all"
            >
              <img src={user} alt="Foto de perfil" className="w-full h-full object-cover" />
            </button>
            <span className="font-semibold">{studentData.carnet}</span>

            {showProfileModal && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileModal(false)} />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-6 flex justify-center">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
                      <img src={user} alt="Foto de perfil" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="p-6 text-center space-y-3">
                    <h3 className="text-2xl font-bold text-gray-700">{studentData.carnet}</h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto"></div>
                    <p className="text-sm font-semibold text-gray-800 leading-tight">{studentData.name}</p>
                    <p className="text-xs text-gray-600 leading-tight pt-2">{studentData.career}</p>
                    <button
                      onClick={() => {
                        setShowProfileModal(false);
                        onNavigate('perfil');
                      }}
                      className="flex items-center justify-center gap-2 text-teal-600 hover:text-teal-700 font-medium text-sm mx-auto pt-4 transition-colors"
                    >
                      <Edit size={16} />
                      Más información
                    </button>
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

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-8">
        {/* Card principal EN ANCHO GRANDE */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Logo y título */}
          <div className="px-8 md:px-10 pt-10 pb-6 text-center">
            <div className="w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">DIASHMON UNIVERSITY</h1>
            <div className="w-24 h-0.5 bg-gray-300 mx-auto"></div>
          </div>

          {/* Grid de menú */}
          <div className="px-8 md:px-10 pb-10">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {menuItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleMenuItemClick(item.id)}
                    className="bg-gray-200 hover:bg-gray-300 rounded-xl p-6 flex flex-col items-center justify-center gap-3 transition-all hover:shadow-md group"
                  >
                    <div className="w-16 h-16 bg-gray-400 rounded-lg flex items-center justify-center group-hover:bg-gray-500 transition-colors">
                      <IconComponent size={32} className="text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </button>
                );
              })}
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

export default Dashboard;
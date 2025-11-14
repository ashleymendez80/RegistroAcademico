import React, { useState, useEffect } from 'react';
import { LogOut, User, Home, ChevronRight, Edit3, Check, X, Loader  } from 'lucide-react';
import api from '../api'; // Importamos la instancia de axios configurada
import logo from '../assets/logo.png';

const MiPerfil = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [student, setStudent] = useState({
    idestudiante: '',
    carnetestudiante: '',
    nombresestudiante: '',
    apellidosestudiante: '',
    nombre_carrera: '',
    correoestudiante: '',
    telefonoestudiante: '',
    nacimientoestudiante: '',
    direccionestudiante: '',
    generoestudiante: '',
    estadoestudiante: '',
  });

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('access');
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      const response = await api.get('/api/estudiante/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Datos del estudiante:', response.data);
      setStudent(response.data);
    } catch (err) {
      console.error('❌ Error al cargar datos:', err);
    
      if (err.response?.status === 404) {
        setError('Estudiante no encontrado');
      } else {
        setError('Error al cargar los datos del estudiante');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'telefonoestudiante') {
      const numbers = value.replace(/\D/g, ''); 
      let formatted = numbers;
      
      if (numbers.length > 4) {
        formatted = numbers.slice(0, 4) + '-' + numbers.slice(4, 8);
      }
      
      setStudent((prev) => ({ ...prev, [name]: formatted }));
    } 
    else if (name === 'direccionestudiante') {
      const allowedPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ0-9\s#.,/'\-]*$/;
      
      if (allowedPattern.test(value)) {
        setStudent((prev) => ({ ...prev, [name]: value }));
      }
    } 
    else {
      setStudent((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    // Validaciones
    if (!student.telefonoestudiante || student.telefonoestudiante.trim() === '') {
      alert('❌ El teléfono no puede estar vacío');
      return;
    }
    
    if (!student.direccionestudiante || student.direccionestudiante.trim() === '') {
      alert('❌ La dirección no puede estar vacía');
      return;
    }
    
    const phoneRegex = /^\d{4}-\d{4}$/;
    if (!phoneRegex.test(student.telefonoestudiante)) {
      alert('❌ El teléfono debe tener el formato 0000-0000');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem('access');

      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      const dataToUpdate = {
        telefonoestudiante: student.telefonoestudiante,
        direccionestudiante: student.direccionestudiante,
        nacimientoestudiante: student.nacimientoestudiante,
      };

      const response = await api.put('/api/estudiante/me', dataToUpdate, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Datos actualizados:', response.data);
      setStudent(response.data);
      setIsEditing(false);
      alert('Información actualizada correctamente ✅');
    } catch (err) {
      console.error('❌ Error al actualizar:', err);
      
      if (err.response?.data) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError('Error al actualizar la información');
      }
      
      alert('❌ Error al actualizar la información. Por favor intente nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchStudentData(); 
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatGender = (gender) => {
    return gender === 'M' ? 'Masculino' : gender === 'F' ? 'Femenino' : 'No especificado';
  };

  const fullNameRaw = `${student.nombresestudiante || ''} ${student.apellidosestudiante || ''}`.trim();

  const show = (v) => (loading ? '' : (v ?? ''));
  const showName = () => (loading ? '' : (fullNameRaw || ''));

  if (error && !student.idestudiante) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={fetchStudentData}
            className="w-full bg-[#2E6A72] hover:bg-[#25585E] text-white px-4 py-2 rounded-md"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header
        className="text-white shadow-lg"
        style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          {/* Perfil */}
          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-700 transition-all"
            >
              <User size={20} className="text-slate-700" />
            </button>

            <span className="font-semibold">{show(student.carnetestudiante)}</span>

            {showProfileModal && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileModal(false)} />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">{show(student.carnetestudiante)}</h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">{showName()}</p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            Cerrar sesión
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Logo */}
      <div className="container mx-auto px-6 pt-10">
        <div className="w-24 h-24 mx-auto">
          <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain mx-auto" />
        </div>
        <p className="text-center text-xs md:text-sm font-semibold text-gray-600 tracking-wide mt-3">
          DIASHMON UNIVERSITY
        </p>
      </div>

      {/* Main */}
      <main className="flex-1 container mx-auto px-6 py-8">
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
          <span className="text-gray-600">Mi perfil</span>
        </div>

        {/* Mensaje de error temporal */}
        {error && (
          <div className="max-w-[1400px] mx-auto mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Tarjeta principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-gray-700">Mi perfil</h2>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  disabled={saving}
                  className="flex items-center gap-2 text-white bg-[#2E6A72] hover:bg-[#25585E] px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                >
                  <Edit3 size={16} />
                  Editar información
                </button>
              )}
            </div>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Contenido */}
          <div className="px-8 md:px-10 pb-12">
            {/* Cuadro con separación del título */}
            <div className="mt-6 border border-gray-200 rounded-xl p-6 md:p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                {/* Columna izquierda */}
                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Estudiante</p>
                    <p className="text-lg font-semibold text-gray-800">{showName()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Carnet</p>
                    <p className="text-base font-semibold text-gray-800">
                      {show(student.carnetestudiante)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Carrera</p>
                    <p className="text-base font-semibold text-gray-800">
                      {show(student.nombre_carrera)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Correo estudiantil</p>
                    <p className="text-base font-semibold text-gray-800">
                      {show(student.correoestudiante)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Teléfono</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="telefonoestudiante"
                        value={student.telefonoestudiante || ''}
                        onChange={handleChange}
                        disabled={loading}
                        placeholder="0000-0000"
                        maxLength={9}
                        className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-gray-700 focus:ring-2 focus:ring-[#2E6A72] outline-none disabled:opacity-50"
                      />
                    ) : (
                      <p className="text-base font-semibold text-gray-800">
                        {show(student.telefonoestudiante)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Columna derecha */}
                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Fecha de nacimiento</p>
                    <p className="text-base font-semibold text-gray-800">
                      {loading ? '' : formatDate(student.nacimientoestudiante)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Dirección</p>
                    {isEditing ? (
                      <textarea
                        name="direccionestudiante"
                        value={student.direccionestudiante || ''}
                        onChange={handleChange}
                        rows={2}
                        disabled={loading}
                        className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-gray-700 focus:ring-2 focus:ring-[#2E6A72] outline-none resize-none disabled:opacity-50"
                      />
                    ) : (
                      <p className="text-base font-semibold text-gray-800">
                        {show(student.direccionestudiante)}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Género</p>
                    <p className="text-base font-semibold text-gray-800">
                      {loading ? '' : formatGender(student.generoestudiante)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Estado</p>
                    <p className="text-base font-semibold text-gray-800">
                      {show(student.estadoestudiante)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              {isEditing && (
                <div className="flex justify-end gap-3 mt-10">
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex items-center gap-2 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <X size={16} /> Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-[#2E6A72] hover:bg-[#25585E] text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader size={16} className="animate-spin" /> Guardando...
                      </>
                    ) : (
                      <>
                        <Check size={16} /> Guardar cambios
                      </>
                    )}
                  </button>
                </div>
              )}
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

export default MiPerfil;
import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import logo from '../assets/logo.png';
import axios from 'axios';

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username || !password) {
      alert('Por favor ingrese usuario y contraseña');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/login/', {
        username,
        password,
      });

      console.log("✅ Login correcto:", response.data);
      localStorage.clear();

      const { access, refresh, usuario } = response.data;

      localStorage.setItem('access', access);
      localStorage.setItem('refresh', refresh);
      localStorage.setItem('usuario', JSON.stringify(usuario));

      if (usuario.is_superuser || usuario.is_staff) {
        onLogin('__ADMIN__');
      } else {
        const idusuario = usuario.idusuario;

        const estudianteResponse = await axios.get(
          `http://127.0.0.1:8000/api/estudiante/${idusuario}/`,
          {
            headers: {
              Authorization: `Bearer ${access}`,
            },
          }
        );

        localStorage.setItem('estudiante', JSON.stringify(estudianteResponse.data));

        onLogin(usuario.username);
      }
    } catch (err) {
      console.error("❌ Error en login:", err);
      if (err.response?.data?.error) {
        alert(err.response.data.error);
      } else {
        alert("Error desconocido al iniciar sesión");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/src/assets/background_image.jpg)',
          filter: 'brightness(0.7)',
        }}
      />
      
      <div className="absolute inset-0 bg-black opacity-30" />

      <div className="relative z-10 bg-white bg-opacity-95 rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          INICIO DE SESIÓN
        </h1>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Usuario
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingrese su usuario"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contraseña"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all pr-12"
                onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg ${
              loading ? 'opacity-60' : 'hover:opacity-90'
            }`}
            style={{
              background: 'linear-gradient(to right, #374F59, #5B7680)',
            }}
          >
            {loading ? 'Ingresando...' : 'Acceder'}
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 mt-8 pt-6 border-t border-gray-200">
          <img
            src={logo}
            alt="Diashmon University Logo"
            className="w-12 h-12 object-contain"
          />
          <span className="text-gray-600 font-medium">Diashmon University</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

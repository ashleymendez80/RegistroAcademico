import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import Talonario from './components/Talonario';
import Tramites from './components/Tramites';
import Pensum from './components/Pensum';
import Calendario from './components/Calendario';
import Notas from './components/Notas';
import Expediente from './components/Expediente';
import Horarios from './components/Horarios';
import Preinscripcion from './components/Preinscripcion';
import MiPerfil from './components/MiPerfil';
import Inscripcion from './components/Inscripcion';
import Pagos from './components/Pagos';
import Carnet from './components/Carnet';

import AdminDashboard from './components/AdminDashboard';

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const storedUser = localStorage.getItem('usuario');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user.username);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = (username) => {
    setCurrentUser(username);
    setIsLoggedIn(true);

    if (username === '__ADMIN__') {
      setCurrentPage('admin');
    } else {
      setCurrentPage('dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setIsLoggedIn(false);
    setCurrentUser('');
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page) => setCurrentPage(page);

  const renderPage = () => {
    if (!isLoggedIn) return <LoginPage onLogin={handleLogin} />;

    if (currentPage === 'admin') {
      return (
        <AdminDashboard
          onLogout={handleLogout}
        />
      );
    }

    switch (currentPage) {
      case 'dashboard':
      case 'inicio':
        return (
          <Dashboard
            username={currentUser}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'talonario':
        return (
          <Talonario
            username={currentUser}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'tramites':
        return (
          <Tramites
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'pensum':
        return (
          <Pensum
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'calendario':
        return (
          <Calendario
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'notas':
        return (
          <Notas
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'expediente':
        return (
          <Expediente
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'horarios':
        return (
          <Horarios
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'preinscripcion':
        return (
          <Preinscripcion
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'perfil':
        return (
          <MiPerfil
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'inscripcion':
        return (
          <Inscripcion
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'pagos':
        return (
          <Pagos
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      case 'carnet':
        return (
          <Carnet
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
      default:
        return (
          <Dashboard
            username={currentUser}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return <>{renderPage()}</>;
};

export default App;

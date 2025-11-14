import React, { useState, useEffect } from "react";
import {
  LogOut,
  User,
  PlusCircle,
  Edit3,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Download,
} from "lucide-react";
import api from "../api";
import logo from "../assets/logo.png";
import {
  generarPDFUltimosLogins,
  generarPDFUsuariosActivos,
  generarPDFUsuariosInactivos,
  generarPDFPersonalInterno,
} from "../helpers/reportesPdfHelper";

const AdminDashboard = ({ onLogout }) => {
 
  const dummyUser = {
    IdUsuario: 1,
    Username: "admin.demo",
    Estado: "Activo",
    is_active: true,
    is_staff: true,
    is_superuser: true,
    last_login: "2025-10-31T14:22:00",
    date_joined: "2025-10-15T09:00:00",
  };


  const [users, setUsers] = useState([]); 
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null); 

  const [formData, setFormData] = useState({
    Username: "",
    Password: "",
    Estado: "Activo",
    is_active: true,
    is_staff: false,
    is_superuser: false,
  });

 
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem("access");

      const res = await api.get("/api/usuarios/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const mappedUsers = res.data.map((u) => ({
        IdUsuario: Number(u.idusuario),
        Username: u.username,
        Estado: u.estado,
        is_active: u.is_active,
        is_staff: u.is_staff,
        is_superuser: u.is_superuser,
        last_login: u.last_login,
        date_joined: u.date_joined,
      }));

      mappedUsers.sort((a, b) => a.IdUsuario - b.IdUsuario);
      setUsers(mappedUsers);
    } catch (err) {
      console.error("Error cargando usuarios", err);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };


  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      Username: "",
      Password: "",
      Estado: "Activo",
      is_active: true,
      is_staff: false,
      is_superuser: false,
    });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      Username: user.Username || "",
      Password: "", 
      Estado: user.Estado || "Activo",
      is_active: user.is_active ?? true,
      is_staff: user.is_staff ?? false,
      is_superuser: user.is_superuser ?? false,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };


  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("access");

      let payload = {
        username: formData.Username,
        estado: formData.Estado,
        is_active: formData.is_active,
        is_staff: formData.is_staff,
        is_superuser: formData.is_superuser,
        ...(formData.Password && { password: formData.Password }),
      };

      if (editingUser) {
        await api.put(`/api/usuarios/${editingUser.IdUsuario}/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await api.post("/api/usuarios/", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      closeModal();
      fetchUsers(); 
    } catch (err) {
      console.error("Error guardando usuario", err);
    }
  };

 
  const totalActivos = users.filter((u) => u.is_active).length;
  const totalInactivos = users.filter((u) => !u.is_active).length;
  const totalStaff = users.filter((u) => u.is_staff).length;

  const ultimosLogins = [...users]
    .filter((u) => u.last_login)
    .sort((a, b) => new Date(b.last_login) - new Date(a.last_login))
    .slice(0, 5);

  const recienCreados = [...users]
    .sort((a, b) => new Date(b.date_joined) - new Date(a.date_joined))
    .slice(0, 5);

  const handleGenerateReport = (tipo) => {
    switch (tipo) {
      case "logins":
        generarPDFUltimosLogins(users);
        break;
      case "activos":
        generarPDFUsuariosActivos(users);
        break;
      case "inactivos":
        generarPDFUsuariosInactivos(users);
        break;
      case "staff":
        generarPDFPersonalInterno(users);
        break;
      default:
        console.log("Tipo de reporte no reconocido:", tipo);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* HEADER */}
      <header
        className="text-white shadow-lg"
        style={{ background: "linear-gradient(to right, #374F59, #5B7680)" }}
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden ring-2 ring-white">
              <img
                src={logo}
                alt="Logo"
                className="w-full h-full object-contain p-1"
              />
            </div>
            <div className="text-left leading-tight">
              <div className="font-semibold text-sm">Panel Administrador</div>
              <div className="text-xs text-gray-200">
                Gestión de usuarios del sistema
              </div>
            </div>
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

      {/* CONTENIDO */}
      <main className="flex-1 container mx-auto px-6 py-8 max-w-[1400px] w-full space-y-8">
        {/* ========================== */}
        {/* CARD: CRUD USUARIOS */}
        {/* ========================== */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Encabezado CRUD */}
          <div className="px-8 pt-8 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <User size={22} className="text-slate-600" />
                Usuarios del sistema
              </h2>
              <p className="text-sm text-gray-500">
                Crea, edita y activa/desactiva cuentas
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 bg-slate-700 text-white px-4 py-2 rounded-xl hover:bg-slate-800 transition-colors font-medium shadow-sm"
            >
              <PlusCircle size={18} />
              Nuevo usuario
            </button>
          </div>

          {/* Tabla usuarios */}
          <div className="px-8 pb-8 overflow-x-auto">
            <table className="min-w-full text-sm text-left border border-gray-200 rounded-xl overflow-hidden">
              <thead className="bg-gray-100 text-gray-700 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 border-b border-gray-200">ID</th>
                  <th className="px-4 py-3 border-b border-gray-200">
                    Username
                  </th>
                  <th className="px-4 py-3 border-b border-gray-200">Estado</th>
                  <th className="px-4 py-3 border-b border-gray-200">Activo</th>
                  <th className="px-4 py-3 border-b border-gray-200">
                    Personal Interno
                  </th>
                  <th className="px-4 py-3 border-b border-gray-200">Admin</th>
                  <th className="px-4 py-3 border-b border-gray-200">
                    Último login
                  </th>
                  <th className="px-4 py-3 border-b border-gray-200">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                {loadingUsers ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-4 py-6 text-center text-gray-500 italic"
                    >
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-4 py-6 text-center text-gray-500 italic"
                    >
                      No hay usuarios registrados
                    </td>
                  </tr>
                ) : (
                  [...users]
                    .sort((a, b) => {
                      const idA = Number(a.IdUsuario) || 0;
                      const idB = Number(b.IdUsuario) || 0;
                      return idA - idB;
                    })
                    .map((u) => (
                      <tr
                        key={u.IdUsuario}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 border-b border-gray-200">
                          {u.IdUsuario}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200 font-medium">
                          {u.Username}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200">
                          <span
                            className={`px-2 py-1 text-[11px] font-semibold rounded-lg ${
                              u.Estado === "Activo"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {u.Estado || "—"}
                          </span>
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200">
                          {u.is_active ? (
                            <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                              <CheckCircle size={14} />
                              Sí
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                              <XCircle size={14} />
                              No
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200">
                          {u.is_staff ? (
                            <span className="flex items-center gap-1 text-indigo-600 text-xs font-medium">
                              <Shield size={14} />
                              Staff
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500">—</span>
                          )}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200">
                          {u.is_superuser ? (
                            <span className="text-[11px] font-semibold bg-slate-800 text-white px-2 py-1 rounded-lg">
                              SUPERUSER
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500">—</span>
                          )}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200 text-xs text-gray-600">
                          {u.last_login
                            ? new Date(u.last_login).toLocaleString()
                            : "—"}
                        </td>

                        <td className="px-4 py-3 border-b border-gray-200">
                          <div className="flex items-center gap-3">
                            <button
                              className="text-slate-600 hover:text-slate-800 transition-colors"
                              title="Editar"
                              onClick={() => openEditModal(u)}
                            >
                              <Edit3 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================== */}
        {/* CARD: REPORTES */}
        {/* ========================== */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* encabezado reportes */}
          <div className="px-8 pt-8 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <FileText size={22} className="text-slate-600" />
                Reportes rápidos
              </h2>
              <p className="text-sm text-gray-500">
                Métricas importantes y descargas administrativas
              </p>
            </div>
            {/* Botones de reportes */}
            <div className="flex items-center gap-3 flex-nowrap overflow-x-auto justify-start pl-2">
              <button
                onClick={() => handleGenerateReport("logins")}
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 
               text-sm font-medium rounded-xl px-4 py-2 transition-all flex-shrink-0"
              >
                <Clock size={16} />
                Últimos inicios de sesión
                <Download size={16} />
              </button>

              <button
                onClick={() => handleGenerateReport("activos")}
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 
               text-sm font-medium rounded-xl px-4 py-2 transition-all flex-shrink-0"
              >
                <CheckCircle size={16} />
                Usuarios activos
                <Download size={16} />
              </button>

              <button
                onClick={() => handleGenerateReport("inactivos")}
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 
               text-sm font-medium rounded-xl px-4 py-2 transition-all flex-shrink-0"
              >
                <XCircle size={16} />
                Usuarios inactivos
                <Download size={16} />
              </button>

              <button
                onClick={() => handleGenerateReport("staff")}
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 
               text-sm font-medium rounded-xl px-4 py-2 transition-all flex-shrink-0"
              >
                <Shield size={16} />
                Personal interno
                <Download size={16} />
              </button>
            </div>
          </div>

          {/* métricas + vistas rápidas */}
          <div className="px-8 pb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* métricas resumen */}
            <div className="bg-gray-50 rounded-xl p-5 shadow-inner border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-4">
                Resumen general
              </h3>
              <ul className="text-sm text-gray-700 space-y-3">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600" />
                    Activos
                  </span>
                  <span className="font-bold text-gray-900">
                    {totalActivos}
                  </span>
                </li>

                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <XCircle size={16} className="text-red-600" />
                    Inactivos
                  </span>
                  <span className="font-bold text-gray-900">
                    {totalInactivos}
                  </span>
                </li>

                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Shield size={16} className="text-indigo-600" />
                    Staff
                  </span>
                  <span className="font-bold text-gray-900">{totalStaff}</span>
                </li>
              </ul>
            </div>

            {/* últimos logins */}
            <div className="bg-gray-50 rounded-xl p-5 shadow-inner border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                <Clock size={16} className="text-slate-600" />
                Últimos inicios de sesión
              </h3>
              <div className="space-y-3 text-sm text-gray-700 max-h-48 overflow-y-auto pr-2">
                {ultimosLogins.length === 0 ? (
                  <div className="text-gray-500 italic text-xs">
                    Sin actividad reciente
                  </div>
                ) : (
                  ultimosLogins.map((u) => (
                    <div
                      key={u.IdUsuario}
                      className="flex items-start justify-between"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800">
                          {u.Username}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          ID #{u.IdUsuario}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-600 text-right leading-tight">
                        {new Date(u.last_login).toLocaleDateString()} <br />
                        {new Date(u.last_login).toLocaleTimeString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* cuentas nuevas */}
            <div className="bg-gray-50 rounded-xl p-5 shadow-inner border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                <FileText size={16} className="text-slate-600" />
                Cuentas creadas recientemente
              </h3>
              <div className="space-y-3 text-sm text-gray-700 max-h-48 overflow-y-auto pr-2">
                {recienCreados.length === 0 ? (
                  <div className="text-gray-500 italic text-xs">
                    Sin registros
                  </div>
                ) : (
                  recienCreados.map((u) => (
                    <div
                      key={u.IdUsuario}
                      className="flex items-start justify-between"
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800">
                          {u.Username}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          Estado: {u.Estado}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-600 text-right leading-tight">
                        {u.date_joined
                          ? new Date(u.date_joined).toLocaleDateString()
                          : "—"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer
        className="text-white py-6"
        style={{ backgroundColor: "#28383E" }}
      >
        <div className="container mx-auto px-6 flex justify-between items-center max-w-[1400px]">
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
          <span className="text-sm">Panel Administrativo</span>
        </div>
      </footer>

      {/* ========================== */}
      {/* MODAL CREAR / EDITAR USUARIO */}
      {/* ========================== */}
      {showModal && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={closeModal}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-slate-700 to-slate-600 text-white flex items-center justify-between">
                <div className="font-semibold text-lg flex items-center gap-2">
                  <User size={20} />
                  {editingUser ? "Editar usuario" : "Nuevo usuario"}
                </div>
                <button
                  onClick={closeModal}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="p-6 space-y-4">
                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={formData.Username}
                    onChange={(e) =>
                      setFormData({ ...formData, Username: e.target.value })
                    }
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password{" "}
                    {editingUser && (
                      <span className="text-gray-400 text-xs font-normal">
                        (dejar vacío para no cambiar)
                      </span>
                    )}
                  </label>
                  <input
                    type="password"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={formData.Password}
                    onChange={(e) =>
                      setFormData({ ...formData, Password: e.target.value })
                    }
                    placeholder={editingUser ? "********" : ""}
                    {...(!editingUser ? { required: true } : {})}
                  />
                </div>

                {/* Estado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-500"
                    value={formData.Estado}
                    onChange={(e) =>
                      setFormData({ ...formData, Estado: e.target.value })
                    }
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>

                {/* switches */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <label className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 p-3 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_active: e.target.checked,
                        })
                      }
                    />
                    <span>
                      <span className="font-medium text-gray-800">Activo</span>
                      <br />
                      <span className="text-xs text-gray-500">
                        Puede iniciar sesión
                      </span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 p-3 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={formData.is_staff}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_staff: e.target.checked,
                        })
                      }
                    />
                    <span>
                      <span className="font-medium text-gray-800">Staff</span>
                      <br />
                      <span className="text-xs text-gray-500">
                        Acceso interno
                      </span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 p-3 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={formData.is_superuser}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_superuser: e.target.checked,
                        })
                      }
                    />
                    <span>
                      <span className="font-medium text-gray-800">
                        Superuser
                      </span>
                      <br />
                      <span className="text-xs text-gray-500">
                        Control total
                      </span>
                    </span>
                  </label>
                </div>

                {/* Botones guardar / cancelar */}
                <div className="pt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-700 text-white hover:bg-slate-800 transition-colors"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

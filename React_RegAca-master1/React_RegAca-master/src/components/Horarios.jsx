import React, { useMemo, useState, useEffect } from "react";
import {
  LogOut,
  User,
  Home,
  ChevronRight,
  Eye,
  Download,
  X,
  Clock,
} from "lucide-react";
import api from "../api";
import logo from "../assets/logo.png";
import { generarPDFHorario } from "../helpers/horariosPdfHelper";

const ModalSecciones = ({ open, onClose, materia }) => {
  if (!open || !materia) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[min(1100px,95vw)] p-6 md:p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-gray-800">
            <Clock />
            <h3 className="text-xl md:text-2xl font-semibold">
              {materia.nombre}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X />
          </button>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          {materia.secciones?.length ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-lg font-bold text-gray-700">
                    Secciones disponibles
                  </th>
                  <th className="px-6 py-4 text-center text-lg font-bold text-gray-700">
                    Días
                  </th>
                  <th className="px-6 py-4 text-center text-lg font-bold text-gray-700">
                    Horario
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {materia.secciones.map((s, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-6 text-gray-700 font-medium">
                      {s.nombre}
                    </td>
                    <td className="px-6 py-6 text-center text-gray-700">
                      <div className="flex items-center gap-2 justify-center">
                        {s.dias.map((d, j) => (
                          <span key={j} className="text-lg">
                            {d}
                            {j === 0 && s.dias.length > 1 ? "  –  " : ""}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-center text-gray-700">
                      <div className="flex items-center gap-6 justify-center">
                        {s.bloques.map((b, k) => (
                          <span key={k} className="text-lg">
                            {b}
                            {k === 0 && s.bloques.length > 1 ? "  -  " : ""}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center text-gray-600 py-10">
              No hay secciones disponibles por el momento.
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

const Horarios = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [student, setStudent] = useState({
    carnet: "",
    name: "",
  });

  const [MATERIAS, setMATERIAS] = useState([]);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("access");
        if (!token) {
          throw new Error("No hay token de autenticación");
        }

        const response = await api.get("/api/estudiante/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const estudianteData = response.data;
        setStudent({
          carnet: estudianteData.carnetestudiante || "",
          name: `${estudianteData.nombresestudiante} ${estudianteData.apellidosestudiante}`.trim(),
        });

        localStorage.setItem("estudiante", JSON.stringify(estudianteData));
      } catch (err) {
        console.error("❌ Error al cargar datos del estudiante:", err);
        setError("Error al cargar los datos del estudiante");
      }
    };

    fetchStudentData();
  }, []);

  useEffect(() => {
    const fetchAsignaciones = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("access");
        if (!token) {
          throw new Error("No hay token de autenticación");
        }

        const response = await api.get("/api/horarios/", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const materiasMap = {};
        response.data.forEach((asignacion) => {
          const cursoId = asignacion.idasignacioncurso;
          const nombreCurso = asignacion.nombre_curso;
          const ciclo = asignacion.nombre_ciclo;

          if (!materiasMap[nombreCurso]) {
            materiasMap[nombreCurso] = {
              id: cursoId,
              nombre: nombreCurso,
              ciclo: ciclo,
              secciones: [],
            };
          }

          materiasMap[nombreCurso].secciones.push({
            nombre: `Sección ${asignacion.seccion}`,
            dias: asignacion.dias.split(" - "),
            bloques: asignacion.horas.split(" - "),
          });
        });

        const materiasArray = Object.values(materiasMap);
        setMATERIAS(materiasArray);
      } catch (err) {
        console.error("❌ Error al cargar asignaciones:", err);
        setError("Error al cargar los horarios");
      } finally {
        setLoading(false);
      }
    };

    fetchAsignaciones();
  }, []);

  const materias = useMemo(() => {
    if (!query.trim()) return MATERIAS;
    const q = query.toLowerCase();
    return MATERIAS.filter((m) => m.nombre.toLowerCase().includes(q));
  }, [query, MATERIAS]);

  const abrirModal = (m) => {
    setSelected(m);
    setOpen(true);
  };

  if (error && MATERIAS.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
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
            <span className="font-semibold">{student.carnet}</span>

            {showProfileModal && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProfileModal(false)}
                />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">
                      {student.carnet}
                    </h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {student.name}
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
        {/* Logo + universidad  (fuera de la tarjeta) */}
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

        {/* Breadcrumb  alineado con la tarjeta */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button
            onClick={() => onNavigate("dashboard")}
            className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Horarios</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Horarios</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Filtro / buscador */}
          <div className="px-8 md:px-10 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <p className="text-sm text-gray-600">
              Selecciona una materia para ver sus secciones disponibles.
            </p>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar materia..."
              className="w-full md:w-80 px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>

          {/* Tabla de materias */}
          <div className="px-8 md:px-10 pb-10">
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">
                      Nombre de la materia
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">
                      Ciclo
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    // 🔹 Filas "skeleton" mientras carga
                    <>
                      {[1, 2, 3, 4].map((i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto"></div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="h-4 bg-gray-200 rounded w-1/4 mx-auto"></div>
                          </td>
                        </tr>
                      ))}
                    </>
                  ) : materias.length > 0 ? (
                    materias.map((m) => (
                      <tr
                        key={m.id}
                        className="hover:bg-gray-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 text-gray-700 text-sm uppercase">
                          {m.nombre}
                        </td>
                        <td className="px-6 py-4 text-center text-gray-700">
                          {m.ciclo}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => abrirModal(m)}
                              className="flex items-center gap-2 bg-[#2E6A72] hover:bg-[#25585E] text-white text-xs font-semibold px-3 py-2 rounded-md transition-colors"
                            >
                              <Eye size={16} /> Ver
                            </button>
                            <button
                              onClick={() => {
                                const estudianteData = JSON.parse(
                                  localStorage.getItem("estudiante")
                                );
                                generarPDFHorario(m, estudianteData);
                              }}
                              className="bg-blue-700 hover:bg-blue-800 text-white p-2 rounded-md"
                              title="Descargar horario"
                            >
                              <Download size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="3"
                        className="text-center py-12 text-gray-600 font-medium"
                      >
                        No se encontraron materias
                        {query
                          ? " que coincidan con tu búsqueda"
                          : " disponibles"}
                        .
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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

      <ModalSecciones
        open={open}
        onClose={() => setOpen(false)}
        materia={selected}
      />
    </div>
  );
};

export default Horarios;

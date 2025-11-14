import React, { useEffect, useRef, useState } from "react";
import {
  LogOut,
  User,
  Home,
  ChevronRight,
  Camera,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import api from "../api";
import logo from "../assets/logo.png";

const STORAGE_KEYS = {
  confirmed: "carnet_solicitud_confirmada",
  entrega: "carnet_fecha_entrega",
  photo: "carnet_foto_base64",
};

const Carnet = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef(null);

  const [entrega, setEntrega] = useState(""); // vacío al inicio
  const [showTopNotice, setShowTopNotice] = useState(false); //ahora inicia oculto
  const [solicitudConfirmada, setSolicitudConfirmada] = useState(false);

 
  const formatFechaLargaES = (date) =>
    date.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const calcularEntregaMas8Dias = () => {
    const d = new Date();
    d.setDate(d.getDate() + 8);
    return formatFechaLargaES(d);
  };

  const fullName = (s) =>
    [s?.nombresestudiante, s?.apellidosestudiante].filter(Boolean).join(" ") ||
    "Nombre no disponible";

  const show = (v) => (loading ? "" : v ?? "");
  const showName = (s) => (loading ? "" : fullName(s) || "");

  useEffect(() => {
    const fetchStudent = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("access");
        if (!token) throw new Error("No hay token de autenticación");

        const res = await api.get("/api/estudiante/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        setStudent(res.data);
      } catch (err) {
        console.error("❌ Error al cargar datos:", err);
        if (err.response?.status === 404) setError("Estudiante no encontrado.");
        else setError("Error al cargar los datos del estudiante.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, []);

 
  useEffect(() => {
    const persistedConfirmed = localStorage.getItem(STORAGE_KEYS.confirmed);
    const persistedEntrega = localStorage.getItem(STORAGE_KEYS.entrega);
    const persistedPhoto = localStorage.getItem(STORAGE_KEYS.photo);

    const isConfirmed = persistedConfirmed === "true";
    if (isConfirmed) {
      setSolicitudConfirmada(true);
      setShowTopNotice(true); 
    }
    if (persistedEntrega) setEntrega(persistedEntrega);
    if (persistedPhoto) setPhoto(persistedPhoto);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.confirmed, String(solicitudConfirmada));
  }, [solicitudConfirmada]);

  useEffect(() => {
    if (entrega) {
      localStorage.setItem(STORAGE_KEYS.entrega, entrega);
    } else {
      localStorage.removeItem(STORAGE_KEYS.entrega);
    }
  }, [entrega]);

  useEffect(() => {
    if (photo) {
      localStorage.setItem(STORAGE_KEYS.photo, photo);
    } else {
      localStorage.removeItem(STORAGE_KEYS.photo);
    }
  }, [photo]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;

    const isImage = /^image\//.test(f.type);
    if (!isImage) {
      setPhoto(null);
      setPhotoError("Formato no válido. Sube una imagen (JPG/PNG).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhoto(ev.target.result); 
      setPhotoError("");
    };
    reader.readAsDataURL(f);
  };

  const confirmarSolicitud = () => {
    if (!photo) {
      setPhotoError(
        "Por favor, sube una foto tipo carnet antes de confirmar la solicitud."
      );
      return;
    }

    const fecha = calcularEntregaMas8Dias();
    setEntrega(fecha);
    setPhotoError("");
    setSolicitudConfirmada(true); 
    setShowTopNotice(true); 

    alert("Solicitud de emisión de carnet enviada correctamente ✅");
  };

  if (error && !student) {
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
            <span className="font-semibold">
              {student?.carnetestudiante || "N/A"}
            </span>

            {showProfileModal && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProfileModal(false)}
                />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">
                      {student?.carnetestudiante}
                    </h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {fullName(student)}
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
        {/* Logo + U */}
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

        {/* Breadcrumb */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button
            onClick={() => onNavigate("dashboard")}
            className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Carnet</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Carnet</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Contenido */}
          <div className="px-8 md:px-10 pb-12">
            <div className="border border-gray-200 rounded-xl p-6 md:p-8">
              {/* Aviso superior — SOLO después de confirmar */}
              {showTopNotice && (
                <div className="bg-gray-200 rounded-md px-4 py-3 text-sm text-gray-700 mb-6">
                  Para retirar su carnet acercarse a Registro Académico en
                  horario: Lunes a Viernes de 8:00 – 11:30 a.m. y de 1:30 a 5:00
                  p.m. y Sábados de 8:00 – 11:30 a.m. en la fecha de entrega
                  establecida.
                </div>
              )}

              {/* Datos + foto */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr,320px] gap-6 items-start">
                {/* Datos */}
                <div className="space-y-4">
                  {/* Mensaje de validación foto */}
                  {photoError && (
                    <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-300 text-yellow-800 px-4 py-3 rounded-md">
                      <AlertTriangle className="mt-0.5" size={18} />
                      <span className="text-sm">{photoError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-[160px,1fr] gap-x-4 gap-y-3 text-sm">
                    <span className="text-gray-600 font-semibold">Carnet</span>
                    <span className="text-gray-800">
                      {show(student?.carnetestudiante)}
                    </span>

                    <span className="text-gray-600 font-semibold">
                      Estudiante
                    </span>
                    <span className="text-gray-800">{showName(student)}</span>

                    <span className="text-gray-600 font-semibold">Email</span>
                    <span className="text-gray-800">
                      {show(student?.correoestudiante)}
                    </span>

                    <span className="text-gray-600 font-semibold">
                      Teléfono
                    </span>
                    <span className="text-gray-800">
                      {show(student?.telefonoestudiante)}
                    </span>

                    <span className="text-gray-600 font-semibold">
                      Fecha de entrega
                    </span>
                    <span className="text-gray-800">
                      {loading ? "" : entrega || ""}
                    </span>
                  </div>

                  <button
                    onClick={confirmarSolicitud}
                    disabled={solicitudConfirmada}
                    className="inline-flex items-center gap-2 bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-md"
                  >
                    <CheckCircle2 size={16} />
                    {solicitudConfirmada
                      ? "Solicitud confirmada"
                      : "Confirmar solicitud"}
                  </button>

                  {/* Comprobante (tras confirmar) */}
                  {solicitudConfirmada && photo && (
                    <div className="mt-6">
                      <div className="rounded-md border border-gray-200 p-3 max-w-xs">
                        <img
                          src={photo}
                          alt="Foto para carnet"
                          className="w-full h-auto object-cover rounded"
                        />
                        <p className="mt-2 text-xs text-gray-500"></p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Foto / subida (panel lateral) — se oculta al confirmar */}
                {!solicitudConfirmada && (
                  <div className="rounded-lg border border-gray-200 p-3 flex flex-col items-center">
                    <div className="w-full aspect-[4/5] rounded-md bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden mb-3">
                      {photo ? (
                        <img
                          src={photo}
                          alt="Foto para carnet"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center text-gray-500 select-none">
                          <div className="mx-auto w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center mb-3">
                            <User size={42} className="text-gray-600" />
                          </div>
                          <p className="text-sm">Sin imagen</p>
                        </div>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFile}
                    />

                    <button
                      onClick={handleUploadClick}
                      className="inline-flex items-center gap-2 bg-[#2E6A72] hover:bg-[#25585E] text-white text-sm font-medium px-4 py-2 rounded-md"
                    >
                      <Camera size={16} />
                      Subir imagen
                    </button>

                    <p className="text-xs text-gray-500 mt-2 text-center">
                      Sugerido: JPG/PNG, proporción 4:5, fondo claro.
                    </p>
                  </div>
                )}
              </div>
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

export default Carnet;

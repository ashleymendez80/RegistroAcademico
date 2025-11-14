// src/pages/Pagos.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  LogOut, User, Home, ChevronRight, Printer, Eye, CreditCard, Receipt, Download, X
} from 'lucide-react';
import logo from '../assets/logo.png';
import { generarBoletaCuota, generarComprobantePago } from '../helpers/pagosPdfHelper';

const BTN_TAB = 'px-4 py-2 rounded-md text-sm font-semibold transition-colors';
const PILL = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
const API = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

const money = (n) =>
  new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(Number(n || 0));

const Pagos = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tab, setTab] = useState('cuotas');
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [detalleItem, setDetalleItem] = useState(null);
  const [step, setStep] = useState('main');

  const [student, setStudent] = useState({
    id: null,
    carnet: '',
    nombre: '',
    carrera: '',
    carreraCodigo: '',
  });

  const [cuotas, setCuotas] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [loadingCuotas, setLoadingCuotas] = useState(false);
  const [loadingAlumno, setLoadingAlumno] = useState(true);

  
  const [payForm, setPayForm] = useState({
    owner: '',
    card: '',
    cvv: '',
    expMonth: '',
    expYear: '',
  });
  const [payErrors, setPayErrors] = useState({});

  useEffect(() => {
    if (student?.nombre) {
      setPayForm((p) => ({ ...p, owner: student.nombre }));
    }
  }, [student.nombre]);

  const authHeaders = () => {
    const access = localStorage.getItem('access');
    return access ? { Authorization: `Bearer ${access}` } : {};
  };

  useEffect(() => {
    (async () => {
      try {
        setLoadingAlumno(true);
        const r = await fetch(`${API}/api/estudiante/me`, { headers: { ...authHeaders() } });
        if (!r.ok) throw new Error('No autorizado');
        const s = await r.json();

        const nombre = [s?.nombresestudiante, s?.apellidosestudiante].filter(Boolean).join(' ').trim();
        setStudent({
          id: s?.idestudiante ?? null,
          carnet: s?.carnetestudiante ?? '',
          nombre,
          carrera: s?.nombre_carrera ?? '—',
          carreraCodigo: s?.codigo_carrera ?? '',
        });
      } catch (e) {
        console.error('estudiante/me:', e);
        setStudent((prev) => ({ ...prev, id: null }));
      } finally {
        setLoadingAlumno(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!student.id) return;

    const loadCuotas = async () => {
      setLoadingCuotas(true);
      try {
        const r = await fetch(`${API}/api/pagos/cuotas?estudiante_id=${student.id}`);
        const data = await r.json();
        setCuotas(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('cuotas error:', e);
        setCuotas([]);
      } finally {
        setLoadingCuotas(false);
      }
    };

    const loadHistorial = async () => {
      try {
        const r = await fetch(`${API}/api/pagos/historial?estudiante_id=${student.id}`);
        const data = await r.json();
        setHistorial(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('historial error:', e);
        setHistorial([]);
      }
    };

    loadCuotas();
    loadHistorial();
  }, [student.id]);

  const abrirDetalle = (item) => {
    setDetalleItem({ tipo: 'cuota', ...item });
    setDetalleOpen(true);
  };
  const cerrarDetalle = () => {
    setDetalleOpen(false);
    setDetalleItem(null);
  };
  const irAPagar = () => {
    setStep('pago');
    setDetalleOpen(false);
  };

 
  const validatePayForm = (form) => {
    const errors = {};

    if (!form.owner?.trim()) {
      errors.owner = 'El nombre es obligatorio.';
    } else if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/.test(form.owner.trim())) {
      errors.owner = 'Solo se permiten letras y espacios.';
    }

    if (!form.card) {
      errors.card = 'El número de tarjeta es obligatorio.';
    } else if (!/^\d{16}$/.test(form.card)) {
      errors.card = 'La tarjeta debe tener exactamente 16 dígitos.';
    }

    if (!form.cvv) {
      errors.cvv = 'El CVV es obligatorio.';
    } else if (!/^\d{3}$/.test(form.cvv)) {
      errors.cvv = 'El CVV debe tener 3 dígitos.';
    }

    if (!form.expMonth || !form.expYear) {
      errors.exp = 'Selecciona mes y año.';
    } else {
      const now = new Date();
      const currentMonth = now.getMonth() + 1; // 1-12
      const currentYear = now.getFullYear();

      const m = Number(form.expMonth);
      const y = Number(form.expYear);

      if (y < currentYear || (y === currentYear && m < currentMonth)) {
        errors.exp = 'La tarjeta está vencida.';
      }
    }

    return errors;
  };

  const confirmarPago = async (e) => {
    e.preventDefault();
    if (!detalleItem?.idpago) return;

    const errors = validatePayForm(payForm);
    setPayErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const r = await fetch(`${API}/api/pagos/${detalleItem.idpago}/pagar`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 2 }) 
      });
      if (!r.ok) {
        const t = await r.text();
        throw new Error(t || 'No se pudo procesar el pago');
      }

      const [rcu, rhis] = await Promise.all([
        fetch(`${API}/api/pagos/cuotas?estudiante_id=${student.id}`).then(x => x.json()).catch(() => []),
        fetch(`${API}/api/pagos/historial?estudiante_id=${student.id}`).then(x => x.json()).catch(() => []),
      ]);
      setCuotas(Array.isArray(rcu) ? rcu : []);
      setHistorial(Array.isArray(rhis) ? rhis : []);

      setPayForm({
        owner: student.nombre || '',
        card: '',
        cvv: '',
        expMonth: '',
        expYear: '',
      });
      setPayErrors({});

      setStep('main');
      setTab('historial');
      alert('Pago procesado correctamente ✅');
    } catch (err) {
      console.error(err);
      alert('Ocurrió un error procesando el pago');
    }
  };

  const imprimirCuota = async (cuota) => {
    try {
      await generarBoletaCuota({
        logoSrc: logo,
        student,
        cuota,
      });
    } catch (e) {
      console.error(e);
      alert('No se pudo generar la boleta.');
    }
  };

  const imprimirComprobante = async (h) => {
    try {
      await generarComprobantePago({
        logoSrc: logo,
        student,
        pago: h,
      });
    } catch (e) {
      console.error(e);
      alert('No se pudo generar el comprobante.');
    }
  };

  const ChipEstado = ({ estado }) => {
    const isOk = estado === 'Cancelado';
    return (
      <span className={`${PILL} ${isOk ? 'bg-gray-300 text-gray-800' : 'bg-teal-600/20 text-teal-700'}`}>
        {estado}
      </span>
    );
  };

  const historialUi = useMemo(() => {
    return historial.map(h => ({
      fecha: h.fecha,
      tipo: h.tipopago || 'Cuota',
      concepto: `Pago de ${h.clase || 'Cuota'} del ciclo ${h.ciclo || ''}`.trim(),
      ref: String(h.idpago).padStart(12, '0'),
      aut: (1000000 + (h.idpago % 9000000)).toString(),
      monto: Number(h.monto || 0),
      idpago: h.idpago,
      ciclo: h.ciclo,
      clase: h.clase,
    }));
  }, [historial]);

  const carnetPretty = (student.carnet || '').replace('-', '');

 
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }).map((_, i) => currentYear + i);
  const months = [
    { value: '01', label: '01 - Enero' },
    { value: '02', label: '02 - Febrero' },
    { value: '03', label: '03 - Marzo' },
    { value: '04', label: '04 - Abril' },
    { value: '05', label: '05 - Mayo' },
    { value: '06', label: '06 - Junio' },
    { value: '07', label: '07 - Julio' },
    { value: '08', label: '08 - Agosto' },
    { value: '09', label: '09 - Septiembre' },
    { value: '10', label: '10 - Octubre' },
    { value: '11', label: '11 - Noviembre' },
    { value: '12', label: '12 - Diciembre' },
  ];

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
            <span className="font-semibold">{carnetPretty || '—'}</span>

            {showProfileModal && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowProfileModal(false)} />
                <div className="absolute top-14 left-0 z-20 bg-white rounded-xl shadow-2xl w-80 overflow-hidden">
                  <div className="p-6 text-center space-y-2">
                    <h3 className="text-2xl font-bold text-gray-700">{carnetPretty || '—'}</h3>
                    <div className="w-16 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-sm font-semibold text-gray-800 leading-tight">
                      {student.nombre || '—'}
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
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto">
            <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain" />
          </div>
          <p className="text-sm font-medium text-gray-600 mt-2 tracking-wide">DIASHMON UNIVERSITY</p>
        </div>

        {/* Breadcrumb */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button
            onClick={() => onNavigate?.('dashboard')}
            className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Pagos</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          {/* Título + tabs */}
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Pagos</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Tabs */}
          {step === 'main' && (
            <div className="px-8 md:px-10 pb-6">
              <div className="flex flex-wrap gap-3">
                <button
                  className={`${BTN_TAB} ${tab === 'cuotas' ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
                  onClick={() => setTab('cuotas')}
                >
                  PAGOS DE CUOTAS
                </button>
                <button
                  className={`${BTN_TAB} ${tab === 'historial' ? 'bg-teal-700 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
                  onClick={() => setTab('historial')}
                >
                  HISTORIAL DE PAGOS
                </button>
              </div>
            </div>
          )}

          {/* Contenido por tab */}
          {step === 'main' && tab === 'cuotas' && (
            <div className="px-8 md:px-10 pb-12">
              <div className="border border-gray-200 rounded-xl p-6 md:p-8">
                {/* encabezado alumno */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-700 mb-4">
                  <div><span className="font-semibold">Carnet</span><div>{student.carnet || '—'}</div></div>
                  <div><span className="font-semibold">Alumno</span><div>{student.nombre || '—'}</div></div>
                  <div><span className="font-semibold">Carrera</span><div>{student.carrera || '—'}</div></div>
                </div>

                <p className="text-gray-700 font-semibold mb-3">Estado de cuenta</p>

                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Ciclo</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">NPE</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">N° Cuota</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Fecha vencimiento</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Fecha de pago</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Opciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {cuotas.map((c, idx) => (
                        <tr key={c.idpago ?? idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{c.ciclo}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{c.npe || String(c.idpago).padStart(8, '0')}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{c.ncuota}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{c.vence ?? '-'}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{c.pagadoEl ?? '-'}</td>
                          <td className="px-4 py-3 text-right text-gray-700">{money(c.monto)}</td>
                          <td className="px-4 py-3 text-center"><ChipEstado estado={c.estado} /></td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => abrirDetalle(c)}
                                className="p-2 rounded-md bg-[#2E6A72] hover:bg-[#25585E] text-white"
                                title="Ver detalle"
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                onClick={() => imprimirCuota(c)}
                                className="p-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800"
                                title="Imprimir"
                              >
                                <Printer size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {!loadingCuotas && cuotas.length === 0 && (
                        <tr><td colSpan="8" className="text-center py-8 text-gray-500">Sin cuotas disponibles</td></tr>
                      )}
                      {loadingCuotas && (
                        <tr><td colSpan="8" className="text-center py-8 text-gray-500">Cargando…</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {step === 'main' && tab === 'historial' && (
            <div className="px-8 md:px-10 pb-12">
              <div className="border border-gray-200 rounded-xl p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-700 mb-4">
                  <div><span className="font-semibold">Carnet</span><div>{student.carnet || '—'}</div></div>
                  <div><span className="font-semibold">Alumno</span><div>{student.nombre || '—'}</div></div>
                  <div><span className="font-semibold">Carrera</span><div>{student.carrera || '—'}</div></div>
                </div>

                <p className="text-gray-700 font-semibold mb-3">Pagos registrados por medio de Colecturía Digital</p>

                <div className="overflow-x-auto rounded-xl border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Fecha de pago</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Tipo de pago</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Concepto</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Referencia</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Autorización</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Comp. Pago</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {historialUi.map((h, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{h.fecha}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{h.tipo}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{h.concepto}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{h.ref}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{h.aut}</td>
                          <td className="px-4 py-3 text-right text-gray-700">{money(h.monto)}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => imprimirComprobante(h)}
                              className="inline-flex items-center gap-2 bg-gray-300 hover:bg-gray-400 text-gray-800 text-xs font-semibold px-3 py-1 rounded-md"
                            >
                              <Receipt size={14} /> COMP. PAGO
                            </button>
                          </td>
                        </tr>
                      ))}

                      {historialUi.length === 0 && (
                        <tr><td colSpan="7" className="text-center py-8 text-gray-500">Aún no hay pagos registrados</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===== Página de pago ===== */}
          {step === 'pago' && (
            <div className="px-8 md:px-10 pb-12">
              <div className="border border-gray-200 rounded-xl p-6 md:p-8">
                {/* Detalle */}
                <div className="mb-6">
                  <p className="text-sm text-gray-600">Detalle</p>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {`Pago de cuota # ${detalleItem?.ncuota} - ${detalleItem?.ciclo}`}
                  </h3>

                  <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-4 text-left text-lg font-semibold text-gray-700">Nombre</th>
                          <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">Monto</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        <tr>
                          <td className="px-6 py-4 text-gray-700 text-base">CUOTA MENSUAL</td>
                          <td className="px-6 py-4 text-right text-gray-700 text-base">{money(detalleItem?.monto)}</td>
                        </tr>
                        <tr>
                          <td className="px-6 py-4 text-gray-500 text-base">RECARGO EXONERADO</td>
                          <td className="px-6 py-4 text-right text-gray-700 text-base">$ 0.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 text-xl font-bold text-gray-800">
                    Total a pagar: {money(detalleItem?.monto)}
                  </div>
                </div>

                {/* Formulario de pago */}
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                  <div className="bg-[#2E6A72] text-white font-bold text-center py-3">SECCIÓN DE PAGO</div>
                  <form onSubmit={confirmarPago} className="bg-gray-100 p-6 md:p-8">
                    <p className="text-center font-semibold text-gray-700 mb-6">DIASHMON UNIVERSITY</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Nombre */}
                      <div className="space-y-1">
                        <label className="text-gray-600 text-sm">Nombre del Propietario</label>
                        <input
                          className={`w-full border rounded-md px-3 py-2 ${payErrors.owner ? 'border-red-400' : ''}`}
                          value={payForm.owner}
                          onChange={(e) =>
                            setPayForm((p) => ({ ...p, owner: e.target.value }))
                          }
                          maxLength={80}
                        />
                        {payErrors.owner && <p className="text-xs text-red-500">{payErrors.owner}</p>}
                      </div>

                      {/* Tarjeta */}
                      <div className="space-y-1">
                        <label className="text-gray-600 text-sm">Tarjeta</label>
                        <input
                          inputMode="numeric"
                          className={`w-full border rounded-md px-3 py-2 ${payErrors.card ? 'border-red-400' : ''}`}
                          value={payForm.card}
                          onChange={(e) => {
                            const v = e.target.value.replace(/\D/g, '').slice(0, 16);
                            setPayForm((p) => ({ ...p, card: v }));
                          }}
                          placeholder="****************"
                        />
                        {payErrors.card && <p className="text-xs text-red-500">{payErrors.card}</p>}
                      </div>

                      {/* CVV */}
                      <div className="space-y-1">
                        <label className="text-gray-600 text-sm">CVV</label>
                        <input
                          inputMode="numeric"
                          className={`w-full border rounded-md px-3 py-2 ${payErrors.cvv ? 'border-red-400' : ''}`}
                          value={payForm.cvv}
                          onChange={(e) => {
                            const v = e.target.value.replace(/\D/g, '').slice(0, 3);
                            setPayForm((p) => ({ ...p, cvv: v }));
                          }}
                          placeholder="***"
                        />
                        {payErrors.cvv && <p className="text-xs text-red-500">{payErrors.cvv}</p>}
                      </div>

                      {/* Mes y Año más intuitivo */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-gray-600 text-sm">Mes</label>
                          <select
                            className={`w-full border rounded-md px-3 py-2 ${payErrors.exp ? 'border-red-400' : ''}`}
                            value={payForm.expMonth}
                            onChange={(e) => setPayForm((p) => ({ ...p, expMonth: e.target.value }))}
                          >
                            <option value="">-- Mes --</option>
                            {months.map((m) => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-gray-600 text-sm">Año</label>
                          <select
                            className={`w-full border rounded-md px-3 py-2 ${payErrors.exp ? 'border-red-400' : ''}`}
                            value={payForm.expYear}
                            onChange={(e) => setPayForm((p) => ({ ...p, expYear: e.target.value }))}
                          >
                            <option value="">-- Año --</option>
                            {years.map((y) => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                        </div>
                        {payErrors.exp && (
                          <p className="col-span-2 text-xs text-red-500">{payErrors.exp}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setStep('main');
                          setPayErrors({});
                        }}
                        className="px-4 py-2 rounded-md bg-gray-400 hover:bg-gray-500 text-white"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-700 hover:bg-indigo-800 text-white"
                      >
                        <CreditCard size={16} /> Confirmar pago
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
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

      {/* Modal Detalle */}
      {detalleOpen && detalleItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={cerrarDetalle} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-[min(820px,95vw)] p-6 md:p-8">
            <button onClick={cerrarDetalle} className="absolute top-3 right-3 p-2 rounded-lg hover:bg-gray-100">
              <X size={18} />
            </button>

            <div className="mb-4">
              <p className="text-sm text-gray-600">Detalle</p>
              <h3 className="text-2xl font-bold text-gray-800">
                {`Pago de cuota # ${detalleItem.ncuota} - ${detalleItem.ciclo}`}
              </h3>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-lg font-semibold text-gray-700">Nombre</th>
                    <th className="px-6 py-4 text-right text-lg font-semibold text-gray-700">Monto</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  <tr>
                    <td className="px-6 py-4 text-gray-700 text-base">CUOTA MENSUAL</td>
                    <td className="px-6 py-4 text-right text-gray-700 text-base">{money(detalleItem.monto)}</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 text-gray-500 text-base">RECARGO EXONERADO</td>
                    <td className="px-6 py-4 text-right text-gray-700 text-base">$ 0.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="text-xl font-bold text-gray-800">
                Total a pagar: {money(detalleItem.monto)}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => alert('Descargando comprobante…')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800"
                >
                  <Download size={16} /> Descargar detalle
                </button>
                <button
                  onClick={irAPagar}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-700 hover:bg-indigo-800 text-white"
                >
                  <CreditCard size={16} /> Pagar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pagos;

// src/components/Expediente.jsx
import React, { useEffect, useState } from 'react';
import { LogOut, User, Home, ChevronRight, ChevronDown } from 'lucide-react';
import axios from 'axios';
import logo from '../assets/logo.png';

const TEAL = '#2E6A72';

const Row = ({ c }) => (
  <tr>
    <td className="border border-gray-200 px-3 py-2 text-gray-700">{c.codigo}</td>
    <td className="border border-gray-200 px-3 py-2 text-gray-700">{c.materia}</td>
    <td className="border border-gray-200 px-3 py-2 text-center">{c.nota ?? '—'}</td>
    <td className="border border-gray-200 px-3 py-2 text-center">{c.asistencia ?? '—'}</td>
    <td className="border border-gray-200 px-3 py-2 text-center">{c.matricula ?? 1}</td>
    <td className="border border-gray-200 px-3 py-2 text-center">{c.estado}</td>
  </tr>
);

const Accordion = ({ title, open, onToggle, children, tone = 'gray' }) => {
  const base = tone === 'teal' ? 'bg-[#2E6A72] text-white' : 'bg-gray-500 text-white';
  return (
    <div className="rounded-md overflow-hidden">
      <button
        onClick={onToggle}
        className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium ${base}`}
      >
        <span className="inline-flex items-center gap-2">
          <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          {title}
        </span>
      </button>
      {open && <div className="bg-white">{children}</div>}
    </div>
  );
};

const roman = (ord) => (String(ord) === '2' ? 'II' : 'I');
const estadoDesdeNota = (nota, min = 6) =>
  nota == null ? 'PENDIENTE' : Number(nota) >= min ? 'APROBADA' : 'REPROBADA';

const parseCiclo = (nombre) => {
  if (!nombre) return { anio: '—', ord: '1' };
  const m = String(nombre).match(/^(\d{4})\s*[-–]\s*([12])$/);
  if (m) return { anio: m[1], ord: m[2] };
  const m2 = String(nombre).match(/^(\d{4})$/);
  if (m2) return { anio: m2[1], ord: '1' };
  return { anio: '—', ord: '1' };
};

const Expediente = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [student, setStudent] = useState({
    carnet: '',
    name: '',
    carreraNombre: '—',
    carreraCodigo: '—',
  });

  const [tree, setTree] = useState({});
  const [openYear, setOpenYear] = useState('');
  const [openCycleKey, setOpenCycleKey] = useState('');

  const [resumen, setResumen] = useState({
    aprobadas: 0,
    absorcion: 0,
    reprobadas: 0,
    retiradas: 0,
    promedio: '—',
    cum: '—',
  });

  const authCfg = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('access')}` },
  });

  useEffect(() => {
    (async () => {
      try {
        const s = (await axios.get('http://127.0.0.1:8000/api/estudiante/me', authCfg())).data;
        setStudent({
          carnet: s?.carnetestudiante || '',
          name: [s?.nombresestudiante, s?.apellidosestudiante].filter(Boolean).join(' ').trim(),
          carreraNombre: s?.nombre_carrera || '—',
          carreraCodigo: s?.codigo_carrera || '—',
        });
      } catch (e) {
        console.error('estudiante/me:', e);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = (await axios.get('http://127.0.0.1:8000/api/notas/', authCfg())).data || [];

        const rows = data.map((n) => {
          const ac = n.asignacioncurso || {};
          const codigo = ac.codigo_curso ?? '---';
          const nombreCiclo = ac.nombre_ciclo ?? '—';
          const { anio, ord } = parseCiclo(nombreCiclo);
          const etiqueta = `${roman(ord)} – ${anio}`;

          const nota = n.notafinal ?? n.promedio ?? null;

          return {
            _anio: anio,
            _etiqueta: etiqueta,
            codigo,
            materia: ac.nombre_curso ?? 'Materia',
            nota: nota != null ? Number(nota).toFixed(2) : null,
            asistencia: n.asistencia ?? '—',
            matricula: 1,
            estado: estadoDesdeNota(nota),
            _notaNum: nota != null ? Number(nota) : null,
          };
        });

        const acc = {};
        rows.forEach((r) => {
          if (!acc[r._anio]) acc[r._anio] = {};
          if (!acc[r._anio][r._etiqueta]) acc[r._anio][r._etiqueta] = [];
          acc[r._anio][r._etiqueta].push(r);
        });
        setTree(acc);

        const years = Object.keys(acc).sort();
        if (years.length) {
          const lastYear = years[years.length - 1];
          setOpenYear(lastYear);
          const cycles = Object.keys(acc[lastYear]).sort();
          if (cycles.length) setOpenCycleKey(`${lastYear}::${cycles[cycles.length - 1]}`);
        }

        const conNota = rows.filter((r) => r._notaNum != null);
        const aprobadas = conNota.filter((r) => r._notaNum >= 6).length;
        const reprobadas = conNota.filter((r) => r._notaNum < 6).length;
        const promedio =
          conNota.length > 0
            ? (conNota.reduce((a, r) => a + r._notaNum, 0) / conNota.length).toFixed(2)
            : '—';

        setResumen({
          aprobadas,
          absorcion: 0, 
          reprobadas,
          retiradas: 0,
          promedio,
          cum: promedio,
        });
      } catch (e) {
        console.error('notas:', e);
      }
    })();
  }, []);

  const renderCycleTable = (rows) => (
    <div className="p-3">
      <div className="rounded-md border">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-white">
            <tr>
              <th className="border border-gray-200 px-3 py-2 text-left">Código</th>
              <th className="border border-gray-200 px-3 py-2 text-left">Materia</th>
              <th className="border border-gray-200 px-3 py-2 text-center">Nota</th>
              <th className="border border-gray-200 px-3 py-2 text-center">Asistencia</th>
              <th className="border border-gray-200 px-3 py-2 text-center">Matrícula</th>
              <th className="border border-gray-200 px-3 py-2 text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <Row key={`${r.codigo}-${i}`} c={r} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="text-white shadow-lg" style={{ background: 'linear-gradient(to right, #374F59, #5B7680)' }}>
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-700 transition-all"
            >
              <User size={20} className="text-slate-700" />
            </button>
            <span className="font-semibold">{student.carnet || '—'}</span>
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
          <button onClick={() => onNavigate('dashboard')} className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800">
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span>Expediente</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-visible">
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Expediente</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Encabezado info */}
          <div className="px-8 md:px-10 pb-8">
            <div className="bg-gray-200 rounded-md px-4 py-3 text-sm text-gray-800">
              <p>
                <span className="font-semibold">Record académico del estudiante:</span>{' '}
                {student.name || '—'}
              </p>
              <p>
                <span className="font-semibold">Carrera:</span>{' '}
                <span className="uppercase">
                  [{student.carreraCodigo}] {student.carreraNombre}
                </span>
              </p>
            </div>

            {/* Año -> Ciclos */}
            <div className="mt-6 space-y-4">
              {Object.keys(tree).length === 0 && (
                <div className="text-sm text-gray-500 px-2 py-8 text-center bg-white rounded-md border">
                  Sin registros para mostrar.
                </div>
              )}

              {Object.keys(tree)
                .sort()
                .map((anio) => {
                  const yOpen = openYear === anio;
                  const cycleNames = Object.keys(tree[anio]).sort();
                  return (
                    <div key={anio} className="rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                      <button
                        onClick={() => setOpenYear(yOpen ? '' : anio)}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold"
                        style={{ backgroundColor: TEAL, color: 'white' }}
                      >
                        <span className="inline-flex items-center gap-2">
                          <ChevronDown size={16} className={`transition-transform ${yOpen ? 'rotate-180' : ''}`} />
                          Año {anio}
                        </span>
                      </button>

                      {yOpen && (
                        <div className="p-3 md:p-4 bg-gray-50 space-y-4">
                          {cycleNames.map((cName) => {
                            const key = `${anio}::${cName}`;
                            const isOpen = openCycleKey === key;
                            return (
                              <Accordion
                                key={key}
                                title={cName}
                                open={isOpen}
                                onToggle={() => setOpenCycleKey(isOpen ? '' : key)}
                                tone="gray"
                              >
                                <div className="p-3">
                                  <div className="rounded-md border">
                                    {renderCycleTable(tree[anio][cName])}
                                  </div>
                                </div>
                              </Accordion>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Información general (antes: información del pensum) */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto mt-6 overflow-hidden">
          <div className="px-6 md:px-8 py-3" style={{ backgroundColor: TEAL, color: 'white' }}>
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <ChevronDown size={16} className="rotate-180" />
              Información general
            </span>
          </div>

          <div className="p-4 md:p-6">
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-white">
                    <th className="border border-gray-200 px-3 py-2">-</th>
                    <th className="border border-gray-200 px-3 py-2">Materias aprobadas</th>
                    <th className="border border-gray-200 px-3 py-2">Materias ganadas por absorción</th>
                    <th className="border border-gray-200 px-3 py-2">Materias reprobadas</th>
                    <th className="border border-gray-200 px-3 py-2">Materias retiradas</th>
                    <th className="border border-gray-200 px-3 py-2">Promedio</th>
                    <th className="border border-gray-200 px-3 py-2">CUM</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-3 py-2 text-center">—</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.aprobadas}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.absorcion}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.reprobadas}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.retiradas}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.promedio}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{resumen.cum}</td>
                  </tr>
                </tbody>
              </table>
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

export default Expediente;
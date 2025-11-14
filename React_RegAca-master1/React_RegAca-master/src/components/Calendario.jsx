import React, { useEffect, useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { LogOut, User, Home, ChevronRight, Plus, X, ChevronLeft, ChevronRight as ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';

const TAGS = {
  today: { label: 'Fecha actual', classes: 'bg-red-500 text-white' },
  next: { label: 'Próximo evento', classes: 'bg-indigo-700 text-white' },
  past: { label: 'Evento pasado', classes: 'bg-gray-300 text-gray-700' },
};

const LS_KEY = 'calendar_events_v1';
const loadEvents = () => {
  try {
    const s = localStorage.getItem(LS_KEY);
    return s ? JSON.parse(s) : [];
  } catch {
    return [];
  }
};
const saveEvents = (events) => localStorage.setItem(LS_KEY, JSON.stringify(events));

const Calendario = ({ onLogout, onNavigate }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [viewType, setViewType] = useState('dayGridMonth'); // 'timeGridWeek'
  const [events, setEvents] = useState(() => loadEvents());

  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    start: '',
    end: '',
    allDay: true,
    color: '#2E6A72',
  });

  const calendarRef = useRef(null);

  const teacherEvents = useMemo(
    () => [
      {
        id: 't1',
        title: 'Entrega Proyecto I (Docente)',
        start: new Date().toISOString().slice(0, 10) + 'T09:00:00',
        end: new Date().toISOString().slice(0, 10) + 'T10:00:00',
        color: '#9CA3AF', // gris suave
      },
    ],
    []
  );

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  const handleDateClick = (arg) => {
    setEditingId(null);
    const baseDate = arg.dateStr || arg.date.toISOString().slice(0, 10);
    setForm({
      title: '',
      start: baseDate + (viewType === 'timeGridWeek' ? 'T08:00' : ''),
      end: baseDate + (viewType === 'timeGridWeek' ? 'T09:00' : ''),
      allDay: viewType !== 'timeGridWeek',
      color: '#2E6A72',
    });
    setOpenModal(true);
  };

  const handleEventClick = (info) => {
    const e = info.event;
    if (String(e.id).startsWith('t')) return;

    setEditingId(e.id);
    setForm({
      title: e.title,
      start: e.start
        ? new Date(e.start.getTime() - e.start.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16)
        : '',
      end:
        e.end &&
        new Date(e.end.getTime() - e.end.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16),
      allDay: e.allDay,
      color: e.backgroundColor || '#2E6A72',
    });
    setOpenModal(true);
  };

  const resetModal = () => {
    setOpenModal(false);
    setEditingId(null);
    setForm({ title: '', start: '', end: '', allDay: true, color: '#2E6A72' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.start) return;

    const newEvent = {
      id: editingId || 'u_' + Date.now(),
      title: form.title,
      start: form.start,
      end: form.allDay ? undefined : form.end || form.start,
      allDay: form.allDay,
      color: form.color,
    };

    setEvents((prev) => {
      const filtered = prev.filter((ev) => ev.id !== editingId);
      return [...filtered, newEvent];
    });
    resetModal();
  };

  const handleDelete = () => {
    if (!editingId) return;
    setEvents((prev) => prev.filter((e) => e.id !== editingId));
    resetModal();
  };

  const goToday = () => calendarRef.current?.getApi().today();
  const goPrev = () => calendarRef.current?.getApi().prev();
  const goNext = () => calendarRef.current?.getApi().next();

  useEffect(() => {
    calendarRef.current?.getApi().changeView(viewType);
  }, [viewType]);

  const allEvents = useMemo(() => [...teacherEvents, ...events], [teacherEvents, events]);

  const student = {
    carnet: '2023CR602',
    name: 'MOISES ALEXANDER CALDERON RECINOS',
  };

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
            <span className="font-semibold">{student.carnet}</span>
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
        {/* Logo + universidad */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto">
            <img src={logo} alt="Diashmon University Logo" className="w-24 h-24 object-contain" />
          </div>
          <p className="text-sm font-medium text-gray-600 mt-2 tracking-wide">DIASHMON UNIVERSITY</p>
        </div>

        {/* Breadcrumb alineado */}
        <div className="max-w-[1400px] mx-auto px-8 md:px-10 mb-4 flex items-center text-sm text-gray-600">
          <button onClick={() => onNavigate('dashboard')} className="inline-flex items-center font-semibold text-indigo-700 hover:text-indigo-800">
            <Home size={16} className="mr-1" />
            Inicio
          </button>
          <ChevronRight size={16} className="mx-2 text-gray-400" />
          <span className="text-gray-600">Calendario</span>
        </div>

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-xl max-w-[1400px] mx-auto overflow-hidden">
          <div className="px-8 md:px-10 pt-6 pb-4">
            <h2 className="text-2xl font-semibold text-gray-700">Calendario</h2>
            <div className="mt-4 h-px bg-gray-200" />
          </div>

          {/* Toolbar & calendario */}
          <div className="px-6 md:px-8 pb-10">
            {/* Toolbar superior estilo mockup */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrev}
                  className="w-8 h-8 rounded-md bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                  title="Anterior"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={goToday}
                  className="h-8 rounded-md bg-gray-200 hover:bg-gray-300 px-3 text-sm"
                  title="Hoy"
                >
                  Hoy
                </button>
                <button
                  onClick={goNext}
                  className="w-8 h-8 rounded-md bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                  title="Siguiente"
                >
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewType('timeGridWeek')}
                  className={`h-8 px-3 text-sm rounded-l-md border ${viewType === 'timeGridWeek' ? 'bg-gray-800 text-white border-gray-800' : 'bg-gray-200 text-gray-800 border-gray-300 hover:bg-gray-300'}`}
                >
                  Week
                </button>
                <button
                  onClick={() => setViewType('dayGridMonth')}
                  className={`h-8 px-3 text-sm rounded-r-md border ${viewType === 'dayGridMonth' ? 'bg-gray-800 text-white border-gray-800' : 'bg-gray-200 text-gray-800 border-gray-300 hover:bg-gray-300'}`}
                >
                  Month
                </button>
              </div>
            </div>

            {/* Calendario */}
            <div className="border rounded-xl p-2 md:p-4">
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView={viewType}
                headerToolbar={false}
                height="auto"
                selectable
                dayMaxEvents
                events={allEvents}
                dateClick={handleDateClick}
                eventClick={handleEventClick}
                select={({ start, end, allDay }) => {
                  // seleccionar rango para crear evento
                  setEditingId(null);
                  const tzfix = (d) =>
                    new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                  setForm({
                    title: '',
                    start: tzfix(start),
                    end: allDay ? tzfix(start) : tzfix(end),
                    allDay,
                    color: '#2E6A72',
                  });
                  setOpenModal(true);
                }}
              />
            </div>

            {/* Leyenda + botón agregar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded ${TAGS.today.classes}`} />
                  <span>Fecha actual</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded ${TAGS.next.classes}`} />
                  <span>Próximo evento</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded ${TAGS.past.classes}`} />
                  <span>Evento pasado</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    title: '',
                    start: new Date().toISOString().slice(0, 16),
                    end: new Date().toISOString().slice(0, 16),
                    allDay: false,
                    color: '#2E6A72',
                  });
                  setOpenModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-indigo-700 text-white text-sm hover:bg-indigo-800"
              >
                <Plus size={16} />
                Agregar actividad
              </button>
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

      {/* Modal crear/editar */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={resetModal} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingId ? 'Editar actividad' : 'Nueva actividad'}
              </h3>
              <button onClick={resetModal} className="p-2 rounded hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ej. Examen de Matemática II"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Inicio {form.allDay ? '(día)' : '(fecha y hora)'}
                  </label>
                  <input
                    type={form.allDay ? 'date' : 'datetime-local'}
                    value={form.start}
                    onChange={(e) => setForm({ ...form, start: e.target.value })}
                    className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                {!form.allDay && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fin</label>
                    <input
                      type="datetime-local"
                      value={form.end}
                      onChange={(e) => setForm({ ...form, end: e.target.value })}
                      className="w-full border rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="allDay"
                  type="checkbox"
                  checked={form.allDay}
                  onChange={(e) => setForm({ ...form, allDay: e.target.checked })}
                />
                <label htmlFor="allDay" className="text-sm text-gray-700">
                  Evento de todo el día
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <div className="flex items-center gap-3">
                  {['#2E6A72', '#2563EB', '#F59E0B', '#EF4444', '#6B7280'].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setForm({ ...form, color: c })}
                      className={`w-6 h-6 rounded-full border-2 ${form.color === c ? 'border-black' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-4 py-2 rounded-md bg-red-500 text-white text-sm hover:bg-red-600"
                  >
                    Eliminar
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetModal}
                  className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 text-sm hover:bg-gray-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-indigo-700 text-white text-sm hover:bg-indigo-800"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendario;

import { useState } from 'react';
import { Plus, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppStore } from '../store';
import PageHeader from '../components/PageHeader';
import type { MeetingMinutes as Meeting } from '../types';

export default function MeetingMinutes() {
  const { meetings, addMeeting, actions } = useAppStore();
  const [expanded, setExpanded] = useState<string | null>(meetings[0]?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    date: '',
    location: '',
    attendees: '',
    agenda: '',
    minutes: '',
  });

  const handleCreate = () => {
    if (!form.title || !form.date) return;
    const newMeeting: Meeting = {
      id: `m${Date.now()}`,
      title: form.title,
      date: form.date,
      location: form.location,
      attendees: form.attendees.split(',').map((a) => a.trim()).filter(Boolean),
      agenda: form.agenda.split('\n').filter(Boolean),
      minutes: form.minutes,
      actionItemIds: [],
      createdBy: 'Project Coordinator',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    addMeeting(newMeeting);
    setForm({ title: '', date: '', location: '', attendees: '', agenda: '', minutes: '' });
    setShowForm(false);
  };

  const getLinkedActions = (ids: string[]) => actions.filter((a) => ids.includes(a.id));

  return (
    <div>
      <PageHeader
        title="Meeting Minutes"
        subtitle={`${meetings.length} recorded meetings`}
        actions={
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
          >
            <Plus size={14} /> New Meeting
          </button>
        }
      />

      <div className="space-y-3">
        {meetings.map((m) => {
          const isOpen = expanded === m.id;
          const linked = getLinkedActions(m.actionItemIds);
          return (
            <div key={m.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-left"
                onClick={() => setExpanded(isOpen ? null : m.id)}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-800">{m.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                    <span>{m.date}</span>
                    <span>{m.location}</span>
                    <span>{m.attendees.length} attendees</span>
                    {linked.length > 0 && (
                      <span className="text-blue-600 font-medium">{linked.length} actions</span>
                    )}
                  </div>
                </div>
                {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3">
                    {/* Left */}
                    <div>
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Attendees</p>
                        <div className="flex flex-wrap gap-1.5">
                          {m.attendees.map((a) => (
                            <span key={a} className="text-xs bg-blue-50 text-blue-700 rounded px-2 py-0.5 font-medium">{a}</span>
                          ))}
                        </div>
                      </div>
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Agenda</p>
                        <ol className="list-decimal ml-4 space-y-0.5">
                          {m.agenda.map((item, i) => (
                            <li key={i} className="text-xs text-gray-700">{item}</li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Minutes</p>
                        <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 rounded p-2">{m.minutes}</p>
                      </div>
                    </div>

                    {/* Right – linked actions */}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Linked Action Items</p>
                      {linked.length === 0 ? (
                        <p className="text-xs text-gray-400">No actions linked to this meeting.</p>
                      ) : (
                        <div className="space-y-2">
                          {linked.map((a) => (
                            <div key={a.id} className="rounded-lg border border-gray-100 bg-gray-50 p-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-gray-800 truncate">{a.title}</p>
                                  <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                                    <span>{a.owner}</span>
                                    <span>Due: {a.dueDate}</span>
                                  </div>
                                </div>
                                <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 font-medium ${
                                  a.status === 'Closed' ? 'bg-green-100 text-green-700' :
                                  a.status === 'In Progress' ? 'bg-amber-100 text-amber-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}>{a.status}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Created by {m.createdBy} · {m.createdAt}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* New Meeting Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">New Meeting Minutes</h2>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Meeting Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="e.g. Weekly Progress Meeting – W19" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600">Date *</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600">Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Meeting Room 1" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Attendees (comma separated)</label>
                <input value={form.attendees} onChange={(e) => setForm({ ...form, attendees: e.target.value })} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="A. Morgan, S. Taylor, ..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Agenda (one item per line)</label>
                <textarea value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} rows={3} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Progress review&#10;Action items follow-up&#10;HSE update" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Meeting Minutes</label>
                <textarea value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} rows={4} className="mt-1 w-full border border-gray-200 rounded px-3 py-1.5 text-sm" placeholder="Summary of discussions and decisions..." />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleCreate} className="flex-1 bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700">Save Meeting</button>
                <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

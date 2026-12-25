import { useMemo, useState } from 'react';
import { Mail, Pencil, Phone, Plus, Search, Trash2, Upload } from 'lucide-react';
import { todayLocalDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { Faculty } from '@/src/types/campus';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';

type FacultyForm = Omit<Faculty, 'id'>;

const EMPTY_FORM: FacultyForm = {
  facultyId: '',
  name: '',
  department: 'Computer Science',
  designation: 'Assistant Professor',
  email: '',
  phone: '',
  specialization: '',
  joinedDate: todayLocalDate(),
  avatarUrl: '',
};

export function FacultyPage() {
  const { data, addFaculty, updateFaculty, deleteFaculty } = useCampus();
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Faculty | null>(null);
  const [form, setForm] = useState<FacultyForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<Faculty | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.faculty.filter((f) => {
      if (deptFilter !== 'All' && f.department !== deptFilter) return false;
      if (!q) return true;
      return `${f.name} ${f.facultyId} ${f.designation} ${f.department} ${f.specialization}`
        .toLowerCase()
        .includes(q);
    });
  }, [data.faculty, query, deptFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      facultyId: `FAC-${1080 + data.faculty.length}`,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (member: Faculty) => {
    setEditing(member);
    const { id: _id, ...rest } = member;
    void _id;
    setForm(rest);
    setErrors({});
    setModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Please choose an image file.' }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Photo must be under 2 MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatarUrl: reader.result as string }));
        setErrors((prev) => {
          const next = { ...prev };
          delete next.photo;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.facultyId.trim()) next.facultyId = 'Faculty ID is required.';
    if (form.name.trim().length < 2) next.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Valid email is required.';
    const duplicateId = data.faculty.some(
      (f) => f.facultyId.toLowerCase() === form.facultyId.trim().toLowerCase() && f.id !== editing?.id
    );
    if (duplicateId) next.facultyId = 'This Faculty ID is already in use.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (editing) {
      updateFaculty({ id: editing.id, ...form });
    } else {
      addFaculty(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
            Faculty Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {filtered.length} of {data.faculty.length} department heads and faculty advisors
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Faculty
        </button>
      </div>

      {/* Filters */}
      <div className="sc-card p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, faculty ID, designation, or specialization..."
            className="sc-input w-full h-10 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter faculty by department"
          className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm outline-none"
        >
          <option value="All">All Departments</option>
          {data.departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Faculty Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-14 text-center">
          <p className="font-display font-semibold text-slate-900 dark:text-white">
            No matching faculty profiles
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((member) => (
            <article
              key={member.id}
              className="sc-card sc-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AvatarBadge name={member.name} src={member.avatarUrl} size="md" />
                    <div className="min-w-0">
                      <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white truncate">
                        {member.name}
                      </h2>
                      <p className="text-xs font-medium text-accent-primary truncate">
                        {member.designation}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-data text-[11px] text-slate-400 shrink-0">
                    {member.facultyId}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                  {member.department}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                  {member.specialization || 'Academic advising and coursework instruction.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between gap-3">
                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {member.phone}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    aria-label={`Edit ${member.name}`}
                    className="sc-btn-icon p-1.5 rounded-lg text-slate-500"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(member)}
                    aria-label={`Delete ${member.name}`}
                    className="sc-btn-icon p-1.5 rounded-lg text-slate-500 hover:!text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Faculty Profile' : 'Add Faculty Member'}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="flex items-center gap-3.5">
            <AvatarBadge name={form.name || 'Faculty'} src={form.avatarUrl} size="md" />
            <label className="sc-btn sc-btn-secondary px-3 py-1.5 rounded-xl text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            {errors.photo && <p className="text-xs text-rose-600 mt-1">{errors.photo}</p>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Faculty ID *</label>
              <input
                type="text"
                value={form.facultyId}
                onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm font-mono-data"
              />
              {errors.facultyId && <p className="text-xs text-rose-600 mt-0.5">{errors.facultyId}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-0.5">{errors.name}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              >
                {data.departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Designation</label>
              <select
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              >
                <option>Principal &amp; Professor</option>
                <option>Head of Department</option>
                <option>Professor</option>
                <option>Associate Professor</option>
                <option>Assistant Professor</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-0.5">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Specialization</label>
            <input
              type="text"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              placeholder="e.g., Embedded Control & Signal Processing"
              className="sc-input w-full h-9.5 px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="sc-btn sc-btn-primary px-5 py-2 rounded-xl text-sm"
            >
              {editing ? 'Save Changes' : 'Add Faculty'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete faculty profile?"
        size="md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Remove <strong>{confirmDelete?.name}</strong> ({confirmDelete?.facultyId}) from the local
          faculty directory?
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={() => setConfirmDelete(null)}
            className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmDelete) deleteFaculty(confirmDelete.id);
              setConfirmDelete(null);
            }}
            className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-sm"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ACADEMIC_YEARS, CLASS_SECTIONS } from '@/src/data/seedData';
import { isValidPhone, todayLocalDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { AcademicYear, ClassSection, Student } from '@/src/types/campus';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';

const PAGE_SIZE = 8;

type FormState = Omit<Student, 'id'>;

const EMPTY_FORM: FormState = {
  studentId: '',
  name: '',
  department: 'Computer Science',
  year: '1st Year',
  section: 'A',
  email: '',
  phone: '',
  guardianPhone: '',
  attendanceRate: 92,
  enrolledDate: todayLocalDate(),
  avatarUrl: '',
};

export function StudentsPage() {
  const { data, addStudent, updateStudent, deleteStudent } = useCampus();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'studentId' | 'attendance'>('name');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.students
      .filter((s) => {
        if (deptFilter !== 'All' && s.department !== deptFilter) return false;
        if (yearFilter !== 'All' && s.year !== yearFilter) return false;
        if (sectionFilter !== 'All' && (s.section ?? 'A') !== sectionFilter) return false;
        if (!q) return true;
        return `${s.name} ${s.studentId} ${s.email} ${s.department} Sec ${s.section ?? 'A'}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'attendance') return b.attendanceRate - a.attendanceRate;
        if (sortBy === 'studentId') return a.studentId.localeCompare(b.studentId);
        return a.name.localeCompare(b.name);
      });
  }, [data.students, query, deptFilter, yearFilter, sectionFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      studentId: `SC2026-NEW${String(data.students.length + 1).padStart(2, '0')}`,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (stu: Student) => {
    setEditing(stu);
    const { id: _id, ...rest } = stu;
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
    const nextErrors: Record<string, string> = {};
    if (!form.studentId.trim()) nextErrors.studentId = 'Student ID is required.';
    if (form.name.trim().length < 2) nextErrors.name = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = 'Valid email is required.';
    if (!isValidPhone(form.phone)) nextErrors.phone = 'Enter a valid phone number.';
    const duplicateId = data.students.some(
      (s) => s.studentId.toLowerCase() === form.studentId.trim().toLowerCase() && s.id !== editing?.id
    );
    if (duplicateId) nextErrors.studentId = 'This Student ID is already in use.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (editing) {
      updateStudent({ id: editing.id, ...form });
    } else {
      addStudent(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
            Student Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {filtered.length} of {data.students.length} enrolled records stored locally
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Student
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="sc-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3 min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, ID, email, or department..."
            className="sc-input w-full h-10 pl-9 pr-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">All Departments</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by year"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">All Years</option>
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            onChange={(e) => {
              setSectionFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by section"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="All">All Sections</option>
            {CLASS_SECTIONS.map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort students"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="name">Sort: Name</option>
            <option value="studentId">Sort: Student ID</option>
            <option value="attendance">Sort: Attendance</option>
          </select>

          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Card grid view"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'sc-btn-tab-active'
                  : 'sc-btn-icon text-slate-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table list view"
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'sc-btn-tab-active'
                  : 'sc-btn-icon text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {paged.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-14 px-6 text-center">
          <p className="font-display font-semibold text-base text-slate-900 dark:text-white">
            No students match your current filter
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Adjust search criteria or add a new student profile.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {paged.map((stu) => (
            <article
              key={stu.id}
              className="sc-card sc-card-hover p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <AvatarBadge name={stu.name} src={stu.avatarUrl} size="md" />
                  <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
                    {stu.studentId}
                  </span>
                </div>
                <h2 className="mt-4 font-display font-semibold text-base text-slate-900 dark:text-white">
                  {stu.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {stu.department} · {stu.year} · Sec {stu.section ?? 'A'}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{stu.email}</span>
                  </p>
                  <p className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {stu.phone}
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {stu.attendanceRate.toFixed(1)}% attendance
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(stu)}
                    aria-label={`Edit ${stu.name}`}
                    className="sc-btn-icon p-1.5 rounded-lg text-slate-500"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(stu)}
                    aria-label={`Delete ${stu.name}`}
                    className="sc-btn-icon p-1.5 rounded-lg text-slate-500 hover:!text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3">Student</th>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 text-right">Attendance</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paged.map((stu) => (
                <tr key={stu.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <AvatarBadge name={stu.name} src={stu.avatarUrl} size="sm" />
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {stu.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{stu.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono-data text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {stu.studentId}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {stu.department}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {stu.year} · Sec {stu.section ?? 'A'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                    {stu.phone}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-data text-xs text-slate-800 dark:text-slate-200">
                    {stu.attendanceRate.toFixed(1)}%
                  </td>
                  <td className="px-6 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(stu)}
                        className="sc-btn sc-btn-soft-primary px-3 py-1 rounded-lg text-xs"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(stu)}
                        className="sc-btn sc-btn-soft-danger px-3 py-1 rounded-lg text-xs"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="sc-btn-page px-3.5 py-1.5 text-xs"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="sc-btn-page px-3.5 py-1.5 text-xs"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student Profile' : 'Add New Student'}
        subtitle="Changes are persisted automatically in browser localStorage."
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="flex items-center gap-3.5">
            <AvatarBadge name={form.name || 'New Student'} src={form.avatarUrl} size="md" />
            <div>
              <label className="sc-btn sc-btn-secondary px-3 py-1.5 rounded-xl text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Optional preview image saved in local browser storage (max 2 MB).
              </p>
              {errors.photo && <p className="text-xs text-rose-600 mt-0.5">{errors.photo}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Student ID *
              </label>
              <input
                type="text"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm font-mono-data"
              />
              {errors.studentId && <p className="text-xs text-rose-600 mt-0.5">{errors.studentId}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              />
              {errors.name && <p className="text-xs text-rose-600 mt-0.5">{errors.name}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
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
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Academic Year
              </label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value as AcademicYear })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Section
              </label>
              <select
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value as ClassSection })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              >
                {CLASS_SECTIONS.map((sec) => (
                  <option key={sec} value={sec}>
                    Section {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-0.5">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm tabular-nums"
              />
              {errors.phone && <p className="text-xs text-rose-600 mt-0.5">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Guardian Phone
              </label>
              <input
                type="tel"
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className="sc-input w-full h-9.5 px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Attendance Rate (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={form.attendanceRate}
                onChange={(e) =>
                  setForm({ ...form, attendanceRate: Math.min(100, Math.max(0, Number(e.target.value))) })
                }
                className="sc-input w-full h-9.5 px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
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
              {editing ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete student record?"
        size="md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Remove <strong>{confirmDelete?.name}</strong> ({confirmDelete?.studentId}) from the local
          student directory? This action can be undone only by restoring sample data.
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
              if (confirmDelete) deleteStudent(confirmDelete.id);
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

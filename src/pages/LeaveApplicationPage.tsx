import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  RotateCcw,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { ACADEMIC_YEARS, CLASS_SECTIONS, LEAVE_TYPES } from '@/src/data/seedData';
import {
  calculateLeaveDays,
  formatShortDate,
  isValidPhone,
  todayLocalDate,
} from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { AcademicYear, ClassSection, LeaveApplication, LeaveType } from '@/src/types/campus';
import { Modal } from '@/src/components/ui/Modal';

export function LeaveApplicationPage() {
  const { data, session, activeStudent, submitLeave, getAdvisorForClass, navigate } = useCampus();
  const today = todayLocalDate();
  const prefill = session.role === 'student' ? activeStudent : null;

  const [studentName, setStudentName] = useState(prefill?.name ?? '');
  const [studentId, setStudentId] = useState(prefill?.studentId ?? '');
  const [department, setDepartment] = useState(
    prefill?.department ?? data.departments[0]?.name ?? 'Computer Science'
  );
  const [year, setYear] = useState<AcademicYear>(prefill?.year ?? '3rd Year');
  const [section, setSection] = useState<ClassSection>(prefill?.section ?? 'A');
  const [leaveType, setLeaveType] = useState<LeaveType>('Medical Leave');
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [reason, setReason] = useState('');
  const [contactNumber, setContactNumber] = useState(prefill?.phone ?? '');
  const [emergencyContact, setEmergencyContact] = useState(prefill?.guardianPhone ?? '');
  const [documentName, setDocumentName] = useState('');
  const [documentDataUrl, setDocumentDataUrl] = useState('');
  const [quickFillStudent, setQuickFillStudent] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [receipt, setReceipt] = useState<LeaveApplication | null>(null);

  const days = useMemo(() => calculateLeaveDays(fromDate, toDate), [fromDate, toDate]);
  const assignedAdvisor = useMemo(
    () => getAdvisorForClass(department, year, section),
    [getAdvisorForClass, department, year, section]
  );

  const handleStudentPreset = (selectedId: string) => {
    setQuickFillStudent(selectedId);
    const found = data.students.find((s) => s.studentId === selectedId);
    if (!found) return;
    setStudentId(found.studentId);
    setStudentName(found.name);
    setDepartment(found.department);
    setYear(found.year);
    setSection(found.section ?? 'A');
    setContactNumber(found.phone);
    setEmergencyContact(found.guardianPhone);
    setErrors({});
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const allowedFile =
      /^(image\/jpeg|image\/png|application\/pdf)$/.test(file.type) ||
      /\.(jpe?g|png|pdf)$/i.test(file.name);
    if (!allowedFile) {
      setDocumentName('');
      setDocumentDataUrl('');
      setErrors((prev) => ({ ...prev, document: 'Only PDF, JPG, or PNG files are allowed.' }));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setDocumentName('');
      setDocumentDataUrl('');
      setErrors((prev) => ({ ...prev, document: 'File size must be under 4 MB.' }));
      return;
    }
    setDocumentName(file.name);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.document;
      return next;
    });
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setDocumentDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setDocumentDataUrl('');
    }
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (studentName.trim().length < 2) next.studentName = 'Student full name is required.';
    if (studentId.trim().length < 3) next.studentId = 'Valid student ID is required.';
    if (!fromDate) next.fromDate = 'Start date is required.';
    else if (fromDate < today) next.fromDate = 'Start date cannot be in the past.';
    if (!toDate) next.toDate = 'End date is required.';
    if (fromDate && toDate && toDate < fromDate) {
      next.toDate = 'End date cannot be earlier than start date.';
    }
    if (!next.fromDate && !next.toDate && days > 30) {
      next.toDate = 'Single online request cannot exceed 30 days.';
    }
    if (reason.trim().length < 10) {
      next.reason = 'Please provide at least 10 characters explaining your leave.';
    }
    if (!isValidPhone(contactNumber)) {
      next.contactNumber = 'Enter a valid student contact number.';
    }
    if (!isValidPhone(emergencyContact)) {
      next.emergencyContact = 'Enter a valid emergency contact number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setConfirming(true);
  };

  const handleFinalSubmit = () => {
    const created = submitLeave({
      studentName: studentName.trim(),
      studentId: studentId.trim().toUpperCase(),
      department,
      year,
      section,
      leaveType,
      fromDate,
      toDate,
      days,
      reason: reason.trim(),
      contactNumber: contactNumber.trim(),
      emergencyContact: emergencyContact.trim(),
      documentName: documentName || undefined,
      documentDataUrl: documentDataUrl || undefined,
    });
    setConfirming(false);
    setReceipt(created);
    handleReset(false);
  };

  const handleReset = (clearReceipt = true) => {
    setStudentName(prefill?.name ?? '');
    setStudentId(prefill?.studentId ?? '');
    setDepartment(prefill?.department ?? data.departments[0]?.name ?? 'Computer Science');
    setYear(prefill?.year ?? '3rd Year');
    setSection(prefill?.section ?? 'A');
    setLeaveType('Medical Leave');
    setFromDate(today);
    setToDate(today);
    setReason('');
    setContactNumber(prefill?.phone ?? '');
    setEmergencyContact(prefill?.guardianPhone ?? '');
    setDocumentName('');
    setDocumentDataUrl('');
    setQuickFillStudent('');
    setErrors({});
    if (clearReceipt) setReceipt(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
      <div className="rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-22px_rgba(23,43,117,0.65)] mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div>
          <p className="font-outfit text-xs font-semibold text-[#20C9E8] mb-1.5 tracking-wide">
            Student Services
          </p>
          <h1 className="font-outfit font-bold text-3xl sm:text-4xl tracking-tight">
            Apply for Leave
          </h1>
          <p className="text-sm text-indigo-100 mt-1.5 max-w-xl">
            Submit a structured request for faculty review. All entries save directly in browser
            localStorage.
          </p>
        </div>

        <div className="shrink-0 w-full sm:w-64">
          <label
            htmlFor="quick-fill-student"
            className="block text-[11px] font-semibold text-indigo-100 mb-1"
          >
            Quick-fill enrolled student
          </label>
          <select
            id="quick-fill-student"
            value={quickFillStudent}
            onChange={(e) => handleStudentPreset(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
          >
            <option value="" className="text-slate-900">
              Choose sample student...
            </option>
            {data.students.map((s) => (
              <option key={s.id} value={s.studentId} className="text-slate-900">
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </div>
      </div>

      {receipt && (
        <div className="mb-8 rounded-2xl border border-teal-200 dark:border-teal-900 bg-teal-50 dark:bg-teal-950/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#12B8A6] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-semibold text-base text-teal-950 dark:text-teal-100">
                Leave request submitted successfully
              </h2>
              <p className="text-sm text-teal-800 dark:text-teal-200 mt-0.5">
                Reference <span className="font-mono-data font-semibold">{receipt.applicationId}</span>{' '}
                for {receipt.studentName} ({receipt.days} day{receipt.days === 1 ? '' : 's'},{' '}
                {receipt.leaveType}) is now <strong>{receipt.status}</strong> and will move to the
                HOD after verification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              navigate(
                session.role === 'student'
                  ? '/student-dashboard'
                  : session.role === 'class_advisor'
                    ? '/class-advisor'
                    : session.role === 'hod'
                      ? '/hod-dashboard'
                      : '/leaves'
              )
            }
            className="sc-btn sc-btn-success px-4 py-2.5 rounded-xl text-xs shrink-0"
          >
            {session.role === 'student' ? 'View My Applications' : 'View Queue'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <form onSubmit={handleOpenConfirm} noValidate className="sc-card p-5 sm:p-7 space-y-6">
        <div>
          <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            01. Student Information
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="leave-student-name"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Student Name *
              </label>
              <input
                id="leave-student-name"
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  clearError('studentName');
                }}
                aria-invalid={Boolean(errors.studentName)}
                aria-describedby={errors.studentName ? 'leave-student-name-error' : undefined}
                placeholder="e.g., Ananya Krishnan"
                className="sc-input w-full h-11 px-4 text-sm"
              />
              {errors.studentName && (
                <p id="leave-student-name-error" className="text-xs text-rose-600 mt-1">
                  {errors.studentName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="leave-student-id"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Student ID *
              </label>
              <input
                id="leave-student-id"
                type="text"
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  clearError('studentId');
                }}
                aria-invalid={Boolean(errors.studentId)}
                aria-describedby={errors.studentId ? 'leave-student-id-error' : undefined}
                placeholder="e.g., SC2026-CS014"
                className="sc-input w-full h-11 px-4 text-sm font-mono-data"
              />
              {errors.studentId && (
                <p id="leave-student-id-error" className="text-xs text-rose-600 mt-1">
                  {errors.studentId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="leave-department"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Department *
              </label>
              <select
                id="leave-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="sc-input w-full h-11 px-4 text-sm"
              >
                {data.departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="leave-year"
                  className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                >
                  Year *
                </label>
                <select
                  id="leave-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value as AcademicYear)}
                  className="sc-input w-full h-11 px-4 text-sm"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="leave-section"
                  className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                >
                  Section *
                </label>
                <select
                  id="leave-section"
                  value={section}
                  onChange={(e) => setSection(e.target.value as ClassSection)}
                  className="sc-input w-full h-11 px-4 text-sm"
                >
                  {CLASS_SECTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      Section {sec}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Assigned Class Advisor Routing Preview */}
          <div className="mt-4 rounded-xl bg-[#F5F7FF] dark:bg-slate-950 border border-[#4169E1]/20 dark:border-slate-800 px-4 py-3 flex items-center gap-3 text-xs">
            <UserCheck className="w-4 h-4 text-[#4169E1] shrink-0" />
            <p className="text-slate-700 dark:text-slate-200">
              {assignedAdvisor ? (
                <>
                  Workflow: <strong>Student</strong> →{' '}
                  <strong className="text-[#172B75] dark:text-indigo-200">
                    {assignedAdvisor.advisorName}
                  </strong>{' '}
                  (Class Advisor, {department} · {year} · Sec {section}) → <strong>HOD Final Decision</strong>
                </>
              ) : (
                <>
                  No specific Class Advisor is mapped to {department} · {year} · Sec {section} yet —
                  your request will be queued as <strong>Pending with Class Advisor</strong> for department assignment.
                </>
              )}
            </p>
          </div>
        </div>

        <div>
          <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            02. Leave Schedule &amp; Details
          </h2>

          <div className="mt-5 space-y-5">
            <div>
              <p
                id="leave-type-label"
                className="text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-2"
              >
                Leave Type *
              </p>
              <div
                role="radiogroup"
                aria-labelledby="leave-type-label"
                className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
              >
                {LEAVE_TYPES.map((type) => {
                  const active = leaveType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setLeaveType(type)}
                      className={`sc-btn py-2.5 px-3 rounded-xl text-xs ${
                        active ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                      }`}
                    >
                      {type.replace(' Leave', '')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label
                  htmlFor="leave-from"
                  className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                >
                  From Date *
                </label>
                <input
                  id="leave-from"
                  type="date"
                  min={today}
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    clearError('fromDate');
                  }}
                  aria-invalid={Boolean(errors.fromDate)}
                  aria-describedby={errors.fromDate ? 'leave-from-error' : undefined}
                  className="sc-input w-full h-11 px-4 text-sm tabular-nums"
                />
                {errors.fromDate && (
                  <p id="leave-from-error" className="text-xs text-rose-600 mt-1">
                    {errors.fromDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="leave-to"
                  className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                >
                  To Date *
                </label>
                <input
                  id="leave-to"
                  type="date"
                  value={toDate}
                  min={fromDate > today ? fromDate : today}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    clearError('toDate');
                  }}
                  aria-invalid={Boolean(errors.toDate)}
                  aria-describedby={errors.toDate ? 'leave-to-error' : undefined}
                  className="sc-input w-full h-11 px-4 text-sm tabular-nums"
                />
                {errors.toDate && (
                  <p id="leave-to-error" className="text-xs text-rose-600 mt-1">
                    {errors.toDate}
                  </p>
                )}
              </div>

              <div>
                <p className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5">
                  Number of Days
                </p>
                <div className="h-11 px-4 rounded-xl bg-[#F1EDFF] dark:bg-[#1e1b46] flex items-center gap-2 text-sm font-outfit font-bold text-[#6639C6] dark:text-[#c4b5fd] tabular-nums">
                  <Calendar className="w-4 h-4 shrink-0" />
                  {days > 0 ? `${days} day${days === 1 ? '' : 's'}` : 'Invalid range'}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="leave-reason"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Reason for Leave *
              </label>
              <textarea
                id="leave-reason"
                rows={4}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  clearError('reason');
                }}
                aria-invalid={Boolean(errors.reason)}
                aria-describedby={errors.reason ? 'leave-reason-error' : undefined}
                placeholder="State the reason clearly so your advisor can review without follow-up delays..."
                className="sc-input w-full p-4 text-sm resize-y"
              />
              {errors.reason && (
                <p id="leave-reason-error" className="text-xs text-rose-600 mt-1">
                  {errors.reason}
                </p>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            03. Contacts &amp; Supporting Document
          </h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="leave-phone"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Contact Number *
              </label>
              <input
                id="leave-phone"
                type="tel"
                value={contactNumber}
                onChange={(e) => {
                  setContactNumber(e.target.value);
                  clearError('contactNumber');
                }}
                aria-invalid={Boolean(errors.contactNumber)}
                aria-describedby={errors.contactNumber ? 'leave-phone-error' : undefined}
                placeholder="+91 98451 11204"
                className="sc-input w-full h-11 px-4 text-sm tabular-nums"
              />
              {errors.contactNumber && (
                <p id="leave-phone-error" className="text-xs text-rose-600 mt-1">
                  {errors.contactNumber}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="leave-emergency"
                className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
              >
                Emergency / Guardian Contact *
              </label>
              <input
                id="leave-emergency"
                type="tel"
                value={emergencyContact}
                onChange={(e) => {
                  setEmergencyContact(e.target.value);
                  clearError('emergencyContact');
                }}
                aria-invalid={Boolean(errors.emergencyContact)}
                aria-describedby={errors.emergencyContact ? 'leave-emergency-error' : undefined}
                placeholder="+91 98451 88100"
                className="sc-input w-full h-11 px-4 text-sm tabular-nums"
              />
              {errors.emergencyContact && (
                <p id="leave-emergency-error" className="text-xs text-rose-600 mt-1">
                  {errors.emergencyContact}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="leave-document"
              className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
            >
              Upload Supporting Document (Optional)
            </label>
            <div className="rounded-2xl border-2 border-dashed border-[#4169E1]/30 dark:border-[#8755E8]/35 bg-[#F5F7FF] dark:bg-[#0d142d] p-5 hover:border-[#4169E1]/60 transition-colors">
              {documentName ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {documentDataUrl ? (
                      <img
                        src={documentDataUrl}
                        alt="Uploaded document preview"
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <FileText className="w-8 h-8 text-accent-primary shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#172B75] dark:text-white truncate">
                        {documentName}
                      </p>
                      <p className="text-xs text-slate-500">Attached to this application</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDocumentName('');
                      setDocumentDataUrl('');
                    }}
                    className="sc-btn sc-btn-soft-danger px-3 py-1.5 rounded-lg text-xs self-start sm:self-auto"
                  >
                    <X className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <label className="group flex flex-col items-center justify-center text-center cursor-pointer py-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.985]">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#4169E1] to-[#8755E8] text-white flex items-center justify-center mb-3 shadow-md transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-display font-medium text-[#172B75] dark:text-slate-100">
                    Click to attach medical note, invitation letter, or image
                  </span>
                  <span className="text-xs text-slate-500 mt-1">PDF, JPG, or PNG · Max 4 MB</span>
                  <input
                    id="leave-document"
                    type="file"
                    accept="image/jpeg,image/png,.pdf"
                    aria-describedby={errors.document ? 'leave-document-error' : undefined}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
              {errors.document && (
                <p id="leave-document-error" className="text-xs text-rose-600 mt-2">
                  {errors.document}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleReset(true)}
            className="sc-btn sc-btn-secondary px-5 py-3 rounded-xl text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Form
          </button>
          <button
            type="submit"
            className="sc-btn sc-btn-primary px-6 py-3 rounded-xl text-sm"
          >
            Review &amp; Submit Application
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Confirm Leave Application"
        subtitle="Please verify these details before saving your request."
        size="md"
      >
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Student</dt>
            <dd className="font-semibold text-right">
              {studentName} ({studentId.toUpperCase()})
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Department, Year &amp; Sec</dt>
            <dd className="font-medium text-right">
              {department} · {year} · Sec {section}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Leave Type</dt>
            <dd className="font-semibold text-accent-primary">{leaveType}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Duration</dt>
            <dd className="font-medium tabular-nums text-right">
              {formatShortDate(fromDate)} – {formatShortDate(toDate)} ({days}d)
            </dd>
          </div>
          {documentName && (
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Attachment</dt>
              <dd className="font-medium truncate max-w-[220px]">{documentName}</dd>
            </div>
          )}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div>
              <dt className="text-xs text-slate-500 mb-1">Reason</dt>
              <dd className="text-slate-700 dark:text-slate-300 leading-relaxed">{reason}</dd>
            </div>
          </div>
        </dl>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-sm"
          >
            Back to Edit
          </button>
          <button
            type="button"
            onClick={handleFinalSubmit}
            className="sc-btn sc-btn-primary px-5 py-2 rounded-xl text-sm"
          >
            Confirm Submission
          </button>
        </div>
      </Modal>
    </div>
  );
}

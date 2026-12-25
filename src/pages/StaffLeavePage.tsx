import { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  FilePlus2,
  FileText,
  History,
  MessageSquareText,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { STAFF_LEAVE_TYPES } from '@/src/data/seedData';
import {
  calculateLeaveDays,
  formatShortDate,
  isValidPhone,
  todayLocalDate,
} from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { StaffLeaveApplication, StaffLeaveStatus, StaffLeaveType } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

export function StaffLeavePage() {
  const {
    data,
    activeFaculty,
    setActiveFacultyId,
    submitStaffLeave,
  } = useCampus();

  const today = todayLocalDate();
  const [mainTab, setMainTab] = useState<'my' | 'apply' | 'history'>('my');
  const [statusFilter, setStatusFilter] = useState<'All' | StaffLeaveStatus>('All');
  const [viewing, setViewing] = useState<StaffLeaveApplication | null>(null);

  // Application form state
  const [leaveType, setLeaveType] = useState<StaffLeaveType>('Casual Leave');
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [reason, setReason] = useState('');
  const [contactNumber, setContactNumber] = useState(activeFaculty?.phone ?? '');
  const [documentName, setDocumentName] = useState('');
  const [documentDataUrl, setDocumentDataUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const days = useMemo(() => calculateLeaveDays(fromDate, toDate), [fromDate, toDate]);

  const myStaffLeaves = useMemo(() => {
    if (!activeFaculty) return [];
    return data.staffLeaves.filter((l) => l.staffId === activeFaculty.facultyId);
  }, [data.staffLeaves, activeFaculty]);

  const counts = useMemo(
    () => ({
      total: myStaffLeaves.length,
      pendingHod: myStaffLeaves.filter((l) => l.status === 'Pending with HOD').length,
      pendingPrincipal: myStaffLeaves.filter((l) => l.status === 'Pending with Principal/Admin').length,
      approved: myStaffLeaves.filter((l) => l.status === 'Approved').length,
      rejected: myStaffLeaves.filter((l) => l.status === 'Rejected').length,
    }),
    [myStaffLeaves]
  );

  const filteredList = useMemo(() => {
    if (statusFilter === 'All') return myStaffLeaves;
    return myStaffLeaves.filter((l) => l.status === statusFilter);
  }, [myStaffLeaves, statusFilter]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFaculty) return;
    const next: Record<string, string> = {};
    if (!fromDate || fromDate < today) next.fromDate = 'Start date cannot be in the past.';
    else if (!toDate || toDate < fromDate) next.toDate = 'Select a valid date range.';
    if (!next.fromDate && !next.toDate && days > 45) {
      next.toDate = 'Single staff leave request cannot exceed 45 days.';
    }
    if (reason.trim().length < 10) next.reason = 'Enter at least 10 characters explaining the leave.';
    if (!isValidPhone(contactNumber)) {
      next.contactNumber = 'Enter a valid contact number.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    submitStaffLeave({
      staffId: activeFaculty.facultyId,
      staffName: activeFaculty.name,
      department: activeFaculty.department,
      designation: activeFaculty.designation,
      leaveType,
      fromDate,
      toDate,
      days,
      reason: reason.trim(),
      contactNumber: contactNumber.trim(),
      documentName: documentName || undefined,
      documentDataUrl: documentDataUrl || undefined,
    });

    setReason('');
    setDocumentName('');
    setDocumentDataUrl('');
    setFromDate(today);
    setToDate(today);
    setErrors({});
    setMainTab('my');
  };

  return (
    <div className="space-y-6">
      {/* Staff Portal Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F1B4C] via-[#172B75] to-[#6639C6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.6)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-35" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge name={activeFaculty?.name ?? 'Staff'} size="lg" />
            <div className="min-w-0">
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                Staff Leave Management
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight truncate">
                {activeFaculty?.name ?? 'Select Staff Member'}
              </h1>
              {activeFaculty && (
                <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 truncate">
                  {activeFaculty.facultyId} · {activeFaculty.designation} · {activeFaculty.department}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
            <div>
              <label
                htmlFor="active-staff-select"
                className="block text-[11px] font-medium text-indigo-100 mb-1"
              >
                Active Faculty / Staff Profile
              </label>
              <select
                id="active-staff-select"
                value={activeFaculty?.facultyId ?? ''}
                onChange={(e) => {
                  const id = e.target.value;
                  setActiveFacultyId(id);
                  const found = data.faculty.find((f) => f.facultyId === id);
                  if (found) setContactNumber(found.phone);
                }}
                className="h-10 w-full sm:w-64 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
              >
                {data.faculty.map((f) => (
                  <option key={f.id} value={f.facultyId} className="text-slate-900">
                    {f.name} ({f.facultyId})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setMainTab('apply')}
              className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-sm shrink-0"
            >
              <FilePlus2 className="w-4 h-4" />
              Apply Staff Leave
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: counts.total, icon: ClipboardList, gradient: 'bg-gradient-royal-card' },
          {
            label: 'Pending (HOD / Principal)',
            value: counts.pendingHod + counts.pendingPrincipal,
            icon: Clock3,
            gradient: 'bg-gradient-amber-card',
          },
          { label: 'Approved', value: counts.approved, icon: CheckCircle2, gradient: 'bg-gradient-emerald-card' },
          { label: 'Rejected', value: counts.rejected, icon: XCircle, gradient: 'bg-gradient-rose-card' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`${card.gradient} rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)]`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-xs font-medium text-white/90 mt-1">{card.label}</p>
            </div>
          );
        })}
      </section>

      {/* Main Module Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMainTab('my')}
          className={`sc-btn px-4 py-2 rounded-xl text-xs ${
            mainTab === 'my' ? 'sc-btn-tab-active' : 'sc-btn-secondary'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          My Leave Applications ({counts.total})
        </button>
        <button
          type="button"
          onClick={() => setMainTab('apply')}
          className={`sc-btn px-4 py-2 rounded-xl text-xs ${
            mainTab === 'apply' ? 'sc-btn-tab-active' : 'sc-btn-secondary'
          }`}
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          Apply Staff Leave
        </button>
        <button
          type="button"
          onClick={() => setMainTab('history')}
          className={`sc-btn px-4 py-2 rounded-xl text-xs ${
            mainTab === 'history' ? 'sc-btn-tab-active' : 'sc-btn-secondary'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Leave History
        </button>
      </div>

      {mainTab === 'apply' && activeFaculty && (
        <form onSubmit={handleSubmit} className="sc-card p-5 sm:p-7 space-y-6">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-bold text-lg text-[#172B75] dark:text-white">
              Staff Leave Application Form
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Workflow: Staff → Department HOD Verification → Principal / Admin Final Decision
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-[#F5F7FF] dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div>
              <p className="text-slate-500">Staff Name</p>
              <p className="font-semibold text-[#172B75] dark:text-white mt-0.5">{activeFaculty.name}</p>
            </div>
            <div>
              <p className="text-slate-500">Employee ID</p>
              <p className="font-mono-data font-semibold mt-0.5">{activeFaculty.facultyId}</p>
            </div>
            <div>
              <p className="text-slate-500">Department</p>
              <p className="font-semibold mt-0.5">{activeFaculty.department}</p>
            </div>
            <div>
              <p className="text-slate-500">Designation</p>
              <p className="font-semibold mt-0.5">{activeFaculty.designation}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-2">
              Leave Type *
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {STAFF_LEAVE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setLeaveType(type)}
                  className={`sc-btn py-2.5 px-3 rounded-xl text-xs ${
                    leaveType === type ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                  }`}
                >
                  {type.replace(' Leave', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="staff-leave-from"
                className="block text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1"
              >
                From Date *
              </label>
              <input
                id="staff-leave-from"
                type="date"
                min={today}
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setErrors((prev) => {
                    if (!prev.fromDate && !prev.toDate) return prev;
                    const next = { ...prev };
                    delete next.fromDate;
                    delete next.toDate;
                    return next;
                  });
                }}
                aria-invalid={Boolean(errors.fromDate)}
                className="sc-input w-full h-11 px-3 text-sm tabular-nums"
              />
              {errors.fromDate && <p className="text-xs text-rose-600 mt-1">{errors.fromDate}</p>}
            </div>
            <div>
              <label
                htmlFor="staff-leave-to"
                className="block text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1"
              >
                To Date *
              </label>
              <input
                id="staff-leave-to"
                type="date"
                value={toDate}
                min={fromDate > today ? fromDate : today}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setErrors((prev) => {
                    if (!prev.toDate) return prev;
                    const next = { ...prev };
                    delete next.toDate;
                    return next;
                  });
                }}
                aria-invalid={Boolean(errors.toDate)}
                className="sc-input w-full h-11 px-3 text-sm tabular-nums"
              />
              {errors.toDate && <p className="text-xs text-rose-600 mt-1">{errors.toDate}</p>}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1">
                Total Days
              </p>
              <div className="h-11 px-4 rounded-xl bg-[#F1EDFF] dark:bg-[#1e1b46] flex items-center gap-2 text-sm font-outfit font-bold text-[#6639C6] dark:text-[#c4b5fd] tabular-nums">
                <Calendar className="w-4 h-4 shrink-0" />
                {days > 0 ? `${days} day${days === 1 ? '' : 's'}` : 'Invalid range'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="staff-leave-contact"
                className="block text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1"
              >
                Contact Number *
              </label>
              <input
                id="staff-leave-contact"
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                aria-invalid={Boolean(errors.contactNumber)}
                className="sc-input w-full h-11 px-3 text-sm tabular-nums"
              />
              {errors.contactNumber && (
                <p className="text-xs text-rose-600 mt-1">{errors.contactNumber}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="staff-leave-document"
                className="block text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1"
              >
                Supporting Document (Optional)
              </label>
              <div className="h-11 px-3 rounded-xl border border-dashed border-[#4169E1]/40 bg-[#F5F7FF] dark:bg-slate-950 flex items-center justify-between gap-2">
                {documentName ? (
                  <>
                    <span className="text-xs font-medium truncate">{documentName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setDocumentName('');
                        setDocumentDataUrl('');
                      }}
                      className="text-rose-600 p-1"
                      aria-label="Remove document"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer w-full">
                    <Upload className="w-4 h-4 text-accent-primary shrink-0" />
                    <span>Upload PDF / JPG / PNG (max 4 MB)</span>
                    <input
                      id="staff-leave-document"
                      type="file"
                      accept="image/jpeg,image/png,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {errors.document && <p className="text-xs text-rose-600 mt-1">{errors.document}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172B75] dark:text-slate-200 mb-1">
              Reason &amp; Class Coverage Details *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain leave reason and mention alternate lecture/lab arrangement..."
              className="sc-input w-full p-3.5 text-sm"
            />
            {errors.reason && <p className="text-xs text-rose-600 mt-1">{errors.reason}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMainTab('my')}
              className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="sc-btn sc-btn-primary px-6 py-2.5 rounded-xl text-sm">
              Submit Staff Leave
            </button>
          </div>
        </form>
      )}

      {(mainTab === 'my' || mainTab === 'history') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'All', count: counts.total },
                { key: 'Pending with HOD', count: counts.pendingHod },
                { key: 'Pending with Principal/Admin', count: counts.pendingPrincipal },
                { key: 'Approved', count: counts.approved },
                { key: 'Rejected', count: counts.rejected },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`sc-btn px-3.5 py-1.5 rounded-xl text-xs tabular-nums ${
                  statusFilter === tab.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                }`}
              >
                {tab.key} ({tab.count})
              </button>
            ))}
          </div>

          {filteredList.length === 0 ? (
            <div className="sc-card p-10 text-center">
              <p className="font-display font-semibold text-[#172B75] dark:text-white">
                No staff leave applications found
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Submit a new staff leave application to route it to your department HOD.
              </p>
            </div>
          ) : mainTab === 'my' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredList.map((item) => (
                <article key={item.id} className="sc-card p-5 flex flex-col gap-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-data text-[11px] font-semibold text-accent-primary">
                        {item.applicationId}
                      </p>
                      <h3 className="font-display font-semibold text-base text-[#172B75] dark:text-white mt-0.5">
                        {item.leaveType}
                      </h3>
                    </div>
                    <StatusText status={item.status} />
                  </div>

                  {/* Mini 3-step Staff Progress */}
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      1. Submitted
                    </span>
                    <span className="text-slate-300">→</span>
                    <span
                      className={`px-2 py-0.5 rounded ${
                        item.hodReviewedBy
                          ? item.status === 'Rejected' && !item.principalReviewedBy
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      2. HOD
                    </span>
                    <span className="text-slate-300">→</span>
                    <span
                      className={`px-2 py-0.5 rounded ${
                        item.principalReviewedBy
                          ? item.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : item.status === 'Pending with Principal/Admin'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      3. Principal/Admin
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d) ·
                    Applied {formatShortDate(item.appliedDate)}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {item.reason}
                  </p>

                  <div className="rounded-xl p-3 bg-[#F5F7FF] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs">
                    <p className="font-semibold text-[#172B75] dark:text-slate-200 flex items-center gap-1.5 mb-0.5">
                      <MessageSquareText className="w-3.5 h-3.5" />
                      Latest Remarks
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {item.principalRemarks || item.hodRemarks || 'Awaiting Department HOD review.'}
                    </p>
                  </div>

                  <div className="mt-auto flex justify-end">
                    <button
                      type="button"
                      onClick={() => setViewing(item)}
                      className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Timeline
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="sc-card overflow-hidden min-w-0">
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Application ID</th>
                      <th className="px-4 py-3">Leave Type</th>
                      <th className="px-4 py-3">Applied</th>
                      <th className="px-4 py-3">Dates &amp; Days</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Remarks</th>
                      <th className="px-5 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredList.map((item) => (
                      <tr key={item.id}>
                        <td className="px-5 py-3 font-mono-data text-xs">{item.applicationId}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{item.leaveType}</td>
                        <td className="px-4 py-3 text-xs tabular-nums">{formatShortDate(item.appliedDate)}</td>
                        <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">
                          {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d)
                        </td>
                        <td className="px-4 py-3"><StatusText status={item.status} /></td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                          {item.remarks ?? 'Awaiting review'}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setViewing(item)}
                            className="sc-btn sc-btn-soft-primary px-2.5 py-1 rounded-lg text-xs"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Details & Timeline Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Staff Leave ${viewing.applicationId}` : ''}
        subtitle={
          viewing ? `${viewing.staffName} (${viewing.staffId}) · ${viewing.designation}` : ''
        }
        size="lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display font-semibold text-lg text-[#172B75] dark:text-white">
                  {viewing.leaveType}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {formatShortDate(viewing.fromDate)} – {formatShortDate(viewing.toDate)} ({viewing.days}d)
                </p>
              </div>
              <StatusText status={viewing.status} />
            </div>

            <p className="text-sm bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {viewing.reason}
            </p>

            {viewing.documentName && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {viewing.documentDataUrl ? (
                  <img
                    src={viewing.documentDataUrl}
                    alt={viewing.documentName}
                    className="w-14 h-14 rounded-lg object-cover"
                  />
                ) : (
                  <FileText className="w-5 h-5 text-accent-primary shrink-0" />
                )}
                <span className="text-xs font-medium truncate">{viewing.documentName}</span>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Complete Approval History
              </p>
              <ul className="space-y-1.5">
                {(viewing.decisionHistory ?? []).map((entry, idx) => (
                  <li
                    key={`${entry.date}-${idx}`}
                    className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                  >
                    <span>
                      <strong>{entry.stage ?? entry.status}</strong> by {entry.actor} — {entry.remarks}
                    </span>
                    <span className="text-slate-400 tabular-nums shrink-0">
                      {entry.timestamp ?? formatShortDate(entry.date)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock3,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useCampus } from '@/src/lib/store';
import { isStudentLeavePending } from '@/src/lib/workflow';
import type { LeaveApplication, StudentLeaveStatus } from '@/src/types/campus';
import { formatShortDate } from '@/src/lib/exportUtils';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { StatusText } from '@/src/components/ui/StatusText';
import { Modal } from '@/src/components/ui/Modal';

interface FacultyDashboardPageProps {
  initialView?: 'overview' | 'requests';
}

export function FacultyDashboardPage({ initialView = 'requests' }: FacultyDashboardPageProps) {
  const {
    data,
    activeFaculty,
    setActiveFacultyId,
    getAssignedClasses,
    navigate,
  } = useCampus();

  const [statusTab, setStatusTab] = useState<'All' | StudentLeaveStatus>('Pending with Class Advisor');
  const [viewing, setViewing] = useState<LeaveApplication | null>(null);

  const assignedClasses = useMemo(
    () => (activeFaculty ? getAssignedClasses(activeFaculty.facultyId) : []),
    [activeFaculty, getAssignedClasses]
  );

  const deptLeaves = useMemo(
    () =>
      activeFaculty
        ? data.leaves.filter((l) => l.department === activeFaculty.department)
        : data.leaves,
    [data.leaves, activeFaculty]
  );

  const counts = useMemo(
    () => ({
      All: deptLeaves.length,
      'Pending with Class Advisor': deptLeaves.filter(
        (l) => l.status === 'Pending with Class Advisor'
      ).length,
      'Pending with HOD': deptLeaves.filter((l) => l.status === 'Pending with HOD').length,
      Approved: deptLeaves.filter((l) => l.status === 'Approved').length,
      Rejected: deptLeaves.filter((l) => l.status === 'Rejected').length,
    }),
    [deptLeaves]
  );

  const filtered = useMemo(() => {
    if (statusTab === 'All') return deptLeaves;
    return deptLeaves.filter((l) => l.status === statusTab);
  }, [deptLeaves, statusTab]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.6)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-40" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge name={activeFaculty?.name ?? 'Faculty'} size="lg" />
            <div className="min-w-0">
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide">
                {initialView === 'overview' ? 'Faculty Overview' : 'Department Student Leave View'}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight truncate">
                {activeFaculty?.name ?? 'Faculty Member'}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 truncate">
                {activeFaculty
                  ? `${activeFaculty.designation} · ${activeFaculty.department} · ${assignedClasses.length} assigned class${assignedClasses.length === 1 ? '' : 'es'}`
                  : 'Use the Class Advisor or Staff Leave portal for workflow actions.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2.5 shrink-0">
            <div>
              <label
                htmlFor="legacy-faculty-select"
                className="block text-[11px] font-medium text-indigo-100 mb-1"
              >
                Active Faculty Member
              </label>
              <select
                id="legacy-faculty-select"
                value={activeFaculty?.facultyId ?? ''}
                onChange={(e) => setActiveFacultyId(e.target.value)}
                className="h-10 w-56 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
              >
                {data.faculty.map((f) => (
                  <option key={f.id} value={f.facultyId} className="text-slate-900">
                    {f.name} · {f.department}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => navigate('/class-advisor')}
              className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-xs"
            >
              <UserCheck className="w-4 h-4" />
              Class Advisor Portal
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/staff-leaves')}
              className="sc-btn sc-btn-glass px-4 py-2.5 rounded-xl text-xs"
            >
              <Briefcase className="w-4 h-4" />
              My Staff Leave
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'With Class Advisor',
            value: counts['Pending with Class Advisor'],
            icon: UserCheck,
            gradient: 'bg-gradient-amber-card',
            tab: 'Pending with Class Advisor' as const,
          },
          {
            label: 'With HOD',
            value: counts['Pending with HOD'],
            icon: Clock3,
            gradient: 'bg-gradient-violet-card',
            tab: 'Pending with HOD' as const,
          },
          {
            label: 'Approved',
            value: counts.Approved,
            icon: CheckCircle2,
            gradient: 'bg-gradient-emerald-card',
            tab: 'Approved' as const,
          },
          {
            label: 'Rejected',
            value: counts.Rejected,
            icon: XCircle,
            gradient: 'bg-gradient-rose-card',
            tab: 'Rejected' as const,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusTab(card.tab)}
              className={`${card.gradient} text-left rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-0.5 transition-transform`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-xs font-medium text-white/90 mt-1">{card.label}</p>
            </button>
          );
        })}
      </section>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'All', label: 'All' },
            { key: 'Pending with Class Advisor', label: 'With Advisor' },
            { key: 'Pending with HOD', label: 'With HOD' },
            { key: 'Approved', label: 'Approved' },
            { key: 'Rejected', label: 'Rejected' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setStatusTab(t.key)}
            className={`sc-btn px-3.5 py-2 rounded-xl text-xs tabular-nums ${
              statusTab === t.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
            }`}
          >
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      <div className="sc-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No applications in this stage for {activeFaculty?.department ?? 'this department'}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-4 py-3">Student &amp; Class</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-mono-data text-xs">{leave.applicationId}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">{leave.studentName}</p>
                      <p className="text-xs text-slate-500 font-mono-data">
                        {leave.studentId} · {leave.year} · Sec {leave.section ?? 'A'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{leave.leaveType}</td>
                    <td className="px-4 py-3 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {formatShortDate(leave.fromDate)} – {formatShortDate(leave.toDate)} ({leave.days}d)
                    </td>
                    <td className="px-4 py-3">
                      <StatusText status={leave.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setViewing(leave)}
                        className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
                      >
                        {isStudentLeavePending(leave.status) ? 'Inspect' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Application ${viewing.applicationId}` : ''}
        subtitle={viewing ? `${viewing.studentName} · ${viewing.department}` : ''}
        size="md"
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold">{viewing.leaveType}</span>
              <StatusText status={viewing.status} />
            </div>
            <p className="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              {viewing.reason}
            </p>
            <p className="text-xs text-slate-500">
              To verify and forward requests for your assigned class, open the dedicated{' '}
              <strong>Class Advisor Portal</strong>.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-xs"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewing(null);
                  navigate('/class-advisor');
                }}
                className="sc-btn sc-btn-primary px-4 py-2 rounded-xl text-xs"
              >
                Open Class Advisor Portal
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

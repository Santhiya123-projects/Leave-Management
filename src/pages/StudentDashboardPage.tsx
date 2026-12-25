import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  FilePlus2,
  FileText,
  MessageSquareText,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { formatShortDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import { isStudentLeavePending } from '@/src/lib/workflow';
import type { LeaveApplication, StudentLeaveStatus } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

type StatusTab = 'All' | 'Pending' | StudentLeaveStatus;

function StudentStageTracker({ status }: { status: StudentLeaveStatus }) {
  const step1Done = true;
  const step2Done =
    status === 'Pending with HOD' || status === 'Approved' || status === 'Rejected';
  const step2Active = status === 'Pending with Class Advisor';
  const step3Done = status === 'Approved';
  const step3Rejected = status === 'Rejected';
  const step3Active = status === 'Pending with HOD';

  const pillClass = (done: boolean, active: boolean, rejected = false) =>
    rejected
      ? 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900'
      : done
        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900'
        : active
          ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900'
          : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
      <span className={`px-2 py-0.5 rounded-full border ${pillClass(step1Done, false)}`}>
        1. Submitted
      </span>
      <span className="text-slate-300 dark:text-slate-600">→</span>
      <span className={`px-2 py-0.5 rounded-full border ${pillClass(step2Done, step2Active)}`}>
        2. Class Advisor
      </span>
      <span className="text-slate-300 dark:text-slate-600">→</span>
      <span
        className={`px-2 py-0.5 rounded-full border ${pillClass(step3Done, step3Active, step3Rejected)}`}
      >
        3. {step3Rejected ? 'Rejected' : step3Done ? 'HOD Approved' : 'HOD Decision'}
      </span>
    </div>
  );
}

export function StudentDashboardPage() {
  const { data, activeStudent, setActiveStudentId, getAdvisorForClass, navigate } = useCampus();
  const [statusTab, setStatusTab] = useState<StatusTab>('All');
  const [viewing, setViewing] = useState<LeaveApplication | null>(null);

  const myAdvisor = useMemo(() => {
    if (!activeStudent) return undefined;
    return getAdvisorForClass(
      activeStudent.department,
      activeStudent.year,
      activeStudent.section ?? 'A'
    );
  }, [activeStudent, getAdvisorForClass]);

  const myLeaves = useMemo(() => {
    if (!activeStudent) return [];
    return data.leaves.filter(
      (l) => l.studentId.toUpperCase() === activeStudent.studentId.toUpperCase()
    );
  }, [data.leaves, activeStudent]);

  const counts = useMemo(() => {
    const pendingAdvisor = myLeaves.filter((l) => l.status === 'Pending with Class Advisor').length;
    const pendingHod = myLeaves.filter((l) => l.status === 'Pending with HOD').length;
    const approvedItems = myLeaves.filter((l) => l.status === 'Approved');
    const approvedDays = approvedItems.reduce((sum, l) => sum + l.days, 0);
    const rejected = myLeaves.filter((l) => l.status === 'Rejected').length;
    return {
      total: myLeaves.length,
      pendingTotal: pendingAdvisor + pendingHod,
      pendingAdvisor,
      pendingHod,
      approved: approvedItems.length,
      approvedDays,
      rejected,
    };
  }, [myLeaves]);

  const filtered = useMemo(() => {
    if (statusTab === 'All') return myLeaves;
    if (statusTab === 'Pending') return myLeaves.filter((l) => isStudentLeavePending(l.status));
    return myLeaves.filter((l) => l.status === statusTab);
  }, [myLeaves, statusTab]);

  return (
    <div className="space-y-6">
      {/* Student Profile Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#12B8A6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.55)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-35" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge name={activeStudent?.name ?? 'Student'} size="lg" />
            <div className="min-w-0">
              <p className="font-outfit text-xs font-semibold text-[#A7F3D0] tracking-wide">
                Student Leave Management
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight truncate">
                {activeStudent?.name ?? 'No Student Selected'}
              </h1>
              {activeStudent && (
                <div className="text-xs sm:text-sm text-indigo-100 mt-0.5 space-y-0.5">
                  <p className="truncate tabular-nums">
                    {activeStudent.studentId} · {activeStudent.department} · {activeStudent.year} ·
                    Sec {activeStudent.section ?? 'A'} · Attendance {activeStudent.attendanceRate}%
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-white/90">
                    <UserCheck className="w-3.5 h-3.5 text-[#A7F3D0]" />
                    Class Advisor:{' '}
                    <strong>{myAdvisor ? myAdvisor.advisorName : 'Not yet assigned'}</strong>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
            <div>
              <label
                htmlFor="active-student-select"
                className="block text-[11px] font-medium text-indigo-100 mb-1"
              >
                Switch Student Profile
              </label>
              <select
                id="active-student-select"
                value={activeStudent?.studentId ?? ''}
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="h-10 w-full sm:w-60 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
              >
                {data.students.map((s) => (
                  <option key={s.id} value={s.studentId} className="text-slate-900">
                    {s.name} ({s.studentId} · Sec {s.section ?? 'A'})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => navigate('/apply')}
              className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-sm shrink-0"
            >
              <FilePlus2 className="w-4 h-4" />
              Apply for Leave
            </button>
          </div>
        </div>
      </section>

      {/* 4 Live KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Applications',
            value: counts.total,
            sub: 'All submitted requests',
            icon: ClipboardList,
            gradient: 'bg-gradient-royal-card',
            tab: 'All' as StatusTab,
          },
          {
            label: 'In Review (Pending)',
            value: counts.pendingTotal,
            sub: `${counts.pendingAdvisor} Advisor · ${counts.pendingHod} HOD`,
            icon: Clock3,
            gradient: 'bg-gradient-amber-card',
            tab: 'Pending' as StatusTab,
          },
          {
            label: 'Approved',
            value: counts.approved,
            sub: `${counts.approvedDays} approved day${counts.approvedDays === 1 ? '' : 's'}`,
            icon: CheckCircle2,
            gradient: 'bg-gradient-emerald-card',
            tab: 'Approved' as StatusTab,
          },
          {
            label: 'Rejected',
            value: counts.rejected,
            sub: 'View advisor / HOD remarks',
            icon: XCircle,
            gradient: 'bg-gradient-rose-card',
            tab: 'Rejected' as StatusTab,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusTab(card.tab)}
              className={`${card.gradient} text-left rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-1 active:scale-[0.985] transition-transform duration-200 cursor-pointer`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-xs font-medium text-white/95 mt-1">{card.label}</p>
              <p className="text-[11px] text-white/75 mt-0.5 tabular-nums">{card.sub}</p>
            </button>
          );
        })}
      </section>

      {/* My Leave Applications */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
              My Leave Applications
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track each stage: Student → Class Advisor → HOD → Final Decision.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'All', label: 'All', count: counts.total },
                {
                  key: 'Pending with Class Advisor',
                  label: 'With Advisor',
                  count: counts.pendingAdvisor,
                },
                { key: 'Pending with HOD', label: 'With HOD', count: counts.pendingHod },
                { key: 'Approved', label: 'Approved', count: counts.approved },
                { key: 'Rejected', label: 'Rejected', count: counts.rejected },
              ] as const
            ).map((tab) => {
              const active = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusTab(tab.key)}
                  className={`sc-btn px-3.5 py-1.5 rounded-xl text-xs tabular-nums ${
                    active ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="sc-card p-10 text-center">
            <p className="font-display font-semibold text-[#172B75] dark:text-white">
              {statusTab === 'All'
                ? 'No leave applications submitted yet'
                : `No applications in "${statusTab}"`}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {statusTab === 'All'
                ? 'Submit a new request to track its Class Advisor and HOD approval status here.'
                : 'Try selecting another status tab above.'}
            </p>
            {statusTab === 'All' && (
              <button
                type="button"
                onClick={() => navigate('/apply')}
                className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-xs mt-4"
              >
                <FilePlus2 className="w-4 h-4" />
                Submit Leave Request
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="sc-card p-5 flex flex-col gap-3.5 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono-data text-[11px] font-semibold text-accent-primary">
                      {item.applicationId}
                    </p>
                    <h3 className="font-display font-semibold text-base text-[#172B75] dark:text-white mt-0.5">
                      {item.leaveType}
                    </h3>
                  </div>
                  <StatusText status={item.status} />
                </div>

                <StudentStageTracker status={item.status} />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-accent-primary" />
                    {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d)
                  </span>
                  <span className="text-slate-400">
                    Applied {formatShortDate(item.appliedDate)}
                  </span>
                  {item.documentName && (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <FileText className="w-3.5 h-3.5" />
                      Attachment
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {item.reason}
                </p>

                {/* Separate Stage Remarks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl p-3 border bg-[#F5F7FF] dark:bg-slate-950 border-slate-200/80 dark:border-slate-800">
                    <p className="font-semibold text-[#172B75] dark:text-slate-100 flex items-center gap-1 mb-0.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#4169E1] shrink-0" />
                      Class Advisor
                    </p>
                    {item.advisorReviewedBy ? (
                      <>
                        <p className="text-slate-700 dark:text-slate-300 line-clamp-2">
                          {item.advisorRemarks || 'Verified and forwarded to HOD.'}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {item.advisorReviewedBy} · {item.advisorReviewedDate}
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-400">Awaiting verification</p>
                    )}
                  </div>

                  <div
                    className={`rounded-xl p-3 border ${
                      item.status === 'Approved'
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/60'
                        : item.status === 'Rejected'
                          ? 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200/80 dark:border-rose-900/60'
                          : 'bg-[#F5F7FF] dark:bg-slate-950 border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    <p className="font-semibold text-[#172B75] dark:text-slate-100 flex items-center gap-1 mb-0.5">
                      <MessageSquareText className="w-3.5 h-3.5 shrink-0" />
                      HOD Final Decision
                    </p>
                    {item.hodReviewedBy ? (
                      <>
                        <p className="text-slate-700 dark:text-slate-200 line-clamp-2">
                          {item.hodRemarks || item.remarks || `Request ${item.status.toLowerCase()}.`}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {item.hodReviewedBy} · {item.hodReviewedDate}
                        </p>
                      </>
                    ) : (
                      <p className="text-slate-400">
                        {isStudentLeavePending(item.status)
                          ? item.status === 'Pending with HOD'
                            ? 'Awaiting HOD approval'
                            : 'Queued after advisor'
                          : item.remarks || 'Completed'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-auto pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setViewing(item)}
                    className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Read-only Details Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Application ${viewing.applicationId}` : ''}
        subtitle={
          viewing
            ? `Submitted ${formatShortDate(viewing.appliedDate)}${viewing.appliedTime ? ` at ${viewing.appliedTime}` : ''}`
            : ''
        }
        size="lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display font-semibold text-lg text-[#172B75] dark:text-white">
                  {viewing.leaveType}
                </h3>
                <p className="text-xs text-slate-500 font-mono-data mt-0.5">
                  {viewing.studentName} · {viewing.studentId} · {viewing.department} · Sec{' '}
                  {viewing.section ?? 'A'}
                </p>
              </div>
              <StatusText status={viewing.status} />
            </div>

            <StudentStageTracker status={viewing.status} />

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Duration</dt>
                <dd className="font-semibold mt-0.5 tabular-nums">
                  {formatShortDate(viewing.fromDate)} – {formatShortDate(viewing.toDate)} (
                  {viewing.days} day{viewing.days === 1 ? '' : 's'})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Academic Year &amp; Section</dt>
                <dd className="font-medium mt-0.5">
                  {viewing.year} · Section {viewing.section ?? 'A'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Contact Number</dt>
                <dd className="font-medium mt-0.5 tabular-nums">{viewing.contactNumber}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Emergency Contact</dt>
                <dd className="font-medium mt-0.5 tabular-nums">{viewing.emergencyContact}</dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Reason Submitted</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800 leading-relaxed">
                {viewing.reason}
              </p>
            </div>

            {viewing.documentName && (
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Supporting Document</p>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {viewing.documentDataUrl ? (
                    <img
                      src={viewing.documentDataUrl}
                      alt={viewing.documentName}
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <FileText className="w-6 h-6 text-accent-primary shrink-0" />
                  )}
                  <span className="text-sm font-medium truncate">{viewing.documentName}</span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Approval Timeline &amp; Remarks
              </p>
              {viewing.decisionHistory && viewing.decisionHistory.length > 0 ? (
                <ul className="space-y-1.5">
                  {viewing.decisionHistory.map((entry, idx) => (
                    <li
                      key={`${entry.date}-${idx}`}
                      className="text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F5F7FF] dark:bg-slate-950 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                    >
                      <span>
                        <strong>{entry.status}</strong> by {entry.actor} ({entry.role}) —{' '}
                        {entry.remarks}
                      </span>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {formatShortDate(entry.date)}
                        {entry.timestamp && entry.timestamp.includes(entry.date)
                          ? ` · ${entry.timestamp.slice(entry.date.length).trim()}`
                          : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 bg-[#F5F7FF] dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                  Awaiting Class Advisor verification.
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

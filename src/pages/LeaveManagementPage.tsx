import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Crown,
  Eye,
  FilePlus2,
  FileText,
  Forward,
  Lock,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { LEAVE_TYPES } from '@/src/data/seedData';
import { formatShortDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import { isStudentLeavePending } from '@/src/lib/workflow';
import type { LeaveApplication, StudentLeaveStatus } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

const PAGE_SIZE = 10;

type TabKey = 'All' | StudentLeaveStatus;

export function LeaveManagementPage() {
  const {
    data,
    session,
    navigate,
    setRole,
    advisorReviewStudentLeave,
    hodReviewStudentLeave,
    deleteLeave,
    pushToast,
  } = useCampus();

  const [statusTab, setStatusTab] = useState<TabKey>('All');
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [viewing, setViewing] = useState<LeaveApplication | null>(null);
  const [remarks, setRemarks] = useState('');
  const [decisionTarget, setDecisionTarget] = useState<{
    leave: LeaveApplication;
    action: 'forward' | 'approve' | 'reject';
  } | null>(null);
  const [quickRemarks, setQuickRemarks] = useState('');

  const counts = useMemo(
    () => ({
      All: data.leaves.length,
      'Pending with Class Advisor': data.leaves.filter(
        (l) => l.status === 'Pending with Class Advisor'
      ).length,
      'Pending with HOD': data.leaves.filter((l) => l.status === 'Pending with HOD').length,
      Approved: data.leaves.filter((l) => l.status === 'Approved').length,
      Rejected: data.leaves.filter((l) => l.status === 'Rejected').length,
    }),
    [data.leaves]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.leaves.filter((l) => {
      if (statusTab !== 'All' && l.status !== statusTab) return false;
      if (deptFilter !== 'All' && l.department !== deptFilter) return false;
      if (typeFilter !== 'All' && l.leaveType !== typeFilter) return false;
      if (!q) return true;
      return `${l.applicationId} ${l.studentName} ${l.studentId} ${l.department} Sec ${l.section ?? 'A'} ${l.leaveType} ${l.advisorReviewedBy ?? ''} ${l.hodReviewedBy ?? ''} ${l.remarks ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [data.leaves, statusTab, deptFilter, typeFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const canForward = (leave: LeaveApplication) =>
    leave.status === 'Pending with Class Advisor' &&
    (session.role === 'admin' || session.role === 'class_advisor');

  const canFinalApprove = (leave: LeaveApplication) =>
    leave.status === 'Pending with HOD' &&
    (session.role === 'admin' || session.role === 'hod');

  const canReject = (leave: LeaveApplication) =>
    isStudentLeavePending(leave.status) &&
    (session.role === 'admin' ||
      (session.role === 'class_advisor' && leave.status === 'Pending with Class Advisor') ||
      (session.role === 'hod' && leave.status === 'Pending with HOD'));

  const openDetail = (leave: LeaveApplication) => {
    setViewing(leave);
    setRemarks(leave.remarks ?? '');
  };

  const openDecisionModal = (
    leave: LeaveApplication,
    action: 'forward' | 'approve' | 'reject'
  ) => {
    setDecisionTarget({ leave, action });
    setQuickRemarks('');
  };

  const executeAction = (
    leave: LeaveApplication,
    action: 'forward' | 'approve' | 'reject',
    note: string
  ): boolean => {
    if (action === 'reject' && note.trim().length < 3) {
      pushToast('Reason required', 'Please enter a rejection reason before continuing.', 'error');
      return false;
    }

    if (action === 'forward') {
      return advisorReviewStudentLeave(leave.id, 'forward', note).ok;
    }

    if (action === 'approve') {
      return hodReviewStudentLeave(leave.id, 'approve', note).ok;
    }

    // reject
    if (leave.status === 'Pending with Class Advisor') {
      return advisorReviewStudentLeave(leave.id, 'reject', note).ok;
    }
    return hodReviewStudentLeave(leave.id, 'reject', note).ok;
  };

  const applyDetailAction = (action: 'forward' | 'approve' | 'reject') => {
    if (!viewing) return;
    if (executeAction(viewing, action, remarks)) {
      setViewing(null);
      setRemarks('');
    }
  };

  const submitQuickDecision = () => {
    if (!decisionTarget) return;
    if (executeAction(decisionTarget.leave, decisionTarget.action, quickRemarks)) {
      setDecisionTarget(null);
      setQuickRemarks('');
    }
  };

  if (session.role === 'student') {
    return (
      <div className="sc-card p-8 sm:p-12 text-center max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
          Staff / Admin Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          Student leave review and approval controls are restricted to Class Advisors, HODs, and
          administrators.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/student-dashboard')}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            Go to My Dashboard
          </button>
          <button
            type="button"
            onClick={() => setRole('admin')}
            className="sc-btn sc-btn-secondary px-5 py-2.5 rounded-xl text-sm"
          >
            Switch to Admin View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
            Student Leave Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Multi-stage queue: Student → Class Advisor → HOD → Final Decision.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/advisor-assignments')}
            className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-xs"
          >
            <UserCheck className="w-4 h-4" />
            Assign Advisors
          </button>
          <button
            type="button"
            onClick={() => navigate('/principal-dashboard')}
            className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-xs"
          >
            <Crown className="w-4 h-4" />
            Staff Approvals
          </button>
          <button
            type="button"
            onClick={() => navigate('/apply')}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            <FilePlus2 className="w-4 h-4" />
            New Application
          </button>
        </div>
      </div>

      {/* 4 Compact Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'With Class Advisor',
            value: counts['Pending with Class Advisor'],
            icon: UserCheck,
            gradient: 'bg-gradient-amber-card',
            tab: 'Pending with Class Advisor' as TabKey,
          },
          {
            label: 'With HOD',
            value: counts['Pending with HOD'],
            icon: Clock3,
            gradient: 'bg-gradient-violet-card',
            tab: 'Pending with HOD' as TabKey,
          },
          {
            label: 'Approved',
            value: counts.Approved,
            icon: CheckCircle2,
            gradient: 'bg-gradient-emerald-card',
            tab: 'Approved' as TabKey,
          },
          {
            label: 'Rejected',
            value: counts.Rejected,
            icon: XCircle,
            gradient: 'bg-gradient-rose-card',
            tab: 'Rejected' as TabKey,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => {
                setStatusTab(card.tab);
                setPage(1);
              }}
              className={`${card.gradient} text-left rounded-2xl p-4 sm:p-5 text-white shadow-[0_12px_26px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-0.5 active:scale-[0.985] transition-transform duration-200 flex items-center justify-between gap-3`}
            >
              <div>
                <p className="text-xs font-medium text-white/90">{card.label}</p>
                <p className="font-outfit font-bold text-3xl tabular-nums mt-0.5">
                  <AnimatedCounter value={card.value} />
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Status Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'All', label: 'All' },
            { key: 'Pending with Class Advisor', label: 'Pending with Advisor' },
            { key: 'Pending with HOD', label: 'Pending with HOD' },
            { key: 'Approved', label: 'Approved' },
            { key: 'Rejected', label: 'Rejected' },
          ] as const
        ).map((tab) => {
          const active = statusTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusTab(tab.key);
                setPage(1);
              }}
              className={`sc-btn px-3.5 py-2 rounded-xl text-xs tabular-nums ${
                active ? 'sc-btn-tab-active' : 'sc-btn-secondary'
              }`}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="sc-card p-3.5 sm:p-4 flex flex-col lg:flex-row gap-3 min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by application ID, student, advisor, HOD, or remarks..."
            className="sc-input w-full h-10 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 min-w-0">
          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm outline-none"
          >
            <option value="All">All Departments</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by leave type"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm outline-none"
          >
            <option value="All">All Leave Types</option>
            {LEAVE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="sc-card overflow-hidden min-w-0">
        {paged.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="font-display font-semibold text-slate-900 dark:text-white">
              No student leave applications found
            </p>
            <p className="text-sm text-slate-500 mt-1">Try switching status tabs or clearing filters.</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Application ID</th>
                  <th className="px-4 py-3">Student &amp; Class</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Advisor / HOD Remarks</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paged.map((leave) => {
                  const isPending = isStudentLeavePending(leave.status);
                  return (
                    <tr key={leave.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5 font-mono-data text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {leave.applicationId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {leave.studentName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono-data">
                          {leave.studentId} · {leave.year} · Sec {leave.section ?? 'A'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {leave.department}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {leave.leaveType}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {formatShortDate(leave.fromDate)} – {formatShortDate(leave.toDate)} ({leave.days}d)
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusText status={leave.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs max-w-[230px]">
                        {leave.advisorReviewedBy || leave.hodReviewedBy ? (
                          <div className="space-y-0.5">
                            {leave.advisorReviewedBy && (
                              <p className="text-slate-600 dark:text-slate-300 truncate">
                                <span className="font-semibold">Adv:</span> {leave.advisorReviewedBy}
                              </p>
                            )}
                            {leave.hodReviewedBy && (
                              <p className="text-slate-700 dark:text-slate-200 truncate">
                                <span className="font-semibold">HOD:</span> {leave.hodReviewedBy}
                              </p>
                            )}
                            {leave.remarks && (
                              <p className="text-slate-400 line-clamp-1">{leave.remarks}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">Awaiting Class Advisor</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(leave)}
                            className="sc-btn sc-btn-soft-primary px-2.5 py-1.5 rounded-lg text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          {isPending ? (
                            <>
                              {canForward(leave) && (
                                <button
                                  type="button"
                                  onClick={() => openDecisionModal(leave, 'forward')}
                                  title="Verify & Forward to HOD"
                                  className="sc-btn sc-btn-soft-primary p-1.5 rounded-lg"
                                >
                                  <Forward className="w-4 h-4" />
                                </button>
                              )}
                              {canFinalApprove(leave) && (
                                <button
                                  type="button"
                                  onClick={() => openDecisionModal(leave, 'approve')}
                                  title="Final Approve"
                                  className="sc-btn sc-btn-soft-success p-1.5 rounded-lg"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}
                              {canReject(leave) && (
                                <button
                                  type="button"
                                  onClick={() => openDecisionModal(leave, 'reject')}
                                  title="Reject with reason"
                                  className="sc-btn sc-btn-soft-danger p-1.5 rounded-lg"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                              {!canForward(leave) && !canFinalApprove(leave) && !canReject(leave) && (
                                <span className="inline-flex items-center gap-1 px-1.5 text-[11px] text-slate-400">
                                  <Lock className="w-3 h-3" />
                                  Locked
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 text-[11px] text-slate-400">
                              <Lock className="w-3 h-3" />
                              Locked
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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

      {/* Detail & Decision Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Application ${viewing.applicationId}` : ''}
        subtitle={viewing ? `Submitted ${formatShortDate(viewing.appliedDate)}` : ''}
        size="lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white">
                  {viewing.studentName}
                </h3>
                <p className="text-xs text-slate-500 font-mono-data mt-0.5">
                  {viewing.studentId} · {viewing.department} · {viewing.year} · Sec{' '}
                  {viewing.section ?? 'A'}
                </p>
              </div>
              <StatusText status={viewing.status} />
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Leave Type</dt>
                <dd className="font-semibold mt-0.5">{viewing.leaveType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Duration</dt>
                <dd className="font-semibold mt-0.5 tabular-nums">
                  {formatShortDate(viewing.fromDate)} – {formatShortDate(viewing.toDate)} (
                  {viewing.days} day{viewing.days === 1 ? '' : 's'})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Student Contact</dt>
                <dd className="font-medium mt-0.5 tabular-nums">{viewing.contactNumber}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Emergency Contact</dt>
                <dd className="font-medium mt-0.5 tabular-nums">{viewing.emergencyContact}</dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Reason for Leave</p>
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

            {/* Approval History */}
            {viewing.decisionHistory && viewing.decisionHistory.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  Approval Timeline
                </p>
                <ul className="space-y-1.5">
                  {viewing.decisionHistory.map((entry, idx) => (
                    <li
                      key={`${entry.date}-${idx}`}
                      className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                    >
                      <span>
                        <strong>{entry.status}</strong> by {entry.actor} ({entry.role}) —{' '}
                        {entry.remarks}
                      </span>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {formatShortDate(entry.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviewer Action Panel or Locked Notice */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              {isStudentLeavePending(viewing.status) ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Verification / Decision Remarks (mandatory for rejection)
                    </label>
                    <textarea
                      rows={2}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Enter remarks for student and audit history..."
                      className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Lock className="w-3.5 h-3.5 text-accent-primary" />
                  Final Decision Locked — {viewing.status}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {session.role === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (deleteLeave(viewing.id)) setViewing(null);
                    }}
                    className="sc-btn sc-btn-soft-danger px-3 py-1.5 rounded-lg text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Record
                  </button>
                ) : (
                  <span />
                )}

                {isStudentLeavePending(viewing.status) &&
                  (canForward(viewing) || canFinalApprove(viewing) || canReject(viewing)) ? (
                  <div className="flex flex-wrap gap-2">
                    {canReject(viewing) && (
                      <button
                        type="button"
                        onClick={() => applyDetailAction('reject')}
                        className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-xs"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    )}
                    {canForward(viewing) && (
                      <button
                        type="button"
                        onClick={() => applyDetailAction('forward')}
                        className="sc-btn sc-btn-primary px-4 py-2 rounded-xl text-xs"
                      >
                        <Forward className="w-4 h-4" />
                        Verify &amp; Forward to HOD
                      </button>
                    )}
                    {canFinalApprove(viewing) && (
                      <button
                        type="button"
                        onClick={() => applyDetailAction('approve')}
                        className="sc-btn sc-btn-success px-4 py-2 rounded-xl text-xs"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Final Approve
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewing(null)}
                    className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-xs"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Action Modal */}
      <Modal
        open={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title={
          decisionTarget
            ? `${
                decisionTarget.action === 'forward'
                  ? 'Verify & Forward to HOD'
                  : decisionTarget.action === 'approve'
                    ? 'Approve'
                    : 'Reject'
              } ${decisionTarget.leave.applicationId}`
            : ''
        }
        subtitle={
          decisionTarget
            ? `${decisionTarget.leave.studentName} · ${decisionTarget.leave.leaveType} (${decisionTarget.leave.days}d)`
            : ''
        }
        size="md"
      >
        {decisionTarget && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="admin-quick-remarks"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
              >
                {decisionTarget.action === 'reject'
                  ? 'Rejection Reason (Mandatory)'
                  : 'Remarks (Optional)'}
              </label>
              <textarea
                id="admin-quick-remarks"
                rows={3}
                value={quickRemarks}
                onChange={(e) => setQuickRemarks(e.target.value)}
                placeholder="Enter remarks to display on student dashboard and audit trail..."
                className="sc-input w-full p-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDecisionTarget(null)}
                className="sc-btn sc-btn-secondary px-4 py-2 rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitQuickDecision}
                className={`sc-btn px-4 py-2 rounded-xl text-xs ${
                  decisionTarget.action === 'approve'
                    ? 'sc-btn-success'
                    : decisionTarget.action === 'forward'
                      ? 'sc-btn-primary'
                      : 'sc-btn-danger'
                }`}
              >
                {decisionTarget.action === 'approve'
                  ? 'Confirm Approval'
                  : decisionTarget.action === 'forward'
                    ? 'Forward to HOD'
                    : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

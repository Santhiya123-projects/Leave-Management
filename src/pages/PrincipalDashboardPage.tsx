import { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatShortDate } from '@/src/lib/exportUtils';
import { CAMPUS_IMAGES } from '@/src/lib/assets';
import { useCampus } from '@/src/lib/store';
import type { StaffLeaveApplication, StaffLeaveStatus } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

export function PrincipalDashboardPage() {
  const { data, session, setRole, navigate, principalReviewStaffLeave } = useCampus();
  const [statusTab, setStatusTab] = useState<'Pending with Principal/Admin' | 'All' | StaffLeaveStatus>(
    'Pending with Principal/Admin'
  );
  const [viewing, setViewing] = useState<StaffLeaveApplication | null>(null);
  const [remarks, setRemarks] = useState('');

  const counts = useMemo(() => {
    const pendingPrincipal = data.staffLeaves.filter(
      (l) => l.status === 'Pending with Principal/Admin'
    ).length;
    const pendingHod = data.staffLeaves.filter((l) => l.status === 'Pending with HOD').length;
    const approved = data.staffLeaves.filter((l) => l.status === 'Approved').length;
    const rejected = data.staffLeaves.filter((l) => l.status === 'Rejected').length;
    const totalDays = data.staffLeaves
      .filter((l) => l.status === 'Approved')
      .reduce((sum, l) => sum + l.days, 0);
    return {
      all: data.staffLeaves.length,
      pendingPrincipal,
      pendingHod,
      approved,
      rejected,
      totalDays,
    };
  }, [data.staffLeaves]);

  const filtered = useMemo(() => {
    if (statusTab === 'All') return data.staffLeaves;
    return data.staffLeaves.filter((l) => l.status === statusTab);
  }, [data.staffLeaves, statusTab]);

  if (session.role !== 'principal' && session.role !== 'admin') {
    return (
      <div className="sc-card p-8 sm:p-12 text-center max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
          Principal / Admin Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Final approval and rejection of staff leave requests is restricted to the Principal and
          authorized Administrators.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRole('principal')}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            Switch to Principal Portal
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="sc-btn sc-btn-secondary px-5 py-2.5 rounded-xl text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleDecision = (action: 'approve' | 'reject') => {
    if (!viewing) return;
    const res = principalReviewStaffLeave(viewing.id, action, remarks);
    if (res.ok) {
      setViewing(null);
      setRemarks('');
    }
  };

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F1B4C] via-[#172B75] to-[#4169E1] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.65)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-35" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarBadge name="Dr. M. J. Thompson" src={CAMPUS_IMAGES.principal} size="lg" />
            <div>
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Principal Staff Leave Console
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                Final Staff Leave Approvals
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-0.5">
                Review HOD-verified faculty and staff requests and issue final sanctions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="sc-btn sc-btn-glass px-4 py-2.5 rounded-xl text-xs w-fit"
          >
            View Staff Reports
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Pending Final Approval',
            value: counts.pendingPrincipal,
            icon: Clock3,
            gradient: 'bg-gradient-amber-card',
            tab: 'Pending with Principal/Admin' as const,
          },
          {
            label: 'Approved Staff Leaves',
            value: counts.approved,
            icon: CheckCircle2,
            gradient: 'bg-gradient-emerald-card',
            tab: 'Approved' as const,
          },
          {
            label: 'Rejected Staff Leaves',
            value: counts.rejected,
            icon: XCircle,
            gradient: 'bg-gradient-rose-card',
            tab: 'Rejected' as const,
          },
          {
            label: 'Approved Staff Days',
            value: counts.totalDays,
            icon: Briefcase,
            gradient: 'bg-gradient-violet-card',
            tab: 'All' as const,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusTab(card.tab)}
              className={`${card.gradient} text-left rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-1 active:scale-[0.985] transition-transform`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" />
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
            { key: 'Pending with Principal/Admin', count: counts.pendingPrincipal },
            { key: 'Pending with HOD', count: counts.pendingHod },
            { key: 'Approved', count: counts.approved },
            { key: 'Rejected', count: counts.rejected },
            { key: 'All', count: counts.all },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusTab(tab.key)}
            className={`sc-btn px-3.5 py-2 rounded-xl text-xs tabular-nums ${
              statusTab === tab.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
            }`}
          >
            {tab.key} ({tab.count})
          </button>
        ))}
      </div>

      <div className="sc-card overflow-hidden min-w-0">
        {filtered.length === 0 ? (
          <p className="p-12 text-center text-sm text-slate-500">
            No staff leave applications under &ldquo;{statusTab}&rdquo;.
          </p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Application ID</th>
                  <th className="px-4 py-3.5">Staff Member</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Leave Type</th>
                  <th className="px-4 py-3.5">Dates &amp; Days</th>
                  <th className="px-4 py-3.5">HOD Note</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F5F7FF]/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-mono-data text-xs">{item.applicationId}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-medium">{item.staffName}</p>
                      <p className="text-xs text-slate-500">{item.staffId} · {item.designation}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{item.department}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{item.leaveType}</td>
                    <td className="px-4 py-3.5 text-xs tabular-nums whitespace-nowrap">
                      {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d)
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 max-w-[200px] truncate">
                      {item.hodRemarks ?? 'Awaiting HOD'}
                    </td>
                    <td className="px-4 py-3.5"><StatusText status={item.status} /></td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setViewing(item);
                          setRemarks(item.principalRemarks ?? '');
                        }}
                        className={`sc-btn px-3 py-1.5 rounded-lg text-xs ${
                          item.status === 'Pending with Principal/Admin'
                            ? 'sc-btn-primary'
                            : 'sc-btn-soft-primary'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {item.status === 'Pending with Principal/Admin' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Decision Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Staff Leave ${viewing.applicationId}` : ''}
        subtitle={
          viewing ? `${viewing.staffName} · ${viewing.department} · ${viewing.designation}` : ''
        }
        size="lg"
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold">
                {viewing.leaveType} · {formatShortDate(viewing.fromDate)} – {formatShortDate(viewing.toDate)} ({viewing.days}d)
              </span>
              <StatusText status={viewing.status} />
            </div>

            <p className="text-sm bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {viewing.reason}
            </p>

            {viewing.hodReviewedBy && (
              <div className="text-xs rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900 p-3.5">
                <p className="font-semibold text-indigo-900 dark:text-indigo-200">
                  HOD Verification: {viewing.hodReviewedBy} ({viewing.hodReviewedDate})
                </p>
                <p className="text-indigo-800 dark:text-indigo-300 mt-0.5">{viewing.hodRemarks}</p>
              </div>
            )}

            {viewing.documentName && (
              <div className="flex items-center gap-2.5 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <FileText className="w-4 h-4 text-accent-primary shrink-0" />
                <span>{viewing.documentName}</span>
              </div>
            )}

            {viewing.status === 'Pending with Principal/Admin' ? (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter final approval or rejection remarks..."
                  className="sc-input w-full p-3 text-sm"
                />
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDecision('reject')}
                    className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-xs"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('approve')}
                    className="sc-btn sc-btn-success px-5 py-2 rounded-xl text-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Staff Leave
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-accent-primary" />
                  {viewing.status === 'Pending with HOD'
                    ? 'Awaiting Department HOD verification before Principal decision.'
                    : `Final Status: ${viewing.status}`}
                </p>
                {viewing.decisionHistory && viewing.decisionHistory.length > 0 && (
                  <ul className="space-y-1.5">
                    {viewing.decisionHistory.map((entry, idx) => (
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
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

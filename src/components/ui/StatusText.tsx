import { CheckCircle2, Clock3, Forward, XCircle } from 'lucide-react';
import type { AnyLeaveStatus } from '@/src/types/campus';

interface StatusTextProps {
  status: AnyLeaveStatus;
}

export function StatusText({ status }: StatusTextProps) {
  if (status === 'Approved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Approved
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/70 text-[11px] font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Rejected
      </span>
    );
  }
  if (status === 'Pending with HOD' || status === 'Pending with Principal/Admin') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/70 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap shrink-0">
        <Forward className="w-3.5 h-3.5" aria-hidden="true" />
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 text-[11px] font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0">
      <Clock3 className="w-3.5 h-3.5" aria-hidden="true" />
      {status === 'Pending' ? 'Pending with Class Advisor' : status}
    </span>
  );
}

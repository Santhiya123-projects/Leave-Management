/** Local calendar date in YYYY-MM-DD format (avoids UTC off-by-one near midnight). */
export function todayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse a YYYY-MM-DD date as UTC midnight so day counts are DST-independent. */
function parseCalendarDate(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function calculateLeaveDays(fromDate: string, toDate: string): number {
  if (!fromDate || !toDate) return 0;
  const start = parseCalendarDate(fromDate);
  const end = parseCalendarDate(toDate);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  if (end < start) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(isoDate)
    ? new Date(isoDate + 'T00:00:00')
    : new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Requires at least 8 actual digits, allowing common phone separators. */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[+\d\s()-]{8,18}$/.test(value.trim()) && digits.length >= 8 && digits.length <= 15;
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][]
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  // UTF-8 BOM ensures Excel reads accented characters correctly.
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const COLLEGE_WHATSAPP_NUMBER = '918041239876';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COLLEGE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const COLLEGE_CONTACT = {
  name: 'SmartCampus University Portal',
  institution: 'Westbrook Institute of Technology',
  address: '420 University Promenade, Indiranagar Academic Zone, Bengaluru 560038',
  phone: '+91 80 4123 9876',
  email: 'admissions@smartcampus-edu.example',
  hours: 'Mon – Fri · 8:30 AM – 5:00 PM',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Indiranagar,Bengaluru,India&t=&z=14&ie=UTF8&iwloc=&output=embed',
  mapExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=Indiranagar+Bengaluru+India',
};

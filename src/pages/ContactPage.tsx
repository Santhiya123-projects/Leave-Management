import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  COLLEGE_CONTACT,
  formatShortDate,
  isValidPhone,
} from '@/src/lib/exportUtils';
import { CAMPUS_IMAGES } from '@/src/lib/assets';
import { useCampus } from '@/src/lib/store';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function ContactPage() {
  const { data, saveContactMessage } = useCampus();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Leave Application Inquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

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
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = 'Please enter a valid email address.';
    if (!isValidPhone(phone)) next.phone = 'Please enter a valid contact number.';
    if (message.trim().length < 10)
      next.message = 'Please include at least 10 characters in your message.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setSubmitted(false);
      return;
    }
    saveContactMessage({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('Leave Application Inquiry');
    setMessage('');
    setErrors({});
  };

  const clearForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setSubject('Leave Application Inquiry');
    setMessage('');
    setErrors({});
    setSubmitted(false);
  };

  return (
    <div>
      {/* Welcoming Campus Entrance Hero */}
      <section className="relative bg-[#172B75] text-white py-16 lg:py-20 overflow-hidden">
        <SmartImage
          src={CAMPUS_IMAGES.contactExterior}
          alt="Main glass entrance atrium of Westbrook Institute of Technology"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
          eager
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1642]/92 via-[#172b75]/75 to-[#12b8a6]/35"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-up">
          <p className="font-outfit text-xs font-semibold text-[#20C9E8] mb-2 tracking-wide">
            Contact Us
          </p>
          <h1 className="font-outfit font-bold text-4xl sm:text-5xl tracking-tight max-w-2xl text-balance">
            Connect with the SmartCampus administrative office.
          </h1>
          <p className="mt-3 text-base text-indigo-100 max-w-xl leading-relaxed">
            Reach department coordinators for leave policy guidance, document verification, or
            campus visits.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info + WhatsApp + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sc-card p-6 space-y-5">
              {[
                {
                  icon: MapPin,
                  title: 'Campus Address',
                  value: `${COLLEGE_CONTACT.institution}, ${COLLEGE_CONTACT.address}`,
                  tone: 'from-[#172B75] to-[#4169E1]',
                },
                {
                  icon: Phone,
                  title: 'Phone Number',
                  value: COLLEGE_CONTACT.phone,
                  tone: 'from-[#6639C6] to-[#8755E8]',
                  tabular: true,
                },
                {
                  icon: Mail,
                  title: 'Email Address',
                  value: COLLEGE_CONTACT.email,
                  tone: 'from-[#0D9488] to-[#12B8A6]',
                },
                {
                  icon: Clock,
                  title: 'Office Hours',
                  value: COLLEGE_CONTACT.hours,
                  tone: 'from-[#0284C7] to-[#20C9E8]',
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.title} className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${row.tone} text-white flex items-center justify-center shrink-0 shadow-sm`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-display font-semibold text-[#172B75] dark:text-white">
                        {row.title}
                      </p>
                      <p
                        className={`text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed ${
                          row.tabular ? 'tabular-nums' : ''
                        }`}
                      >
                        {row.value}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${COLLEGE_CONTACT.institution} Office, I would like assistance regarding the SmartCampus Leave Management System.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sc-btn sc-btn-success px-5 py-3.5 rounded-xl text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
                  Opens WhatsApp or WhatsApp Web with a predefined message.
                </p>
              </div>
            </div>

            {/* Embedded Campus Location Map */}
            <div className="sc-card overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-[#F5F7FF] to-[#F1EDFF] dark:from-[#161e42] dark:to-[#1e1b46] border-b border-[#172B75]/10 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-sm font-display font-semibold text-[#172B75] dark:text-white">
                  Campus Location Map
                </span>
                <a
                  href={COLLEGE_CONTACT.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
                >
                  Open in Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="h-64 w-full bg-slate-100 dark:bg-slate-800">
                <iframe
                  title="Westbrook Institute of Technology campus map"
                  src={COLLEGE_CONTACT.mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          {/* Right: Validated Frontend Demo Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="sc-card p-6 sm:p-8">
              <h2 className="font-display font-bold text-2xl text-[#172B75] dark:text-white">
                Send an Inquiry
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                Frontend demo notice: No email server is connected. Submitting stores your inquiry
                locally in browser storage for review below; for direct outreach, use WhatsApp.
              </p>

              {submitted && (
                <div className="mt-5 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#12B8A6] shrink-0 mt-0.5" />
                  <div className="text-sm text-teal-950 dark:text-teal-100">
                    <p className="font-semibold">Inquiry saved locally in demo storage.</p>
                    <p className="text-xs mt-0.5 opacity-90">
                      No external email was sent because this site runs purely in the browser.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearError('name');
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      placeholder="e.g., Priya Sharma"
                      className="sc-input w-full h-11 px-4 text-sm"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="text-xs text-rose-600 mt-1">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError('email');
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      placeholder="name@campus.example"
                      className="sc-input w-full h-11 px-4 text-sm"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="text-xs text-rose-600 mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError('phone');
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                      placeholder="+91 98451 11204"
                      className="sc-input w-full h-11 px-4 text-sm tabular-nums"
                    />
                    {errors.phone && (
                      <p id="contact-phone-error" className="text-xs text-rose-600 mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                    >
                      Subject
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="sc-input w-full h-11 px-4 text-sm"
                    >
                      <option>Leave Application Inquiry</option>
                      <option>Attendance Credit Query</option>
                      <option>Department Office Contact</option>
                      <option>Technical Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-200 mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearError('message');
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Write your question or leave reference details..."
                    className="sc-input w-full p-4 text-sm resize-y"
                  />
                  {errors.message && (
                    <p id="contact-message-error" className="text-xs text-rose-600 mt-1">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="sc-btn sc-btn-primary px-6 py-3 rounded-xl text-sm"
                  >
                    <Send className="w-4 h-4" />
                    Save Inquiry (Demo)
                  </button>
                  <button
                    type="button"
                    onClick={clearForm}
                    className="sc-btn sc-btn-secondary px-5 py-3 rounded-xl text-sm"
                  >
                    Clear Form
                  </button>
                </div>
              </form>
            </div>

            {data.messages.length > 0 && (
              <div className="sc-card p-6">
                <h3 className="text-sm font-display font-semibold text-[#172B75] dark:text-white mb-4">
                  Saved Demo Inquiries ({data.messages.length})
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.messages.slice(0, 4).map((msg) => (
                    <div key={msg.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-[#172B75] dark:text-white">
                          {msg.subject}
                        </p>
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatShortDate(msg.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {msg.name} · {msg.email}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { X, Phone, Mail, MapPin, CheckCircle2, Send, Clock } from 'lucide-react';
import { BUSINESS_DATA } from '../data/realtyData';
import { useDialogAccessibility } from '../hooks/useDialogAccessibility';
import { submitLead, type LeadHubFormKey } from '../lib/leadhub';
import vanessaHeadshot from '../assets/images/vanessa-corona-avatar.jpg';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefilledTopic?: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  prefilledTopic
}) => {
  const dialogRef = useDialogAccessibility<HTMLDivElement>(isOpen, onClose);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(prefilledTopic ? `Regarding: ${prefilledTopic}` : '');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [loanType, setLoanType] = useState('');
  const isPreApproval = prefilledTopic === 'Pre-Approval';

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setPhone('');
      setMessage(prefilledTopic ? `Regarding: ${prefilledTopic}` : '');
      setSent(false);
      setSubmitError('');
    }
  }, [isOpen, prefilledTopic]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    const isHomeValuation = prefilledTopic?.startsWith('Home Valuation');
    const formType = isPreApproval
      ? 'EquitySmart Home Loans pre-approval request'
      : isHomeValuation
      ? 'Home valuation request'
      : 'Contact modal inquiry';
    const tokenKey: LeadHubFormKey = isPreApproval ? 'PRE_APPROVAL' : isHomeValuation ? 'HOME_VALUATION' : 'CONTACT';

    const finalMessage = message + (loanType ? `\nLoan Type: ${loanType}` : '');
    try {
      await submitLead({
        tokenKey,
        formType,
        name,
        email,
        phone,
        message: finalMessage,
        fallbackFields: { name, email, phone, message: finalMessage },
      });
      setSent(true);
    } catch {
      setSubmitError('Your message could not be sent. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title" tabIndex={-1} className="bg-white w-full max-w-lg rounded-xs overflow-hidden shadow-2xl relative">
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-900 text-white">
          <div className="flex items-center gap-3">
            <img
              src={vanessaHeadshot}
              alt={`${BUSINESS_DATA.lead}, lead agent at KG Realty Group`}
              className="w-11 h-11 rounded-full object-cover border-2 border-brand-gold shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              {isPreApproval ? (
                <>
                  <span className="text-[10px] uppercase tracking-widest text-brand-gold-light font-bold font-display">Home financing</span>
                  <h3 id="contact-dialog-title" className="text-lg font-bold font-display">Get Pre-Approved</h3>
                </>
              ) : (
                <>
                  <span className="text-[10px] uppercase tracking-widest text-brand-gold-light font-bold font-display">KG Realty Group • eXp Realty</span>
                  <h3 id="contact-dialog-title" className="text-lg font-bold font-display">Let's Talk Real Estate</h3>
                </>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close contact dialog"
            className="p-1 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <X aria-hidden="true" className="w-5 h-5" />
          </button>
        </div>

        {isPreApproval && (
          <div className="px-6 pt-5 flex items-center gap-4">
            <img src="/equitysmart-home-loans.png" alt="EquitySmart Home Loans" className="h-20 w-20 shrink-0 rounded-full object-cover" />
            <p className="text-sm text-neutral-600">Take the first step toward homeownership. Share your contact details and EquitySmart Home Loans can follow up about your pre-approval options.</p>
          </div>
        )}

        <div className="p-6">
          {sent ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 aria-hidden="true" className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="text-lg font-bold text-neutral-900 font-display">
                Thank you, {name || 'Client'}!
              </h4>
              <p className="text-sm text-neutral-600 max-w-xs mx-auto">
                {isPreApproval
                  ? 'Your pre-approval request has been received. The EquitySmart Home Loans team will follow up with you about next steps.'
                  : 'Kevin Gonzalez has received your inquiry and will call or email you directly.'}
              </p>
              <button
                onClick={onClose}
                className="mt-4 bg-neutral-900 hover:bg-brand-ink text-brand-gold-light px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="modal-contact-name" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-display mb-1">
                  {isPreApproval ? 'Full Name *' : 'Your Full Name *'}
                </label>
                <input
                  id="modal-contact-name"
                  type="text"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(invalidFields.name)}
                  aria-describedby="modal-contact-name-error"
                  onInvalid={() => setInvalidFields((fields) => ({ ...fields, name: true }))}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setInvalidFields((fields) => ({ ...fields, name: false }));
                  }}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full px-3.5 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-xs focus:bg-white focus:border-brand-gold-deep"
                />
                <p id="modal-contact-name-error" role={invalidFields.name ? 'alert' : undefined} className={invalidFields.name ? 'mt-1 text-xs text-red-700' : 'sr-only'}>Enter your full name.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-contact-phone" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-display mb-1">
                    Phone *
                  </label>
                  <input
                    id="modal-contact-phone"
                    type="tel"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(invalidFields.phone)}
                    aria-describedby="modal-contact-phone-error"
                    onInvalid={() => setInvalidFields((fields) => ({ ...fields, phone: true }))}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setInvalidFields((fields) => ({ ...fields, phone: false }));
                    }}
                    placeholder="(909) 268-4206"
                    className="w-full px-3.5 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-xs focus:bg-white focus:border-brand-gold-deep"
                  />
                  <p id="modal-contact-phone-error" role={invalidFields.phone ? 'alert' : undefined} className={invalidFields.phone ? 'mt-1 text-xs text-red-700' : 'sr-only'}>Enter your phone number.</p>
                </div>

                <div>
                  <label htmlFor="modal-contact-email" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-display mb-1">
                    Email *
                  </label>
                  <input
                    id="modal-contact-email"
                    type="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(invalidFields.email)}
                    aria-describedby="modal-contact-email-error"
                    onInvalid={() => setInvalidFields((fields) => ({ ...fields, email: true }))}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setInvalidFields((fields) => ({ ...fields, email: false }));
                    }}
                    placeholder="sarah@example.com"
                    className="w-full px-3.5 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-xs focus:bg-white focus:border-brand-gold-deep"
                  />
                  <p id="modal-contact-email-error" role={invalidFields.email ? 'alert' : undefined} className={invalidFields.email ? 'mt-1 text-xs text-red-700' : 'sr-only'}>Enter a valid email address.</p>
                </div>
              </div>

              <div>
                <label htmlFor="modal-contact-message" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-display mb-1">
                  {isPreApproval ? 'Financing Questions or Timing' : 'Message / Questions'}
                </label>
                <textarea
                  id="modal-contact-message"
                  rows={3}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(invalidFields.message)}
                  aria-describedby="modal-contact-message-error"
                  onInvalid={() => setInvalidFields((fields) => ({ ...fields, message: true }))}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setInvalidFields((fields) => ({ ...fields, message: false }));
                  }}
                  placeholder={isPreApproval ? 'Share your questions or when you hope to buy...' : 'Tell us what you are looking for...'}
                  className="w-full px-3.5 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-xs focus:bg-white focus:border-brand-gold-deep"
                />
                <p id="modal-contact-message-error" role={invalidFields.message ? 'alert' : undefined} className={invalidFields.message ? 'mt-1 text-xs text-red-700' : 'sr-only'}>Enter a message for the team.                </p>
              </div>

              <div>
                <label htmlFor="modal-contact-loan-type" className="block text-xs font-bold uppercase tracking-wider text-neutral-700 font-display mb-1">
                  Loan Types *
                </label>
                <select
                  id="modal-contact-loan-type"
                  name="loanType"
                  value={loanType}
                  onChange={(e) => {
                    setLoanType(e.target.value);
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-neutral-50 border border-neutral-300 rounded-xs focus:bg-white focus:border-brand-gold-deep"
                >
                  <option value="">Select a loan type</option>
                  <option value="FHA">FHA</option>
                  <option value="VA">VA</option>
                  <option value="Down Payment Assistance">Down Payment Assistance</option>
                  <option value="Conventional">Conventional</option>
                  <option value="Jumbo">Jumbo</option>
                  <option value="Bank Statement Only">Bank Statement Only</option>
                  <option value="DSCR">DSCR</option>
                  <option value="P&L Only">P&L Only</option>
                  <option value="Rate/Term Refinance">Rate/Term Refinance</option>
                  <option value="Cash-Out Refinance">Cash-Out Refinance</option>
                  <option value="HELOC">HELOC</option>
                  <option value="Reverse Mortgage">Reverse Mortgage</option>
                  <option value="Hard Money">Hard Money</option>
                  <option value="Fix & Flip">Fix & Flip</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-brand-ink hover:bg-brand-charcoal text-brand-gold-light py-3 text-xs font-bold uppercase tracking-wider rounded-xs transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending...' : isPreApproval ? 'Request Pre-Approval Follow-Up' : 'Submit & Connect With Kevin'}
                </button>
                {submitError && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{submitError}</p>}
                <p className="mt-3 text-[11px] leading-relaxed text-neutral-500">
                  By submitting this form, you agree to our <a href="/privacy-policy" className="underline underline-offset-2">Privacy Policy</a>. California residents can review their rights under CCPA/CPRA <a href="/privacy-policy" className="underline underline-offset-2">here</a>.
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span className="flex items-center gap-1">
                  <Phone aria-hidden="true" className="w-3 h-3 text-brand-gold-deep" />
                  {BUSINESS_DATA.contact.phone}
                </span>
                <span className="flex items-center gap-1">
                  <Clock aria-hidden="true" className="w-3 h-3 text-neutral-400" />
                  Mon-Fri 10am-6pm
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

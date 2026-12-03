import { submitLeadForm } from './formspree';

export const LEADHUB_INTAKE_URL = 'https://fmuhmqtxwvcgbeueaueg.supabase.co/functions/v1/intake-lead';

/**
 * LeadHub website tokens are read from env vars named `VITE_LEADHUB_TOKEN_<KEY>`,
 * e.g. VITE_LEADHUB_TOKEN_CONTACT or VITE_LEADHUB_TOKEN_AGENT_EDWIN_VILLALBA.
 * See .env.example for the full list.
 */
export type LeadHubFormKey = 'CONTACT' | 'PRE_APPROVAL' | 'HOME_VALUATION' | `AGENT_${string}`;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Env key for an agent's booking form, derived from the profile id ("edwin-villalba" → "AGENT_EDWIN_VILLALBA"). */
export function agentTokenKey(profileId: string): LeadHubFormKey {
  return `AGENT_${profileId.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;
}

export function getLeadHubToken(key: LeadHubFormKey): string | undefined {
  const token = import.meta.env[`VITE_LEADHUB_TOKEN_${key}`]?.trim();
  return token && UUID_PATTERN.test(token) ? token : undefined;
}

export function splitFullName(fullName: string): { first_name: string; last_name: string } {
  const [first = '', ...rest] = fullName.trim().split(/\s+/);
  return { first_name: first, last_name: rest.join(' ') };
}

interface LeadSubmission {
  tokenKey: LeadHubFormKey;
  /** Label used for the Formspree fallback subject. */
  formType: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  /** Fields sent to Formspree when no LeadHub token is configured for this form. */
  fallbackFields: Record<string, string>;
}

/**
 * Sends a lead to LeadHub using the form's token. If the token env var is missing
 * or not a valid UUID, falls back to the Formspree submission.
 */
export async function submitLead({ tokenKey, formType, name, email, phone, message, fallbackFields }: LeadSubmission): Promise<void> {
  const token = getLeadHubToken(tokenKey);

  if (!token) {
    await submitLeadForm(formType, fallbackFields);
    return;
  }

  const response = await fetch(LEADHUB_INTAKE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token,
      ...splitFullName(name),
      email,
      phone,
      company: 'KG Realty Group',
      message,
      source: 'website',
    }),
  });

  if (!response.ok) {
    throw new Error('We could not send your message. Please try again.');
  }
}

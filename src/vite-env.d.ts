interface ImportMetaEnv {
  readonly VITE_GA4_ID?: string;
  readonly VITE_META_PIXEL_ID?: string;
  /** LeadHub website tokens, one per form. See .env.example. */
  readonly VITE_LEADHUB_TOKEN_CONTACT?: string;
  readonly VITE_LEADHUB_TOKEN_PRE_APPROVAL?: string;
  readonly VITE_LEADHUB_TOKEN_HOME_VALUATION?: string;
  readonly [key: `VITE_LEADHUB_TOKEN_${string}`]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

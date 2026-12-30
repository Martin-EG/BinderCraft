export interface LegalSection {
  readonly items?: readonly string[];
  readonly paragraphs?: readonly string[];
  readonly title: string;
}

export interface LegalDocument {
  readonly intro: string;
  readonly sections: readonly LegalSection[];
  readonly title: string;
}

export type LegalDocumentKind = 'privacy' | 'support' | 'terms';

export interface LegalMessages {
  readonly acceptance: string;
  readonly contactEmail: string;
  readonly contactMissing: string;
  readonly contactTitle: string;
  readonly documents: Readonly<Record<LegalDocumentKind, LegalDocument>>;
  readonly links: Readonly<Record<LegalDocumentKind, string>>;
  readonly navigation: string;
  readonly operator: (name: string) => string;
  readonly updated: (date: string) => string;
}

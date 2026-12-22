// Shared links and page addresses. Page links are relative so the site also works under a sub-path.
export type Lang = 'en' | 'es';
export type Version = 'v1' | 'v2';

export const MAIL = 'hello@wozalabs.com';
export const JOURNAL = 'https://blog.wozalabs.com/';
export const X = 'https://x.com/wozalabs/';
export const LINKEDIN = 'https://www.linkedin.com/company/wozalabs/posts/?feedView=all';
export const PHONES = [
  { label: 'EU', text: '+34 965 02 31 45', href: 'tel:+34965023145' },
  { label: 'US', text: '+1 929-667-7718', href: 'tel:+19296677718' },
];

export type PageId = 'home' | 'v1' | 'legal' | 'privacy';
export const pages: Record<PageId, Record<Lang, string>> = {
  home: { en: './', es: 'index_es.html' },
  v1: { en: 'v1.html', es: 'v1_es.html' },
  legal: { en: 'legal.html', es: 'legal_es.html' },
  privacy: { en: 'privacy.html', es: 'privacy_es.html' },
};

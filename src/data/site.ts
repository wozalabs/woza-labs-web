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

export const OFFICES = {
  hq: { map: 'https://www.google.com/maps/search/?api=1&query=Gran+V%C3%ADa+1%2C+48001+Bilbao', lines: ['BAT - Gran Vía 1', '48001, Bizkaia'] },
  so: { map: 'https://www.google.com/maps/search/?api=1&query=Parke+Mikeletegi+53%2C+20009+Donostia', lines: ['Parke Mikeletegi 53', '20009, Gipuzkoa'] },
};

export type PageId = 'home' | 'v1' | 'legal' | 'privacy' | 'notFound';
export const pages: Record<PageId, Record<Lang, string>> = {
  home: { en: './', es: 'index_es.html' },
  v1: { en: 'v1.html', es: 'v1_es.html' },
  legal: { en: 'legal.html', es: 'legal_es.html' },
  privacy: { en: 'privacy.html', es: 'privacy_es.html' },
  // The 404 page is in both languages; its language links lead to each home.
  notFound: { en: './', es: 'index_es.html' },
};

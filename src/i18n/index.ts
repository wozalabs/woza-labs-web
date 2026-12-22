import type { Lang } from '@/data/site';
import en from './en';
import enPolicies from './en.legal';
import es from './es';
import esPolicies from './es.legal';

// Typed against English: a key missing in Spanish fails `npm run check`.
export type Copy = typeof en;
export type Policies = typeof enPolicies;

const copy: Record<Lang, Copy> = { en, es };
const policies: Record<Lang, Policies> = { en: enPolicies, es: esPolicies };

export const getCopy = (lang: Lang) => copy[lang];
export const getPolicies = (lang: Lang) => policies[lang];

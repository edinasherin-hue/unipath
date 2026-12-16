import { cache } from 'react';
import { select } from './supabase';
import type { DatasetMeta, DeadlineState, Programme, ProgrammeFilters, VerificationStatus } from './types';
import { EMPTY_FILTERS } from './types';

/**
 * THE ONLY FILE THAT KNOWS WHERE DATA LIVES.
 *
 * Every function here reads the Supabase database through lib/supabase.ts and
 * returns the same shapes the components already expect. Nothing in app/ or
 * components/ talks to PostgREST, so moving from the JSON snapshot to the
 * database changed this file and nothing else.
 *
 * One query per request: the whole published set is 30 rows, so it is fetched
 * once (deduped by React's cache) and filtered in memory. When the set grows
 * past a few hundred, push the filters into the query instead; the function
 * signatures stay the same.
 */

const NOT_STATED = 'Not stated on official page';

const SELECT = [
    'slug',
    'name',
    'degree_level',
    'duration_text',
    'intakes',
    'tuition_amount',
    'tuition_currency',
    'tuition_period',
    'tuition_note',
    'tuition_gbp_per_year',
    'fx_rate_date',
    'deadline_kind',
    'deadline_text',
    'deadline_date',
    'academic_requirement',
    'english_requirement',
    'verification_status',
    'source_url',
    'date_checked',
    'reviewer_note',
    'universities(name,city,countries(name,iso_code))',
    'programme_requirements(kind,is_stated,accepted,note)',
].join(',');

interface RequirementRow {
    kind: string;
    is_stated: boolean;
    accepted: boolean | null;
    note: string | null;
}

interface ProgrammeRow {
    slug: string;
    name: string;
    degree_level: string;
    duration_text: string | null;
    intakes: string[] | null;
    tuition_amount: number | null;
    tuition_currency: string | null;
    tuition_period: string | null;
    tuition_note: string | null;
    tuition_gbp_per_year: number | null;
    fx_rate_date: string | null;
    deadline_kind: string;
    deadline_text: string | null;
    deadline_date: string | null;
    academic_requirement: string | null;
    english_requirement: string | null;
    verification_status: string;
    source_url: string | null;
    date_checked: string | null;
    reviewer_note: string | null;
    universities: { name: string; city: string | null; countries: { name: string; iso_code: string } | null } | null;
    programme_requirements: RequirementRow[] | null;
}

const PERIOD_WORDS: Record<string, string> = {
    per_year: 'per year',
    per_semester: 'per semester',
    per_credit: 'per credit',
    total_programme: 'in total',
    not_applicable: 'not applicable',
};

const DEGREE_WORDS: Record<string, string> = {
    bachelor: "Bachelor's",
    master: "Master's",
    phd: 'PhD',
    diploma: 'Diploma',
    other: 'Other',
};

/** "Yes", "No", or the honest "Not stated on official page". */
function acceptance(req: RequirementRow | undefined): string {
    if (!req || !req.is_stated || req.accepted === null) return NOT_STATED;
    if (!req.accepted) return 'No';
    return req.note ? `Yes - note: ${req.note}` : 'Yes';
}

function monthDayList(text: string): string[] {
    const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    const found = new Map<string, number>();
    for (const m of text.matchAll(/(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)/gi)) {
        const label = `${Number(m[1])} ${m[2][0].toUpperCase()}${m[2].slice(1).toLowerCase()}`;
        found.set(label, months.indexOf(m[2].toLowerCase()) * 100 + Number(m[1]));
    }
    return [...found.entries()].sort((a, b) => a[1] - b[1]).map(([label]) => label);
}

function toProgramme(row: ProgrammeRow): Programme {
    const uni = row.universities;
    const country = uni?.countries ?? null;
    const reqs = row.programme_requirements ?? [];
    const byKind = (kind: string) => reqs.find((r) => r.kind === kind);

    const ielts = acceptance(byKind('ielts'));
    const toefl = acceptance(byKind('toefl'));
    const other = acceptance(byKind('other_english'));

    const period = row.tuition_period ? PERIOD_WORDS[row.tuition_period] ?? row.tuition_period : '';
    const kind = (row.deadline_kind as Programme['deadline']['kind']) ?? 'unknown';
    const annual = kind === 'annual_cycle' && row.deadline_text ? monthDayList(row.deadline_text) : [];

    const missing: string[] = [];
    if (!row.duration_text) missing.push('Duration');
    if (row.tuition_amount === null) missing.push('Tuition');
    if (row.tuition_amount !== null && !row.tuition_period) missing.push('Tuition period');
    if (!row.intakes || row.intakes.length === 0) missing.push('Intakes');
    if (!row.deadline_text) missing.push('Application deadline');
    if (!row.academic_requirement) missing.push('Academic requirement');
    if (!row.english_requirement) missing.push('English requirement');
    if (ielts === NOT_STATED) missing.push('IELTS');
    if (toefl === NOT_STATED) missing.push('TOEFL');
    if (other === NOT_STATED) missing.push('Other English tests');

    return {
        slug: row.slug,
        university: uni?.name ?? 'University not recorded',
        country: country?.name ?? 'Country not recorded',
        countryCode: country?.iso_code ?? '',
        city: uni?.city ?? '',
        programmeName: row.name,
        degreeLevel: DEGREE_WORDS[row.degree_level] ?? row.degree_level,
        degreeGroup: DEGREE_WORDS[row.degree_level] ?? row.degree_level,
        duration: row.duration_text ?? NOT_STATED,
        tuition: {
            amount: row.tuition_amount,
            currency: row.tuition_currency ?? '',
            period,
            notes: row.tuition_note ?? '',
            perYearGbp: row.tuition_gbp_per_year,
        },
        intakes: (row.intakes ?? []).join('; '),
        deadline: {
            text: row.deadline_text ?? NOT_STATED,
            next: kind === 'fixed' ? row.deadline_date : null,
            past: [],
            annual,
            kind,
            state: 'unclear',
        },
        minAcademicRequirement: row.academic_requirement ?? NOT_STATED,
        englishRequirement: row.english_requirement ?? NOT_STATED,
        english: { ielts, toefl, other },
        officialProgrammeUrl: row.source_url ?? '',
        officialSourceUrl: row.source_url ?? '',
        dateChecked: row.date_checked ?? '',
        verificationStatus: (row.verification_status === 'verified' ? 'VERIFIED' : 'NEEDS REVIEW') as VerificationStatus,
        notes: row.reviewer_note ?? '',
        missing,
    };
}

/** All published programmes, one query per request. Throws DataSourceError if the database cannot be read. */
export const allProgrammes = cache(async (): Promise<Programme[]> => {
    const rows = await select<ProgrammeRow[]>('programmes', {
        select: SELECT,
        verification_status: 'in.(verified,needs_review)',
        order: 'slug.asc',
    });
    if (!Array.isArray(rows)) {
        throw new Error('The programme database returned an unexpected shape.');
    }
    return rows.map(toProgramme);
});

export const datasetMeta = cache(async (): Promise<DatasetMeta> => {
    const programmes = await allProgrammes();
    const verified = programmes.filter((p) => p.verificationStatus === 'VERIFIED').length;
    const dates = programmes.map((p) => p.dateChecked).filter(Boolean).sort();
    return {
        generatedAt: new Date().toISOString(),
        sourceFile: 'Supabase (public.programmes)',
        sourceDescription: 'Read live from the database through row-level security.',
        rowCount: programmes.length,
        verified,
        needsReview: programmes.length - verified,
        lastChecked: dates.length > 0 ? dates[dates.length - 1] : '',
        fx: { base: 'GBP', rateDate: '2026-12-14', source: 'ECB reference rates', perGbp: {} },
    };
});

export async function getProgrammeBySlug(slug: string): Promise<Programme | null> {
    const programmes = await allProgrammes();
    return programmes.find((p) => p.slug === slug) ?? null;
}

export async function getProgrammesBySlugs(slugs: string[]): Promise<Programme[]> {
    const programmes = await allProgrammes();
    const order = new Map(slugs.map((s, i) => [s, i]));
    return programmes.filter((p) => order.has(p.slug)).sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
}

/** Deadline state measured against today, not against the day the row was written. */
export function currentDeadlineState(p: Programme, today = new Date()): { state: DeadlineState; next: string | null } {
    const t = today.toISOString().slice(0, 10);
    if (p.deadline.kind === 'fixed' && p.deadline.next) {
        return p.deadline.next >= t ? { state: 'open', next: p.deadline.next } : { state: 'closed', next: null };
    }
    if (p.deadline.kind === 'annual_cycle') return { state: 'annual', next: null };
    return { state: 'unclear', next: null };
}

export interface Facets {
    countries: { value: string; label: string; count: number }[];
    degrees: { value: string; label: string; count: number }[];
}

export async function getFacets(): Promise<Facets> {
    const programmes = await allProgrammes();
    const count = (key: (p: Programme) => string) => {
        const m = new Map<string, number>();
        for (const p of programmes) m.set(key(p), (m.get(key(p)) ?? 0) + 1);
        return m;
    };
    const countries = count((p) => p.country);
    const degrees = count((p) => p.degreeLevel);
    return {
        countries: [...countries.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([value, n]) => ({ value, label: value, count: n })),
        degrees: [...degrees.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([value, n]) => ({ value, label: value, count: n })),
    };
}

export const CEILINGS = [
    { value: 'any', label: 'Any tuition' },
    { value: '5000', label: 'Up to £5,000 a year' },
    { value: '10000', label: 'Up to £10,000 a year' },
    { value: '20000', label: 'Up to £20,000 a year' },
    { value: '35000', label: 'Up to £35,000 a year' },
    { value: '50000', label: 'Up to £50,000 a year' },
];

export const ENGLISH_OPTIONS = [
    { value: 'any', label: 'Any English test' },
    { value: 'ielts', label: 'IELTS accepted' },
    { value: 'toefl', label: 'TOEFL accepted' },
    { value: 'either', label: 'IELTS or TOEFL accepted' },
];

export const DEADLINE_OPTIONS = [
    { value: 'any', label: 'Any deadline' },
    { value: 'open', label: 'Open now' },
    { value: 'closed', label: 'Closed for the next intake' },
    { value: 'annual', label: 'Annual cycle, year not printed' },
];

function saysYes(v: string) {
    return /^yes\b/i.test(v.trim());
}

export interface FilterResult {
    programmes: Programme[];
    total: number;
    /** Rows hidden only because their official page states no tuition figure. */
    hiddenForUnknownTuition: number;
}

export async function filterProgrammes(filters: Partial<ProgrammeFilters> = {}, today = new Date()): Promise<FilterResult> {
    const f = { ...EMPTY_FILTERS, ...filters };
    const all = await allProgrammes();
    const total = all.length;
    let hiddenForUnknownTuition = 0;

    const programmes = all.filter((p) => {
        if (f.country !== 'any' && p.country !== f.country) return false;
        if (f.degree !== 'any' && p.degreeLevel !== f.degree) return false;

        if (f.ceiling !== 'any') {
            const ceiling = Number(f.ceiling);
            if (p.tuition.perYearGbp === null) {
                hiddenForUnknownTuition++;
                return false;
            }
            if (p.tuition.perYearGbp > ceiling) return false;
        }

        if (f.english !== 'any') {
            const ielts = saysYes(p.english.ielts);
            const toefl = saysYes(p.english.toefl);
            if (f.english === 'ielts' && !ielts) return false;
            if (f.english === 'toefl' && !toefl) return false;
            if (f.english === 'either' && !ielts && !toefl) return false;
        }

        if (f.deadline !== 'any') {
            const { state } = currentDeadlineState(p, today);
            if (state !== f.deadline) return false;
        }

        return true;
    });

    return { programmes, total, hiddenForUnknownTuition };
}

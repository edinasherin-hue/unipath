import type { ProgrammeFilters } from './types';

export type Query = Record<string, string | string[] | undefined>;

const FILTER_KEYS: (keyof ProgrammeFilters)[] = ['country', 'degree', 'ceiling', 'english', 'deadline'];

export function readFilters(params: Query): ProgrammeFilters {
    const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
    return {
        country: one(params.country) || 'any',
        degree: one(params.degree) || 'any',
        ceiling: one(params.ceiling) || 'any',
        english: one(params.english) || 'any',
        deadline: one(params.deadline) || 'any',
    };
}

export function readCompare(params: Query): string[] {
    const raw = params.compare;
    const value = Array.isArray(raw) ? raw.join(',') : raw;
    if (!value) return [];
    return [...new Set(value.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, 4);
}

/** The compare page takes ?ids=, the finder keeps its selection in ?compare=. */
export function readIds(params: Query): string[] {
    const raw = params.ids ?? params.compare;
    const value = Array.isArray(raw) ? raw.join(',') : raw;
    if (!value) return [];
    return [...new Set(value.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, 4);
}

export function filtersToQuery(filters: ProgrammeFilters): Record<string, string> {
    const out: Record<string, string> = {};
    for (const key of FILTER_KEYS) {
        const value = filters[key];
        if (value && value !== 'any') out[key] = value;
    }
    return out;
}

function toSearch(params: Record<string, string>): string {
    const entries = Object.entries(params).filter(([, v]) => v !== '' && v !== undefined);
    return entries.length ? `?${new URLSearchParams(entries).toString()}` : '';
}

/** A link that keeps the current filters and toggles one programme in or out of the comparison. */
export function toggleCompareHref(filters: ProgrammeFilters, selected: string[], slug: string): string {
    const next = selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug].slice(0, 4);
    return `/${toSearch({ ...filtersToQuery(filters), ...(next.length ? { compare: next.join(',') } : {}) })}`;
}

export function compareHref(filters: ProgrammeFilters, selected: string[]): string {
    const query = selected.length ? `?ids=${encodeURIComponent(selected.join(','))}` : '';
    void filters;
    return `/compare${query}`;
}

/** Same filters, one value changed. Used by the filter chips and the clear link. */
export function withFilter(filters: ProgrammeFilters, key: keyof ProgrammeFilters, value: string, selected: string[]): string {
    const next = { ...filters, [key]: value };
    return `/${toSearch({ ...filtersToQuery(next), ...(selected.length ? { compare: selected.join(',') } : {}) })}`;
}

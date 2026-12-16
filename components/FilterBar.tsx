'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { Facets } from '@/lib/data';
import { CEILINGS, DEADLINE_OPTIONS, ENGLISH_OPTIONS } from '@/lib/data';
import type { ProgrammeFilters } from '@/lib/types';

function Field({
    id,
    label,
    value,
    onChange,
    options,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="min-w-0">
            <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wide text-ink-2">
                {label}
            </label>
            <select
                id={id}
                name={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 w-full rounded border border-line bg-surface px-2.5 py-2 text-sm"
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

export function FilterBar({
    facets,
    initial,
    compare,
    resultCount,
    total,
}: {
    facets: Facets;
    initial: ProgrammeFilters;
    compare: string[];
    resultCount: number;
    total: number;
}) {
    const router = useRouter();
    const [filters, setFilters] = useState<ProgrammeFilters>(initial);
    const [pending, startTransition] = useTransition();

    const countryOptions = [
        { value: 'any', label: `Any country (${facets.countries.reduce((n, c) => n + c.count, 0)})` },
        ...facets.countries.map((c) => ({ value: c.value, label: `${c.label} (${c.count})` })),
    ];
    const degreeOptions = [
        { value: 'any', label: 'Any degree level' },
        ...facets.degrees.map((d) => ({ value: d.value, label: `${d.label} (${d.count})` })),
    ];

    function apply(next: ProgrammeFilters) {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(next)) if (v && v !== 'any') params.set(k, v);
        if (compare.length) params.set('compare', compare.join(','));
        const qs = params.toString();
        startTransition(() => router.push(qs ? `/?${qs}` : '/', { scroll: false }));
    }

    function set(key: keyof ProgrammeFilters) {
        return (value: string) => {
            const next = { ...filters, [key]: value };
            setFilters(next);
            apply(next);
        };
    }

    const anyFilter = Object.values(filters).some((v) => v !== 'any');

    return (
        <section aria-labelledby="filters-heading" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="filters-heading" className="text-base font-semibold">
                    Filter
                </h2>
                <p className="text-sm text-ink-2" role="status" aria-live="polite">
                    {pending ? 'Filtering…' : `${resultCount} of ${total} programmes`}
                </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Field id="country" label="Country" value={filters.country} onChange={set('country')} options={countryOptions} />
                <Field id="degree" label="Degree level" value={filters.degree} onChange={set('degree')} options={degreeOptions} />
                <Field id="ceiling" label="Tuition ceiling" value={filters.ceiling} onChange={set('ceiling')} options={CEILINGS} />
                <Field id="english" label="English test" value={filters.english} onChange={set('english')} options={ENGLISH_OPTIONS} />
                <Field id="deadline" label="Deadline" value={filters.deadline} onChange={set('deadline')} options={DEADLINE_OPTIONS} />
            </div>

            {anyFilter ? (
                <button
                    type="button"
                    onClick={() => {
                        const cleared: ProgrammeFilters = { country: 'any', degree: 'any', ceiling: 'any', english: 'any', deadline: 'any' };
                        setFilters(cleared);
                        apply(cleared);
                    }}
                    className="mt-3 text-sm font-medium text-accent underline underline-offset-2 hover:no-underline"
                >
                    Clear all filters
                </button>
            ) : null}

            <p className="mt-3 text-xs text-ink-3">
                Tuition ceilings use one GBP figure per year, converted from the currency the university states at ECB reference rates on 14 December 2026.
                The official page is always the authority.
            </p>
        </section>
    );
}

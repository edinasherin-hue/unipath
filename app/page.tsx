import Link from 'next/link';
import { DataUnavailable } from '@/components/DataUnavailable';
import { FilterBar } from '@/components/FilterBar';
import { ProgrammeCard } from '@/components/ProgrammeCard';
import { datasetMeta, filterProgrammes, getFacets } from '@/lib/data';
import { longDate } from '@/lib/format';
import { readCompare, readFilters, toggleCompareHref } from '@/lib/links';
import type { Query } from '@/lib/links';

// The finder reads the live database on every request, so it is never a
// build-time snapshot pretending to be current.
export const dynamic = 'force-dynamic';

export default async function FinderPage({ searchParams }: { searchParams: Promise<Query> }) {
    const params = await searchParams;
    const filters = readFilters(params);
    const compare = readCompare(params);

    let facets;
    let result;
    let meta;
    try {
        [facets, result, meta] = await Promise.all([getFacets(), filterProgrammes(filters), datasetMeta()]);
    } catch (error) {
        return <DataUnavailable error={error} retryHref="/" />;
    }

    const { programmes, total, hiddenForUnknownTuition } = result;
    const today = new Date();

    return (
        <div className="space-y-5">
            <header className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Computer science master’s programmes</h1>
                <p className="max-w-2xl text-ink-2">
                    {meta.rowCount} programmes in Germany, Japan and the United Kingdom, read live from the database. Every fee, deadline and
                    requirement was read on the university’s own page{meta.lastChecked ? `, most recently on ${longDate(meta.lastChecked)}` : ''}, and each
                    card links to it.
                </p>
            </header>

            <FilterBar facets={facets} initial={filters} compare={compare} resultCount={programmes.length} total={total} />

            <section aria-labelledby="results-heading" className="space-y-3">
                <h2 id="results-heading" className="sr-only">
                    Results
                </h2>

                {hiddenForUnknownTuition > 0 ? (
                    <p className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink-2">
                        {hiddenForUnknownTuition} programme{hiddenForUnknownTuition === 1 ? '' : 's'} hidden while a tuition ceiling is set, because the
                        official page states no tuition figure and it cannot be shown to fit under the ceiling.
                    </p>
                ) : null}

                {programmes.length === 0 ? (
                    <div className="rounded-lg border border-line bg-surface p-6">
                        <h3 className="text-lg font-semibold">Nothing matches those filters yet</h3>
                        <p className="mt-1 text-ink-2">
                            There are only {total} programmes in this batch, so a narrow filter empties the list quickly. Widening the tuition ceiling or
                            setting a filter back to “Any” usually brings programmes back.
                        </p>
                        <Link href="/" className="mt-4 inline-block rounded bg-ink px-4 py-2 text-sm font-medium text-white">
                            Clear all filters
                        </Link>
                    </div>
                ) : (
                    <ul className="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
                        {programmes.map((p) => (
                            <li key={p.slug} className="min-w-0">
                                <ProgrammeCard
                                    programme={p}
                                    today={today}
                                    toggleHref={toggleCompareHref(filters, compare, p.slug)}
                                    inCompare={compare.includes(p.slug)}
                                    compareFull={compare.length >= 4}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {compare.length > 0 ? (
                <div className="sticky bottom-4 z-10 rounded-lg border border-line bg-surface p-3 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm">
                            <span className="font-semibold">{compare.length} selected</span>{' '}
                            <span className="text-ink-2">of 4 for comparison</span>
                        </p>
                        <div className="flex items-center gap-3">
                            <Link
                                href={`/compare?ids=${encodeURIComponent(compare.join(','))}`}
                                className="rounded bg-ink px-4 py-2 text-sm font-medium text-white"
                            >
                                Compare {compare.length}
                            </Link>
                            <Link href={`/?${new URLSearchParams({ ...filtersAsQuery(filters) }).toString()}`} className="text-sm text-accent underline">
                                Clear
                            </Link>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

function filtersAsQuery(filters: ReturnType<typeof readFilters>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(filters)) if (v && v !== 'any') out[k] = v;
    return out;
}

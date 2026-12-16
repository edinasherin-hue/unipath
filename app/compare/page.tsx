import Link from 'next/link';
import type { Metadata } from 'next';
import { CompareTable } from '@/components/CompareTable';
import { DataUnavailable } from '@/components/DataUnavailable';
import { getProgrammesBySlugs } from '@/lib/data';
import { readIds } from '@/lib/links';
import type { Query } from '@/lib/links';

export const metadata: Metadata = { title: 'Compare programmes · UniPath' };

// Compared rows come from the live database on each request.
export const dynamic = 'force-dynamic';

export default async function ComparePage({ searchParams }: { searchParams: Promise<Query> }) {
    const params = await searchParams;
    const ids = readIds(params);
    let programmes;
    try {
        programmes = await getProgrammesBySlugs(ids);
    } catch (error) {
        return <DataUnavailable error={error} retryHref={`/compare?ids=${encodeURIComponent(ids.join(','))}`} />;
    }

    return (
        <div className="space-y-5">
            <header className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Compare programmes</h1>
                <p className="max-w-2xl text-ink-2">
                    Up to four at a time, side by side, with the same fields in the same order. Every value comes from the official page named at the bottom
                    of its column.
                </p>
            </header>

            {programmes.length === 0 ? (
                <div className="rounded-lg border border-line bg-surface p-6">
                    <h2 className="text-lg font-semibold">Nothing selected yet</h2>
                    <p className="mt-1 text-ink-2">Pick up to four programmes with “Add to compare” on the finder, then come back here.</p>
                    <Link href="/" className="mt-4 inline-block rounded bg-ink px-4 py-2 text-sm font-medium text-white">
                        Find programmes
                    </Link>
                </div>
            ) : (
                <>
                    {programmes.length === 1 ? (
                        <p className="rounded border border-line bg-surface px-3 py-2 text-sm text-ink-2">
                            One programme selected. Add another to see them side by side.
                        </p>
                    ) : null}
                    <CompareTable programmes={programmes} today={new Date()} />
                    <p>
                        <Link href="/" className="text-sm text-accent underline underline-offset-2">
                            Add or remove programmes
                        </Link>
                    </p>
                </>
            )}
        </div>
    );
}

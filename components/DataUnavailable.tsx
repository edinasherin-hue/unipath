import Link from 'next/link';
import type { DataSourceError } from '@/lib/supabase';

/**
 * What a visitor sees when the database cannot be read.
 *
 * It says what happened, says that nothing is being shown rather than an old
 * copy, and gives a way to try again. It never shows a blank page and never
 * shows stale rows as if they were current.
 */
export function DataUnavailable({ error, retryHref }: { error: unknown; retryHref: string }) {
    const e = error as Partial<DataSourceError> | undefined;
    const kind = e?.kind ?? 'unknown';

    const detail =
        kind === 'config'
            ? 'The site is missing its database configuration, so it has nothing to read. This is a setup problem, not a problem with the programmes.'
            : kind === 'network'
              ? 'The database did not answer. It may be paused, or the connection may be down.'
              : kind === 'http'
                ? `The database refused the request${e?.status ? ` (${e.status})` : ''}.`
                : 'The database answered with something this page could not read.';

    return (
        <div className="rounded-lg border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold">The programme data is unavailable right now</h2>
            <p className="mt-2 text-ink-2">{detail}</p>
            <p className="mt-2 text-sm text-ink-3">
                Nothing is shown rather than a saved copy, because a saved copy could be out of date. Every programme on this site normally comes
                straight from the database, with the date it was last checked.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link href={retryHref} className="rounded bg-ink px-4 py-2 text-sm font-medium text-white">
                    Try again
                </Link>
                <Link href="/" className="text-sm text-accent underline">
                    Back to the finder
                </Link>
            </div>
            {process.env.NODE_ENV !== 'production' && e?.message ? (
                <p className="mt-4 rounded bg-ground px-3 py-2 text-xs text-ink-3">
                    Development detail: {e.message}
                </p>
            ) : null}
        </div>
    );
}

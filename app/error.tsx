'use client';

/**
 * Last-resort boundary for anything that throws outside a page's own handling,
 * for example a client component failing during a transition. A page that
 * catches a database error itself shows the fuller DataUnavailable panel.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <div className="rounded-lg border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold">Something went wrong on this page</h2>
            <p className="mt-2 text-ink-2">
                The page could not finish loading. Nothing was changed, and no data was lost: this site only reads.
            </p>
            <button onClick={reset} className="mt-4 rounded bg-ink px-4 py-2 text-sm font-medium text-white">
                Try again
            </button>
            {process.env.NODE_ENV !== 'production' && error?.message ? (
                <p className="mt-4 rounded bg-ground px-3 py-2 text-xs text-ink-3">Development detail: {error.message}</p>
            ) : null}
        </div>
    );
}

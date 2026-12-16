import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { datasetMeta } from '@/lib/data';
import { longDate } from '@/lib/format';

export const metadata: Metadata = {
    title: 'UniPath: verified computer science master’s programmes',
    description:
        'Computer science master’s programmes in Germany, Japan and the UK, each with an official source and the date it was checked.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    // The footer counts come from the database. If it cannot be read, the pages
    // show their own error state, and the footer simply says so instead of
    // claiming numbers it does not have.
    const meta = await datasetMeta().catch(() => null);
    return (
        <html lang="en">
            <body className="min-h-screen">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow"
                >
                    Skip to content
                </a>
                <header className="border-b border-line bg-surface">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <Link href="/" className="text-lg font-semibold tracking-tight">
                            UniPath
                        </Link>
                        <nav aria-label="Main" className="flex items-center gap-4 text-sm">
                            <Link href="/" className="text-ink-2 hover:text-ink">
                                Find programmes
                            </Link>
                            <Link href="/compare" className="text-ink-2 hover:text-ink">
                                Compare
                            </Link>
                        </nav>
                    </div>
                </header>
                <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
                    {children}
                </main>
                <footer className="mt-12 border-t border-line bg-surface">
                    <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-sm text-ink-2 sm:px-6">
                        <p>
                            {meta
                                ? `${meta.rowCount} programmes, ${meta.verified} verified and ${meta.needsReview} awaiting review. Every value was read on the university’s own page${meta.lastChecked ? `, most recently on ${longDate(meta.lastChecked)}` : ''}.`
                                : 'The programme counts are unavailable while the database cannot be read.'}
                        </p>
                        <p>
                            Where an official page states nothing, this site says so instead of filling the gap. UniPath does not apply for anyone and
                            takes no commission.
                        </p>
                    </div>
                </footer>
            </body>
        </html>
    );
}

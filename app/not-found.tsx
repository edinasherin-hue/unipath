import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="mx-auto max-w-xl rounded-lg border border-line bg-surface p-6">
            <h1 className="text-xl font-semibold">That page is not here</h1>
            <p className="mt-2 text-ink-2">
                The programme may have been renamed, or the link may be mistyped. There are 15 programmes in this first batch, all reachable from the
                finder.
            </p>
            <Link href="/" className="mt-4 inline-block rounded bg-ink px-4 py-2 text-sm font-medium text-white">
                Find programmes
            </Link>
        </div>
    );
}

export default function Loading() {
    return (
        <div className="space-y-5" aria-busy="true" aria-live="polite">
            <p className="sr-only">Loading programmes…</p>
            <div className="h-8 w-2/3 animate-pulse rounded bg-line" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-line" />
            <div className="h-28 animate-pulse rounded-lg bg-line" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-64 animate-pulse rounded-lg bg-line" />
                ))}
            </div>
        </div>
    );
}

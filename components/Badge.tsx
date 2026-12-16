import type { VerificationStatus } from '@/lib/types';

export function Badge({ status }: { status: VerificationStatus }) {
    const verified = status === 'VERIFIED';
    return (
        <span
            className={[
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide',
                verified ? 'bg-verified-soft text-verified' : 'bg-review-soft text-review',
            ].join(' ')}
        >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
            {verified ? 'Verified' : 'Needs review'}
        </span>
    );
}

export function StateChip({ tone, children }: { tone: 'open' | 'closed' | 'quiet'; children: React.ReactNode }) {
    const styles = {
        open: 'bg-verified-soft text-verified',
        closed: 'bg-ground text-ink-2',
        quiet: 'bg-ground text-ink-2',
    }[tone];
    return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${styles}`}>{children}</span>;
}

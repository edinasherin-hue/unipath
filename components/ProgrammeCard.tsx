import Link from 'next/link';
import { Badge, StateChip } from './Badge';
import { currentDeadlineState } from '@/lib/data';
import { NOT_STATED, daysFromToday, gbp, money, shortDate, tuitionLine, yesNoShort } from '@/lib/format';
import type { Programme } from '@/lib/types';

function deadlineChip(p: Programme, today: Date) {
    const { state, next } = currentDeadlineState(p, today);
    if (state === 'open' && next) {
        const days = daysFromToday(next, today);
        return (
            <StateChip tone="open">
                Open until {shortDate(next)}
                {days >= 0 && days <= 60 ? ` · ${days === 0 ? 'today' : `${days} days left`}` : ''}
            </StateChip>
        );
    }
    if (state === 'closed') return <StateChip tone="closed">Closed for the next intake</StateChip>;
    if (state === 'annual') return <StateChip tone="quiet">Annual cycle, year not printed</StateChip>;
    return <StateChip tone="quiet">Deadline not clear from the page</StateChip>;
}

export function ProgrammeCard({
    programme: p,
    today,
    toggleHref,
    inCompare,
    compareFull,
}: {
    programme: Programme;
    today: Date;
    toggleHref: string;
    inCompare: boolean;
    compareFull: boolean;
}) {
    const tuition = tuitionLine(p.tuition.amount, p.tuition.currency, p.tuition.period);
    const gbpNote =
        p.tuition.perYearGbp === null || p.tuition.perYearGbp === 0 || p.tuition.currency === 'GBP'
            ? null
            : `≈ ${gbp(p.tuition.perYearGbp)} a year`;

    return (
        <article className="flex h-full flex-col rounded-lg border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <Badge status={p.verificationStatus} />
                {deadlineChip(p, today)}
            </div>

            <h2 className="mt-3 text-lg font-semibold leading-snug">
                <Link href={`/programmes/${p.slug}`} className="hover:underline">
                    {p.programmeName}
                </Link>
            </h2>
            <p className="mt-1 text-sm text-ink-2">
                {p.university} · {p.city}, {p.country}
            </p>
            <p className="text-sm text-ink-2">{p.degreeLevel}</p>

            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div className="flex justify-between gap-3 border-t border-line pt-1.5 sm:block sm:border-0 sm:pt-0">
                    <dt className="text-ink-3">Tuition</dt>
                    <dd className="text-right font-medium sm:text-left">
                        {tuition}
                        {gbpNote ? <span className="block text-xs font-normal text-ink-3">{gbpNote}</span> : null}
                    </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-line pt-1.5 sm:block sm:border-0 sm:pt-0">
                    <dt className="text-ink-3">English</dt>
                    <dd className="text-right sm:text-left">
                        IELTS {yesNoShort(p.english.ielts)}
                        <span className="block text-xs text-ink-3">TOEFL {yesNoShort(p.english.toefl)}</span>
                    </dd>
                </div>
            </dl>

            <div className="mt-auto">
            {p.missing.length > 0 ? (
                <p className="mt-3 rounded bg-ground px-2.5 py-1.5 text-xs text-ink-2">
                    <span className="font-medium">{NOT_STATED}:</span> {p.missing.join(', ')}
                </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-sm">
                <a
                    href={p.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline decoration-1 underline-offset-2 hover:no-underline"
                >
                    Official page
                    <span className="sr-only"> for {p.programmeName} at {p.university} (opens in a new tab)</span>
                </a>
                <span className="text-ink-3">Checked {shortDate(p.dateChecked)}</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <Link href={`/programmes/${p.slug}`} className="rounded border border-line px-3 py-1.5 font-medium hover:bg-ground">
                    See all fields
                </Link>
                {inCompare ? (
                    <Link href={toggleHref} className="rounded bg-ink px-3 py-1.5 font-medium text-white">
                        In compare · remove
                    </Link>
                ) : compareFull ? (
                    <span className="text-ink-3">Compare is full (4)</span>
                ) : (
                    <Link href={toggleHref} className="rounded border border-line px-3 py-1.5 font-medium hover:bg-ground">
                        Add to compare
                    </Link>
                )}
            </div>
            </div>
        </article>
    );
}

export function moneyLabel(p: Programme) {
    return money(p.tuition.amount, p.tuition.currency);
}

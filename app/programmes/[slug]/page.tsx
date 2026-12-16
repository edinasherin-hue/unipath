import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Badge, StateChip } from '@/components/Badge';
import { DataUnavailable } from '@/components/DataUnavailable';
import { currentDeadlineState, getProgrammeBySlug } from '@/lib/data';
import { NOT_STATED, daysFromToday, gbp, shortDate, tuitionLine } from '@/lib/format';

// One page per programme, read from the live database on each request.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    // A metadata failure must not take the page down; the page shows its own error state.
    const p = await getProgrammeBySlug(slug).catch(() => null);
    if (!p) return { title: 'Programme · UniPath' };
    return { title: `${p.programmeName} at ${p.university} · UniPath`, description: `${p.degreeLevel}, ${p.city}, ${p.country}. Checked ${p.dateChecked}.` };
}

function Row({ label, children, stated = true }: { label: string; children: React.ReactNode; stated?: boolean }) {
    return (
        <div className="grid grid-cols-1 gap-1 border-t border-line py-3 sm:grid-cols-[220px_1fr] sm:gap-4">
            <dt className="text-sm font-medium text-ink-2">{label}</dt>
            <dd className={`text-sm ${stated ? '' : 'italic text-review'}`}>{children}</dd>
        </div>
    );
}

export default async function ProgrammePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    let p;
    try {
        p = await getProgrammeBySlug(slug);
    } catch (error) {
        return <DataUnavailable error={error} retryHref={`/programmes/${slug}`} />;
    }
    if (!p) notFound();

    const today = new Date();
    const { state, next } = currentDeadlineState(p, today);
    const days = next ? daysFromToday(next, today) : null;

    return (
        <article className="space-y-6">
            <div>
                <Link href="/" className="text-sm text-accent underline underline-offset-2">
                    Back to all programmes
                </Link>
            </div>

            <header className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge status={p.verificationStatus} />
                    {state === 'open' && next ? (
                        <StateChip tone="open">
                            Open until {shortDate(next)}
                            {days !== null && days >= 0 ? ` · ${days} days left` : ''}
                        </StateChip>
                    ) : state === 'closed' ? (
                        <StateChip tone="closed">Closed for the next intake</StateChip>
                    ) : state === 'annual' ? (
                        <StateChip tone="quiet">Annual cycle, year not printed</StateChip>
                    ) : (
                        <StateChip tone="quiet">Deadline not clear from the page</StateChip>
                    )}
                </div>
                <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{p.programmeName}</h1>
                <p className="text-ink-2">
                    {p.university} · {p.city}, {p.country} · {p.degreeLevel}
                </p>
                <p className="flex flex-wrap items-center gap-3 pt-1 text-sm">
                    <Link href={`/compare?ids=${p.slug}`} className="rounded border border-line px-3 py-1.5 font-medium hover:bg-ground">
                        Compare this programme
                    </Link>
                    <a
                        href={p.officialSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent underline underline-offset-2"
                    >
                        Open the official page
                        <span className="sr-only"> for {p.programmeName} at {p.university} (opens in a new tab)</span>
                    </a>
                </p>
            </header>

            {p.missing.length > 0 ? (
                <div className="rounded border border-line bg-review-soft px-4 py-3 text-sm">
                    <p className="font-medium text-review">The official page states nothing for: {p.missing.join(', ')}.</p>
                    <p className="mt-1 text-ink-2">
                        Those fields are shown below as “{NOT_STATED}” rather than guessed or left out. Check the official page before you rely on them.
                    </p>
                </div>
            ) : null}

            <section aria-labelledby="facts">
                <h2 id="facts" className="mb-1 text-lg font-semibold">
                    Every field, as the page states it
                </h2>
                <dl>
                    <Row label="University">{p.university}</Row>
                    <Row label="Country and city">
                        {p.country} · {p.city}
                    </Row>
                    <Row label="Degree level">{p.degreeLevel}</Row>
                    <Row label="Duration" stated={p.duration !== NOT_STATED}>
                        {p.duration}
                    </Row>
                    <Row label="Tuition" stated={p.tuition.amount !== null}>
                        {tuitionLine(p.tuition.amount, p.tuition.currency, p.tuition.period)}
                        {p.tuition.notes && p.tuition.notes !== NOT_STATED ? <span className="mt-1 block text-ink-2">{p.tuition.notes}</span> : null}
                        {p.tuition.perYearGbp !== null ? (
                            <span className="mt-1 block text-xs text-ink-3">
                                ≈ {gbp(p.tuition.perYearGbp)} a year, converted at ECB reference rates on 14 December 2026, used only so programmes in
                                different currencies can be compared.
                            </span>
                        ) : null}
                    </Row>
                    <Row label="Intakes" stated={p.intakes !== NOT_STATED}>
                        {p.intakes}
                    </Row>
                    <Row label="Application deadline" stated={state !== 'unclear'}>
                        {p.deadline.text}
                        {state === 'annual' ? (
                            <span className="mt-1 block text-ink-2">
                                The page gives {p.deadline.annual.join(', ')} without a year, so this site does not claim a date.
                            </span>
                        ) : null}
                    </Row>
                    <Row label="Academic requirement" stated={p.minAcademicRequirement !== NOT_STATED}>
                        {p.minAcademicRequirement}
                    </Row>
                    <Row label="English requirement" stated={p.englishRequirement !== NOT_STATED}>
                        {p.englishRequirement}
                    </Row>
                    <Row label="IELTS accepted" stated={p.english.ielts !== NOT_STATED}>
                        {p.english.ielts}
                    </Row>
                    <Row label="TOEFL accepted" stated={p.english.toefl !== NOT_STATED}>
                        {p.english.toefl}
                    </Row>
                    <Row label="Other English tests" stated={p.english.other !== NOT_STATED}>
                        {p.english.other}
                    </Row>
                </dl>
            </section>

            <section aria-labelledby="provenance" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
                <h2 id="provenance" className="text-lg font-semibold">
                    Where this came from
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm">
                    <li>
                        <span className="text-ink-2">Official programme page: </span>
                        <a href={p.officialProgrammeUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                            {p.officialProgrammeUrl}
                        </a>
                    </li>
                    {p.officialSourceUrl !== p.officialProgrammeUrl ? (
                        <li>
                            <span className="text-ink-2">Source used for the checks: </span>
                            <a href={p.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                                {p.officialSourceUrl}
                            </a>
                        </li>
                    ) : null}
                    <li>
                        <span className="text-ink-2">Checked on: </span>
                        {shortDate(p.dateChecked)}
                    </li>
                    <li>
                        <span className="text-ink-2">Status: </span>
                        {p.verificationStatus === 'VERIFIED'
                            ? 'verified, every displayed value was read on the official page'
                            : 'needs review, at least one value could not be confirmed on the official page'}
                    </li>
                    {p.notes ? (
                        <li>
                            <span className="text-ink-2">Reviewer note: </span>
                            {p.notes}
                        </li>
                    ) : null}
                </ul>
                <p className="mt-3 text-xs text-ink-3">
                    Deadlines and fees change. This page records what the official page said on the date above, and nothing more.
                </p>
            </section>
        </article>
    );
}

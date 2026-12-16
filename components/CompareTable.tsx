import Link from 'next/link';
import { Badge } from './Badge';
import { currentDeadlineState } from '@/lib/data';
import { NOT_STATED, gbp, shortDate, tuitionLine, yesNo } from '@/lib/format';
import type { Programme } from '@/lib/types';

function deadlineWords(p: Programme, today: Date): string {
    const { state, next } = currentDeadlineState(p, today);
    if (state === 'open' && next) return `Open until ${shortDate(next)}`;
    if (state === 'closed') return 'Closed for the next intake';
    if (state === 'annual') return `Annual cycle, ${p.deadline.annual.join(' and ')}`;
    return 'Deadline not clear from the page';
}

type Cell = { label: string; value: string };

function cellsFor(p: Programme, today: Date): Cell[] {
    return [
        { label: 'Country', value: `${p.city}, ${p.country}` },
        { label: 'Degree level', value: p.degreeLevel },
        { label: 'Duration', value: p.duration },
        { label: 'Tuition', value: tuitionLine(p.tuition.amount, p.tuition.currency, p.tuition.period) },
        { label: 'Per year, in GBP', value: p.tuition.perYearGbp === null ? NOT_STATED : gbp(p.tuition.perYearGbp) },
        { label: 'Deadline', value: deadlineWords(p, today) },
        { label: 'Deadline as stated', value: p.deadline.text },
        { label: 'IELTS', value: yesNo(p.english.ielts) },
        { label: 'TOEFL', value: yesNo(p.english.toefl) },
        { label: 'Other English tests', value: p.english.other },
        { label: 'Academic requirement', value: p.minAcademicRequirement },
        { label: 'English requirement', value: p.englishRequirement },
        { label: 'Intakes', value: p.intakes },
        { label: 'Checked', value: shortDate(p.dateChecked) },
    ];
}

const ROW_LABELS = [
    'Country',
    'Degree level',
    'Duration',
    'Tuition',
    'Per year, in GBP',
    'Deadline',
    'Deadline as stated',
    'IELTS',
    'TOEFL',
    'Other English tests',
    'Academic requirement',
    'English requirement',
    'Intakes',
    'Checked',
];

function isStated(value: string) {
    return !/^not stated on official page$/i.test(value);
}

export function CompareTable({ programmes, today }: { programmes: Programme[]; today: Date }) {
    const columns = programmes.map((p) => ({ p, cells: cellsFor(p, today) }));

    return (
        <div>
            {/* Phones: one block per programme, every label repeated. */}
            <div className="space-y-4 md:hidden">
                {columns.map(({ p, cells }) => (
                    <section key={p.slug} className="rounded-lg border border-line bg-surface p-4">
                        <div className="flex items-center justify-between gap-2">
                            <Badge status={p.verificationStatus} />
                            <span className="text-xs text-ink-3">Checked {shortDate(p.dateChecked)}</span>
                        </div>
                        <h2 className="mt-2 text-base font-semibold leading-snug">
                            <Link href={`/programmes/${p.slug}`} className="hover:underline">
                                {p.programmeName}
                            </Link>
                        </h2>
                        <p className="text-sm text-ink-2">{p.university}</p>
                        <dl className="mt-3 space-y-1.5 text-sm">
                            {cells.map((c) => (
                                <div key={c.label} className="border-t border-line pt-1.5">
                                    <dt className="text-xs uppercase tracking-wide text-ink-3">{c.label}</dt>
                                    <dd className={isStated(c.value) ? '' : 'italic text-review'}>{c.value}</dd>
                                </div>
                            ))}
                        </dl>
                        <a href={p.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-accent underline">
                            Official page
                        </a>
                    </section>
                ))}
            </div>

            {/* Tablet and desktop: a real table. */}
            <div className="hidden overflow-x-auto rounded-lg border border-line bg-surface md:block">
                <table className="w-full border-collapse text-sm">
                    <caption className="sr-only">Comparison of {programmes.length} programmes</caption>
                    <thead>
                        <tr>
                            <th scope="col" className="sticky left-0 z-10 w-40 bg-surface p-3 text-left align-bottom text-xs uppercase tracking-wide text-ink-3">
                                Field
                            </th>
                            {columns.map(({ p }) => (
                                <th key={p.slug} scope="col" className="min-w-[220px] border-l border-line p-3 text-left align-bottom">
                                    <span className="block text-xs font-normal text-ink-3">{p.university}</span>
                                    <Link href={`/programmes/${p.slug}`} className="font-semibold leading-snug hover:underline">
                                        {p.programmeName}
                                    </Link>
                                    <span className="mt-1 block">
                                        <Badge status={p.verificationStatus} />
                                    </span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {ROW_LABELS.map((label, i) => (
                            <tr key={label} className="border-t border-line align-top">
                                <th scope="row" className="sticky left-0 z-10 bg-surface p-3 text-left font-medium text-ink-2">
                                    {label}
                                </th>
                                {columns.map(({ p, cells }) => (
                                    <td key={p.slug} className={`border-l border-line p-3 ${isStated(cells[i].value) ? '' : 'italic text-review'}`}>
                                        {cells[i].value}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        <tr className="border-t border-line">
                            <th scope="row" className="sticky left-0 z-10 bg-surface p-3 text-left font-medium text-ink-2">
                                Source
                            </th>
                            {columns.map(({ p }) => (
                                <td key={p.slug} className="border-l border-line p-3">
                                    <a href={p.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                                        Official page
                                    </a>
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>

            <p className="mt-3 text-xs text-ink-3">
                Values shown as “{NOT_STATED}” are shown that way because the official page is silent on them, not because they were left out. The GBP figure
                is a conversion at ECB reference rates on 14 December 2026, for comparison only.
            </p>
        </div>
    );
}

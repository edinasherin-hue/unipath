export type VerificationStatus = 'VERIFIED' | 'NEEDS REVIEW';

export type DeadlineState = 'open' | 'closed' | 'annual' | 'unclear';

export type DeadlineKind = 'fixed' | 'annual_cycle' | 'rolling' | 'unknown';

export interface Deadline {
    /** The deadline exactly as the official page words it. Never rewritten. */
    text: string;
    /** What kind of deadline the page describes. Comes straight from the database. */
    kind: DeadlineKind;
    /** ISO date of the next deadline that was printed in full with a year. */
    next: string | null;
    /** Full dates in the text that had already passed when the data was built. */
    past: string[];
    /** Month and day the page printed without a year, e.g. "31 May". */
    annual: string[];
    /** State as of the build date. Recompute with currentDeadlineState() before showing. */
    state: DeadlineState;
}

export interface Tuition {
    /** As stated. null when the page states no figure. */
    amount: number | null;
    currency: string;
    period: string;
    notes: string;
    /** Derived: one comparable yearly figure in GBP, for the ceiling filter only. */
    perYearGbp: number | null;
}

export interface Programme {
    slug: string;
    university: string;
    country: string;
    countryCode: string;
    city: string;
    programmeName: string;
    degreeLevel: string;
    degreeGroup: string;
    duration: string;
    tuition: Tuition;
    intakes: string;
    deadline: Deadline;
    minAcademicRequirement: string;
    englishRequirement: string;
    english: { ielts: string; toefl: string; other: string };
    officialProgrammeUrl: string;
    officialSourceUrl: string;
    dateChecked: string;
    verificationStatus: VerificationStatus;
    notes: string;
    /** Field labels whose official page states nothing, e.g. ["Duration", "IELTS"]. */
    missing: string[];
}

export interface DatasetMeta {
    generatedAt: string;
    sourceFile: string;
    sourceDescription: string;
    rowCount: number;
    verified: number;
    needsReview: number;
    /** The most recent date any row was checked against its official page. */
    lastChecked: string;
    fx: { base: string; rateDate: string; source: string; perGbp: Record<string, number> };
}

export interface Dataset {
    meta: DatasetMeta;
    programmes: Programme[];
}

export interface ProgrammeFilters {
    country: string;
    degree: string;
    ceiling: string;
    english: string;
    deadline: string;
}

export const EMPTY_FILTERS: ProgrammeFilters = {
    country: 'any',
    degree: 'any',
    ceiling: 'any',
    english: 'any',
    deadline: 'any',
};

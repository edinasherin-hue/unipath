export const NOT_STATED = 'Not stated on official page';

export function isStated(value: string | null | undefined): boolean {
    if (!value) return false;
    return !/^not stated on official page$/i.test(value.trim());
}

export function money(amount: number | null, currency: string): string {
    if (amount === null) return NOT_STATED;
    try {
        return new Intl.NumberFormat('en-GB', {
            style: 'currency',
            currency,
            maximumFractionDigits: 0,
        }).format(amount);
    } catch {
        return `${amount} ${currency}`;
    }
}

export function gbp(amount: number | null): string {
    if (amount === null) return NOT_STATED;
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(amount);
}

export function longDate(iso: string): string {
    const d = new Date(`${iso}T00:00:00Z`);
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export function shortDate(iso: string): string {
    const d = new Date(`${iso}T00:00:00Z`);
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export function daysFromToday(iso: string, today = new Date()): number {
    const a = Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
    const b = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    return Math.round((a - b) / 86_400_000);
}

export function tuitionLine(amount: number | null, currency: string, period: string): string {
    if (amount === null) return NOT_STATED;
    if (amount === 0) return 'No tuition fee';
    const per = /^not (stated|applicable)/i.test(period) ? '' : ` ${period}`;
    return `${money(amount, currency)}${per}`;
}

/** "Yes - note: ..." collapses to "Yes" on cards; the full wording stays on the detail page. */
export function yesNo(value: string): string {
    const v = (value || '').trim();
    if (!v) return NOT_STATED;
    if (/^not stated on official page$/i.test(v)) return NOT_STATED;
    if (/^yes\b/i.test(v)) return 'Yes';
    if (/^no\b/i.test(v)) return 'No';
    return v;
}

/** Card-sized wording: the full "Not stated on official page" phrase appears in the card's missing-fields strip. */
export function yesNoShort(value: string): string {
    const short = yesNo(value);
    return short === NOT_STATED ? 'not stated' : short;
}

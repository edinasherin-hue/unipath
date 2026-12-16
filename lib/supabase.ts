/**
 * The only place that talks to Supabase over HTTP.
 *
 * The app uses the publishable key, which is safe in a browser because every
 * row it can reach is decided by the row-level security policies in the
 * database: published programmes and scholarships only, and nothing that
 * belongs to a student. There is no secret key anywhere in this project.
 *
 * Reads are uncached on purpose. The finder is meant to show what is in the
 * database now, not a copy of it from some earlier minute.
 */

export class DataSourceError extends Error {
    readonly kind: 'config' | 'network' | 'http' | 'shape';
    readonly status?: number;

    constructor(kind: 'config' | 'network' | 'http' | 'shape', message: string, status?: number) {
        super(message);
        this.name = 'DataSourceError';
        this.kind = kind;
        this.status = status;
    }
}

function config() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
        throw new DataSourceError(
            'config',
            'The database connection is not configured: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are missing from the environment.',
        );
    }
    return { url: url.replace(/\/+$/, ''), key };
}

/** GET one PostgREST path and return the parsed JSON. */
export async function select<T>(path: string, params: Record<string, string>): Promise<T> {
    const { url, key } = config();
    const query = new URLSearchParams(params).toString();
    const endpoint = `${url}/rest/v1/${path}?${query}`;

    let res: Response;
    try {
        res = await fetch(endpoint, {
            headers: { apikey: key, Accept: 'application/json' },
            cache: 'no-store',
            signal: AbortSignal.timeout(10_000),
        });
    } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        throw new DataSourceError('network', `Could not reach the programme database (${reason}).`);
    }

    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new DataSourceError('http', `The programme database answered ${res.status}${body ? `: ${body.slice(0, 160)}` : ''}.`, res.status);
    }

    try {
        return (await res.json()) as T;
    } catch {
        throw new DataSourceError('shape', 'The programme database returned something that is not JSON.');
    }
}

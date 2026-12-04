
export function pickRecordFields<T extends object, K extends keyof T>(
    records: T[],
    fieldsToInclude: K[],
    reverse: boolean = false,
): Pick<T, K>[] {
    const ret = records.map((r) => {
        const picked = {} as Pick<T, K>;
        for (const field of fieldsToInclude) {
            picked[field] = r[field];
        }
        return picked;
    });
    return reverse ? ret.reverse() : ret;
}

export function formatIntoJson(data: unknown): string {
    return JSON.stringify(
        data,
        (_key, value: unknown) =>
            typeof value === "bigint" ? value.toString() : value,
        2,
    );
}

export function log(title: string, payload?: unknown): void {
    const time = new Date().toLocaleTimeString();
    const body = payload === undefined ? "" : `\n${formatIntoJson(payload)}`;
    console.log(`[${time}] ${title}${body}\n\n`);
}

/**
 * @description run async functions with error being caught and logged
 * @param label used for logging when error is caught
 * @param fn any async function
 */
export async function runAsyncWithErrCaught(
    label: string,
    fn: () => Promise<void>,
): Promise<void> {
    try {
        await fn();
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        log(`ERROR (${label})`, { error: message });
        alert(message) // alert the error message to user e.g. same record hash for the same user, description too long, can be checked in mapVerifierError
    }
}
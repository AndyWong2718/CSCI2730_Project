
export const textEncoder = new TextEncoder();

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
 * @param fn any async function (if it returns null, please change it to another value if u want to avoid confusion with return (see returns))
 * @param args arguments for `fn`
 * @returns the return value from fn, or null if any error is caught
 */
export async function runAsyncWithErrCaught<
    TArgs extends unknown[],
    TRet
>(
    label: string,
    fn: (args: TArgs) => Promise<TRet>,
    ...args: TArgs
): Promise<TRet | null> {
    try {
        const ret: TRet = await fn(args);
        return ret;
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        log(`ERROR (${label})`, { error: message });
        alert(message) // alert the error message to user e.g. same record hash for the same user, description too long, can be checked in mapVerifierError
        return null;
    }
}
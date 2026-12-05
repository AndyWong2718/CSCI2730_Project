import {
    type ChangeEvent,
    type Dispatch,
    type SetStateAction,
} from "react";
import type { DocInfos } from "./types";
import { log, runAsyncWithErrCaught } from "../utils/utils";
import { hashLocalFile } from "../utils/docUtils";
import type { DocHash } from "../eth/VerifierTypes/Common";

export function updateForm<S>(
    setForm: Dispatch<SetStateAction<S>>,
    patch: Partial<DocInfos>,
): void {
    setForm((prev) => ({ ...prev, ...patch }));
}

export type GetDocInfoRetType = { filename: string, bytes: number, ext: string, docHash: DocHash };

export async function getDocInfoWhenDocChange(
    event: ChangeEvent<HTMLInputElement>
): Promise<GetDocInfoRetType | null> {
    const file = event.target.files?.[0];
    if (!file) { return null; }
    return await runAsyncWithErrCaught("hashFileSha256", async () => {
        const { filename, bytes, ext, docHash } = await hashLocalFile(file);
        log("Hashed File Locally", { filename, bytes, docHash });
        return { filename, bytes, ext, docHash };
    });
}


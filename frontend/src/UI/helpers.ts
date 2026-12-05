import {
    type ChangeEvent,
    type Dispatch,
    type SetStateAction,
} from "react";
import type { DocFormState } from "./types";
import { log, runAsyncWithErrCaught } from "../utils/utils";
import { hashLocalFile } from "../utils/docUtils";

export function updateForm<S>(
    setForm: Dispatch<SetStateAction<S>>,
    patch: Partial<DocFormState>,
): void {
    setForm((prev) => ({ ...prev, ...patch }));
}

export function handleFileChange(
    updateForm: (
        patch: Partial<DocFormState>
    ) => void,
    e: ChangeEvent<HTMLInputElement>,
): void {
    const file = e.target.files?.[0];
    if (!file) return;
    void runAsyncWithErrCaught("hashFileSha256", async () => {
        const { filename, bytes, ext, docHash } = await hashLocalFile(file);
        updateForm({
            docHash,
            description: "filename: " + filename,
            fileType: ext || "(no file extension)",
        });
        log("Hashed File Locally", { filename, bytes, docHash });
    });
}


import type { DocHash } from "../eth/VerifierTypes/Common";

export type DocInfos = {
    docHash: DocHash | null;
    fileType: string;
    description: string;
}

export const DOC_INFOS_INITIAL: DocInfos = {
    docHash: null,
    fileType: "",
    description: "",
};

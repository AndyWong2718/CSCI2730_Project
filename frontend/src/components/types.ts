export interface DocFormState {
    docHash: string;
    fileType: string;
    description: string;
    issuer: string;
}

export const INITIAL_FORM: DocFormState = {
    docHash: "",
    fileType: "",
    description: "",
    issuer: "",
};

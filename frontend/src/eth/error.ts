import { BaseError, ContractFunctionRevertedError } from "viem";
import { errorCodes } from '@metamask/rpc-errors';

export const metaMaskErrCodes = {
    provider: errorCodes.provider,
    rpc: errorCodes.rpc,
    manuallyAdded: {
        UnrecognizedChainId: 4902,
    }
} as const;

export function isViemBaseError(obj: unknown): obj is BaseError {
	return (obj instanceof BaseError);
}

export function isUnrecognizedChainError(err: BaseError): boolean {
	return errHasRpcErrorCode(err, metaMaskErrCodes.manuallyAdded.UnrecognizedChainId);
}

export function isUnauthorizedError(err: BaseError): boolean {
	return errHasRpcErrorCode(err, metaMaskErrCodes.provider.unauthorized); // 4100
}

export function mapVerifierError(err: unknown): string {
	if (!(err instanceof BaseError)) {
		return err instanceof Error ? err.message : "Unexpected transaction error without message.";
	}

	const revert = err.walk(
		(e) => (e instanceof ContractFunctionRevertedError)
	) as ContractFunctionRevertedError | null;

	if (revert === null) {
		return err.shortMessage;
	}
	switch (revert.data?.errorName) {
		case "EmptyDocHash":
			return "Document hash cannot be empty.";
		case "AlreadyRecorded":
			return "This wallet has already recorded that document hash.";
		case "FileTypeTooLong":
			return "File type exceeds the maximum allowed byte length.";
		case "DescriptionTooLong":
			return "Description exceeds the maximum allowed byte length.";
		default:
			return (
                revert.data?.errorName ??
                revert.reason ??
                revert.shortMessage ??
                "Unrecognized reverted error."
            );
	}
}

// Helper to match any EIP-1193 error code in viem's nested BaseError chain
function errHasRpcErrorCode(err: BaseError, rpcErrCode: number): boolean {
	const errWithCode = err.walk(
		(e) =>
			typeof e === "object" &&
			e !== null &&
			"code" in e &&
			e["code"] === rpcErrCode,
	);
	return errWithCode !== null;
}

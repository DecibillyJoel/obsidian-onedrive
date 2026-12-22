/**
 * Maps Entra ID (Azure AD) error codes surfaced during the device code grant to
 * messages a user can act on, instead of raw AADSTS codes.
 */

import { t } from '../i18n';

const CONDITIONAL_ACCESS_PATTERNS = [/\bAADSTS53003\b/];
const APP_NOT_AUTHORIZED_PATTERNS = [/\bAADSTS700016\b/, /\bAADSTS65001\b/, /\bAADSTS90094\b/];
const ACCOUNT_TYPE_MISMATCH_PATTERNS = [/\bAADSTS50020\b/, /\bAADSTS90072\b/];

// Match on a whole code only. A bare substring test would let a longer code
// that shares a prefix (AADSTS530032 vs AADSTS53003) be reported as an
// unrelated cause — and because a match aborts polling, that misdiagnosis is
// fatal rather than cosmetic.
function matchesAnyCode(text: string, patterns: RegExp[]): boolean {
	return patterns.some((pattern) => pattern.test(text));
}

/**
 * Returns a user-facing message for a known Entra rejection, or undefined if
 * the error doesn't match a recognized cause (caller should fall back to a
 * generic message).
 */
export function mapEntraAuthError(
	errorCode: string | undefined,
	errorDescription: string | undefined
): string | undefined {
	// Entra usually puts the AADSTS code in the description, but the /devicecode
	// endpoint can also surface it as the error code itself — search both.
	const text = `${errorCode || ''} ${errorDescription || ''}`;

	if (matchesAnyCode(text, CONDITIONAL_ACCESS_PATTERNS)) {
		return t('notices.auth.entra.conditionalAccessBlocked');
	}
	if (matchesAnyCode(text, APP_NOT_AUTHORIZED_PATTERNS)) {
		return t('notices.auth.entra.appNotAuthorized');
	}
	if (matchesAnyCode(text, ACCOUNT_TYPE_MISMATCH_PATTERNS)) {
		return t('notices.auth.entra.accountTypeMismatch');
	}

	return undefined;
}

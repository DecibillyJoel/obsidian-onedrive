import { assert as fcAssert, property, stringMatching, array } from 'fast-check';
import { describe, it } from 'vitest';
import { normalizePath, toOneDrivePath, toVaultPath } from '../../../src/utils/pathUtils';

const segment = stringMatching(/^[a-zA-Z0-9_-]+$/);
const relativePath = array(segment, { minLength: 1, maxLength: 4 }).map((parts) => parts.join('/'));

describe('pathUtils properties', () => {
	it('round-trips a vault path through OneDrive path and back', () => {
		fcAssert(
			property(relativePath, relativePath, (filePath, rootPath) => {
				const root = `/${rootPath}`;
				const vaultPath = `/${filePath}`;
				const oneDrivePath = toOneDrivePath(vaultPath, root);
				return toVaultPath(oneDrivePath, root) === normalizePath(vaultPath);
			}),
		);
	});
});

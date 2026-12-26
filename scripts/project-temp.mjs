// GUI apps and hooks may skip the shell profile that puts TMPDIR on the external SSD.
// Keep Playwright profiles, compiler caches and test fixtures on the checkout's volume.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function projectTemp(root, preferred) {
	const device = fs.statSync(root).dev;
	const current = fs.statSync(preferred, { throwIfNoEntry: false });
	if (current?.isDirectory() && current.dev === device) return preferred;
	const fallback = path.join(root, '.cache', 'tmp');
	// Check .cache itself before creating a child through a possible symlink.
	for (const dir of [path.dirname(fallback), fallback]) {
		fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
		if (fs.statSync(dir).dev !== device)
			throw new Error(`Expected ${dir} on the same volume as ${root}`);
	}
	return fallback;
}

if (process.platform === 'darwin') {
	process.env.TMPDIR = projectTemp(path.resolve(import.meta.dirname, '..'), os.tmpdir());
}

if (import.meta.main) console.log(os.tmpdir());

import excerpts from './passages.json' with { type: 'json' };
export const library = excerpts;
export type Passage = (typeof library)[number];
export function passage(id: string): Passage {
	const p = library.find((row) => row.id === id);
	if (!p) throw new Error('Unrecognised passage ' + id);
	return p;
}
export function sourceLink(p: Passage) {
	return `<a href="../${p.slug}/#${p.step}">${p.id} · ${p.title}</a>`;
}

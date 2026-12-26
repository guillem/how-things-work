/** Approximate the advance in em of user-entered monospace text. CJK and
 * emoji often come from a fallback font, even with a monospace font stack. */
export function monoAdvance(c: string) {
	if (c === '\t') return 4 * 0.602;
	if (/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}]/u.test(c)) return 1.4;
	if (/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff00-\uff60\p{Script=Han}]/u.test(c))
		return 1.05;
	return 0.602;
}

export function monoWidth(text: string, size: number) {
	let em = 0;
	for (const c of text) em += monoAdvance(c);
	return em * size;
}

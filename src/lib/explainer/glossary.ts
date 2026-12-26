/** Enhance the authored HTML in a step, including its expandable notes. */
export function glossary(step: HTMLElement) {
	const terms = step.querySelectorAll<HTMLElement>('dfn[data-def]');
	if (!terms.length) return;

	// One fixed tooltip in the top layer avoids clipping by the pinned stage,
	// narrow narrative column and full-screen scroll container.
	const tip = document.createElement('div');
	tip.setAttribute('role', 'tooltip');
	tip.popover = 'manual';
	tip.hidden = true;
	step.append(tip);
	let current: HTMLElement | undefined;

	function hide() {
		current = undefined;
		tip.hidePopover?.();
		tip.hidden = true;
	}

	function position() {
		if (!current) return;
		const term = current.getBoundingClientRect();
		if (!term.width) return hide();
		// Tab can move focus before the browser finishes scrolling the term
		// into view. Keep tracking it through that scroll.
		const outside = term.bottom < 0 || term.top > innerHeight;
		tip.style.visibility = outside ? 'hidden' : 'visible';
		if (outside) return;
		const gap = 8;
		const left = term.left + (term.width - tip.offsetWidth) / 2;
		// Meet the edge of the term so a pointer can cross onto the definition
		// without passing through a strip that dismisses it.
		const above = Math.ceil(term.top - tip.offsetHeight);
		const top = above >= gap ? above : Math.floor(term.bottom);
		tip.style.left = `${Math.max(gap, Math.min(left, document.documentElement.clientWidth - tip.offsetWidth - gap))}px`;
		tip.style.top = `${Math.max(gap, Math.min(top, innerHeight - tip.offsetHeight - gap))}px`;
	}

	const listeners = new AbortController();
	const { signal } = listeners;
	function leave(event: PointerEvent) {
		if (!current || event.pointerType === 'touch' || document.activeElement === current) return;
		if (event.relatedTarget !== tip && event.relatedTarget !== current) hide();
	}
	tip.addEventListener('pointerleave', leave, { signal });
	for (const term of terms) {
		const definition = term.dataset.def ?? '';
		term.tabIndex = 0;
		term.setAttribute('role', 'note');
		term.setAttribute('aria-description', definition);
		const show = () => {
			current = term;
			tip.textContent = definition;
			if (tip.hidden) {
				tip.hidden = false;
				tip.showPopover?.();
			}
			position();
		};
		term.addEventListener(
			'pointerenter',
			(event) => {
				if (event.pointerType !== 'touch') show();
			},
			{ signal }
		);
		term.addEventListener('pointerleave', leave, { signal });
		term.addEventListener('focus', show, { signal });
		term.addEventListener('click', show, { signal });
		term.addEventListener(
			'blur',
			(event) => {
				if (current === term && (event.relatedTarget || !tip.matches(':hover'))) hide();
			},
			{ signal }
		);
	}
	window.addEventListener('scroll', position, { signal, capture: true });
	window.addEventListener('resize', position, { signal });
	window.addEventListener(
		'pointerdown',
		(event) => {
			if (current && event.target !== tip && !current.contains(event.target as Node)) hide();
		},
		{ signal }
	);
	window.addEventListener(
		'keydown',
		(event) => {
			if (current && event.key === 'Escape') hide();
		},
		{ signal }
	);

	return {
		destroy() {
			listeners.abort();
			tip.remove();
		}
	};
}

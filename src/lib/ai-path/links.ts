import { resolve } from '$app/paths';
import { topicBySlug } from '#lib/topics.ts';
import { pathId, query, selection, type Route } from './routes';

export function lessonUrl(slug: string, route?: Route, step?: string) {
	return (
		resolve(...([`/${slug}/`] as Parameters<typeof resolve>)) +
		query(route) +
		(step ? '#' + step : '')
	);
}

export function pathUrl(route?: Route, id = pathId) {
	return resolve('/') + '?path=' + encodeURIComponent(id) + (route ? '&route=' + route.id : '');
}

// A selection takes a different amount of time. Give the exact number of
// scenes instead of scaling a full lesson's time by its length.
export function lengthOf(slugs: string[], route?: Route) {
	let minutes = 0,
		steps = 0;
	for (const slug of slugs) {
		const topic = topicBySlug.get(slug);
		if (!topic) return '';
		steps += selection(slug, route)?.steps.length ?? topic.steps;
		minutes += topic.minutes;
	}
	if (route?.id === 'essentials') return `${steps} steps`;
	const hours = Math.floor(minutes / 60);
	return [hours && `${hours} h`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');
}

/** Paths in authoring order; invalid definitions fail the build. */
import source from '../../docs/PATHS.md?raw';
import { catalog } from './catalog';
import { assertPaths, parsePaths, stops } from './paths-parse';
import { pathId, routes, readingList } from './ai-path/routes';

export { stops, place, neighbours, type TopicPath, type PathChapter } from './paths-parse';

export const paths = parsePaths(source);
assertPaths(paths, catalog);
export const byId = new Map(paths.map((path) => [path.id, path]));
// The shorter routes are views of the original path, never new catalogue entries.
for (const route of routes) {
	const list = readingList(byId.get(pathId)!, route);
	if (stops(list).join() !== route.slugs.join()) {
		throw new Error(`Check the stops and reading order for ${route.label}`);
	}
	assertPaths([list], catalog);
}
export const pathsFor = (slug: string) => paths.filter((path) => stops(path).includes(slug));

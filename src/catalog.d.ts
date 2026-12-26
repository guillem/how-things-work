declare module '*.md?catalog' {
	const data: ReturnType<typeof import('./lib/catalog-parse').siteCatalog>;
	export default data;
}

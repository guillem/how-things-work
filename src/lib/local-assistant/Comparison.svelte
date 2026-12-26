<script lang="ts">
	import Paper from './Paper.svelte';
	import { items, checks, stopReason, type Reply } from './routing.ts';
	import { blue, violet, green, red } from '#lib/local-model/colors.ts';
	let {
		index,
		before,
		after,
		show = true,
		first = 'Before',
		second = 'After'
	}: {
		index: number;
		before: Reply;
		after: Reply;
		show?: boolean;
		first?: string;
		second?: string;
	} = $props();
	const item = $derived(items[index]);
	const correct = $derived(checks(after, item.label).route);
</script>

<g>
	<Paper
		y={14}
		height={144}
		title={index ? 'Test ' + index : 'Demo'}
		note={before.input + ' tokens · Want ' + item.label}
		text={item.question}
		color={blue}
	/>
	<Paper
		y={174}
		height={221}
		title={first}
		note={stopReason(before)}
		text={before.text}
		compact={before.text.length > 75 ? before.text.slice(0, 61) + '…' : ''}
		color={violet}
	/>
	<Paper
		y={411}
		height={170}
		title={second}
		note={show ? (correct ? 'Right lesson' : 'Wrong lesson') : 'Hidden'}
		text={show ? after.text : 'Which label do you expect?'}
		color={!show ? blue : correct ? green : red}
	/>
</g>

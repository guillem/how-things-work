import { expect, test } from '@playwright/test';
import { match, inventory, request, seconds } from '../src/routes/model-downloads/hub';

test('the published folder and the six files for Transformers have different transfer sizes', () => {
	expect(inventory(false).bytes).toBe(1969841187);
	expect(inventory(true).files).toBe(26);
	expect(match('hf', 'bundle').bytes).toBe(271170520);
	expect(match('llama', 'gguf').bytes).toBe(91893088);
	expect(match('hf', 'weights').result).toBe('Missing files');
});
test('a 100 megabit link needs just over seven seconds for Q4_0', () => {
	expect(seconds(match('llama', 'gguf').bytes, 100)).toBeCloseTo(7.351447, 5);
	expect(seconds(request('Q4_0', false).transfer, 100)).toBe(0);
});
test('the offline cache only serves the version saved and never double counts its snapshot link', () => {
	for (const offline of [true, false]) {
		const same = request('Q4_0', offline);
		expect(same.status).toBe('Cache hit');
		expect(same.stored).toBe(91893088);
	}
	expect(request('Q8_0', true).missing).toBe(true);
	expect(request('Q8_0', true).stored).toBe(91893088);
	expect(request('Q8_0', false).stored).toBe(236704448);
});

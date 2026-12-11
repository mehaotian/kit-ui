import type { ComputedRef, InjectionKey } from 'vue'
import { createItemRegistry } from '../k-grid/model.ts'
export type TimelineRecord = { id: string; label: string; order?: number }
export function createTimelineRegistry() {
	const registry = createItemRegistry<TimelineRecord>()
	return {
		...registry,
		showLabel: () => registry.items.value.some((item) => item.label !== ''),
		last: (id: string) => registry.items.value.at(-1)?.id === id,
	}
}
export const timelineKey: InjectionKey<{
	registry: ReturnType<typeof createTimelineRegistry>
	config: ComputedRef<{ alternate: boolean; maxLabelWidth: number }>
}> = Symbol('kit-ui:timeline')

import { combineRgb } from '@companion-module/base'
import { STYLES } from './feedbacks.js'

export function getPresets() {
	const preset = (text, actionId, feedbackId) => ({
		type: 'simple',
		name: text,
		style: { text, size: 14, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
		steps: [{ down: [{ actionId, options: {} }], up: [] }],
		feedbacks: [{ feedbackId, options: {}, style: STYLES[feedbackId] }],
	})
	const presets = {
		forward: preset('Forward', 'fwd', 'fwd'),
		reverse: preset('Reverse', 'rev', 'rev'),
		blankOn: preset('Blank On', 'boOn', 'blank'),
		blankOff: preset('Blank Off', 'boOff', 'blank'),
	}
	return { presets, structure: [{ id: 'cue', name: 'Cue control', definitions: Object.keys(presets) }] }
}

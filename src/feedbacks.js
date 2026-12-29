import { combineRgb } from '@companion-module/base'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

export const STYLES = {
	fwd: { color: WHITE, bgcolor: combineRgb(0, 255, 0) },
	rev: { color: WHITE, bgcolor: combineRgb(255, 0, 0) },
	blank: { color: BLACK, bgcolor: combineRgb(255, 255, 0) },
}

export function getFeedbacks(instance) {
	const feedback = (light, name, description) => ({
		type: 'boolean',
		name,
		description,
		defaultStyle: STYLES[light],
		options: [],
		callback: () => instance.device?.lights[light] === true,
	})
	return {
		fwd: feedback('fwd', 'Forward light is on', 'Active while the green forward light is on'),
		rev: feedback('rev', 'Reverse light is on', 'Active while the red reverse light is on'),
		blank: feedback('blank', 'Blank light is on', 'Active while the yellow blank light is on'),
	}
}

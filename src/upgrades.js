import { DEFAULT_PORT } from './config.js'
import { STYLES } from './feedbacks.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text, and the feedbacks had their colours as options
	(_context, { config, feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const feedback of feedbacks) {
			const id = feedback.feedbackId
			if (!STYLES[id]) continue
			feedback.style = {
				...STYLES[id],
				...feedback.style,
				color: feedback.options[`${id}_on_fg`]?.value ?? STYLES[id].color,
				bgcolor: feedback.options[`${id}_on_bg`]?.value ?? STYLES[id].bgcolor,
			}
			feedback.options = {}
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]

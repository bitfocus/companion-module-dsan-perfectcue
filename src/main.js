import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { PerfectCue } from './perfectcue.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES } from './variables.js'

export { UpgradeScripts }

export default class PerfectCueInstance extends InstanceBase {
	/** @type {PerfectCue | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(VARIABLES)
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new PerfectCue(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onLight: (light) => {
					this.setVariableValues({ [`var_${light}`]: this.device.lights[light] ? 'on' : 'off' })
					this.checkFeedbacks(light)
				},
			},
		)
		this.checkFeedbacks('fwd', 'rev', 'blank')
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}

import { InstanceStatus, TCPHelper } from '@companion-module/base'

const COMMANDS = {
	fwd: '>FORWARD 35',
	rev: '>REVERSE 3C',
	boOn: '>BLANKON 25',
	boOff: '>BLANKOF 1D',
}

const LIGHTS = { FRWLED: 'fwd', RVSLED: 'rev', BLKLED: 'blank' }

// The adapter closes idle connections, so a command can arrive just before the connection is back
const RECONNECT_INTERVAL = 1000
const MAX_WAIT = 3000

export class PerfectCue {
	/** @type {{ fwd?: boolean, rev?: boolean, blank?: boolean }} */
	lights = {}

	#tcp
	#events
	#received = ''
	#waiting = []

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onLight: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the adapter')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port, { reconnect_interval: RECONNECT_INTERVAL })
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('connect', () => this.#connected())
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	send(command) {
		if (!this.#tcp) return
		if (this.#tcp.isConnected) this.#write(COMMANDS[command])
		else this.#waiting.push({ text: COMMANDS[command], time: Date.now() })
	}

	#connected() {
		this.#received = ''
		const waiting = this.#waiting
		this.#waiting = []
		for (const { text, time } of waiting) {
			if (Date.now() - time <= MAX_WAIT) this.#write(text)
			else this.#events.onLog('warn', `Not connected in time, so this was not sent: ${text}`)
		}
	}

	#write(text) {
		this.#tcp.sendAsync(`${text}\r`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#received + text).split(/[\r\n]+/)
		this.#received = lines.pop()
		for (const line of lines) {
			const match = /^>?(FRWLED|RVSLED|BLKLED)(ON|OF)\b/.exec(line)
			if (!match) continue
			const light = LIGHTS[match[1]]
			this.lights[light] = match[2] === 'ON'
			this.#events.onLight(light)
		}
	}
}

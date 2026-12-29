export function getActions(instance) {
	const action = (command, name) => ({ name, options: [], callback: () => instance.device?.send(command) })
	return {
		fwd: action('fwd', 'Forward'),
		rev: action('rev', 'Reverse'),
		boOn: action('boOn', 'Black Out on'),
		boOff: action('boOff', 'Black Out off'),
	}
}

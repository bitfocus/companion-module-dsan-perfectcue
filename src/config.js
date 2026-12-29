export const DEFAULT_PORT = 4999

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the Global Caché adapter',
			width: 8,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
	]
}

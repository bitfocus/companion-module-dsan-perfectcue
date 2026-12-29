import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { PerfectCue } from '../src/perfectcue.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('reads the lights, and sends a command pressed while the connection was closed', async (t) => {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const lights = Promise.withResolvers()
	const closed = Promise.withResolvers()
	const seen = []
	const device = new PerfectCue(
		{ host: '127.0.0.1', port: server.address().port },
		{
			onStatus: (status) => status === 'disconnected' && closed.resolve(),
			onLog: () => {},
			onLight: (light) => seen.push([light, device.lights[light]]) === 3 && lights.resolve(),
		},
	)
	t.after(() => {
		device.destroy()
		server.close()
	})

	const [first] = await once(server, 'connection')
	first.write('>FRWLEDON 12\r\n>RVSL')
	first.write('EDOF 34\r>BLKLEDON 56\r\n')
	await lights.promise
	assert.deepEqual(seen, [
		['fwd', true],
		['rev', false],
		['blank', true],
	])

	first.end()
	await closed.promise
	device.send('fwd')
	const [second] = await once(server, 'connection')
	const [data] = await once(second, 'data')
	assert.equal(data.toString(), '>FORWARD 35\r')
})

test('saved settings and colours are converted', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const feedback = {
		id: 'a',
		controlId: 'c',
		feedbackId: 'rev',
		options: { rev_on_fg: value(1), rev_on_bg: value(2), rev_off_fg: value(3), rev_off_bg: value(4) },
	}
	const result = UpgradeScripts[0](
		{ currentConfig: {} },
		{ config: { host: '10.0.0.1', port: '5000' }, actions: [], feedbacks: [feedback] },
	)
	assert.equal(result.updatedConfig.port, 5000)
	assert.deepEqual(result.updatedFeedbacks[0].style, { color: 1, bgcolor: 2 })
	assert.deepEqual(result.updatedFeedbacks[0].options, {})
})

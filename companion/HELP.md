# DSAN PerfectCue

Controls a DSAN PerfectCue, and shows which of its cue lights are on.

## What you need

- A DSAN TP-2000X
- A Global Caché TP2SL, which connects the TP-2000X to the network

Enter the address of the Global Caché adapter. The port is 4999 by default.

## Actions

- Forward
- Reverse
- Black Out on
- Black Out off

There is a ready-made button for each one.

## Feedbacks

- Forward light is on
- Reverse light is on
- Blank light is on

## Variables

`var_fwd`, `var_rev` and `var_blank` are `on` or `off`. They are empty until the PerfectCue has sent the state of that light.

## When the adapter closes the connection

The adapter can close the connection when it is idle.
The module then connects again after a second.
A button pressed in the meantime is sent as soon as the connection is back, but not if that takes more than 3 seconds.

# Open HomeView

A touch wall dashboard for Home Assistant: a server that holds the Home Assistant connection, and a screen that only talks to that server.

## Installing

**Home Assistant app**:
Open HomeView packaged for Home Assistant OS and installed from Home Assistant's app store. Always written in full, never as a bare "app".
_Avoid_: add-on (except once, as "formerly add-on"), addon, integration

**Server**:
The one running Open HomeView process, either a Home Assistant app or a Docker container, that serves the screen and is the only thing that talks to Home Assistant.
_Avoid_: backend, kiosk server

**Wall screen**:
Any tablet, browser or Raspberry Pi display that shows the dashboard by opening the server's URL.
_Avoid_: kiosk (as a device), client

## On the screen

**Control**:
One configured thing the user operates, such as the lights, a camera or the TV, listed under `controls:` in `kiosk.yaml`.
_Avoid_: app, card, tile

**Control type**:
The kind a control is (`lights`, `camera`, `vacuum`), and what defines its widget, quick view and screen.
_Avoid_: app type, plugin

**Widget**:
A control's cell on the dashboard grid or on a face.
_Avoid_: card, tile

**Quick view**:
What a long-press shows over a widget, such as a brightness slider.
_Avoid_: popup

**Screen**:
A control's full-screen view, opened by tapping its widget or by an event.
_Avoid_: panel, sheet, page

**Dashboard**:
The grid of widgets the wall screen shows when it's awake.
_Avoid_: home screen, layout

**Face**:
What the wall screen shows in standby: a clock, plus the widgets the user puts in its slots.
_Avoid_: screensaver, standby screen

**Theme**:
The visual style of the whole wall screen, with a `lite` mode for weak GPUs.
_Avoid_: skin

**Event**:
A Home Assistant entity change that opens a control's screen, such as a doorbell ring.
_Avoid_: trigger, automation

## Configuring

**Kiosk config**:
`kiosk.yaml`, the user-written file that lists every control and entity the screen may use, and that the server enforces as an allowlist.
_Avoid_: settings, options (those are the Home Assistant app's own options)

**Layout**:
`layout.yaml`, where the server saves the dashboard arrangement after edits on the wall screen. It's the only file the server writes.
_Avoid_: dashboard config

**Pack**:
A folder of extra control types, faces or themes that the server loads at runtime without a rebuild, listed under `packs:` in `kiosk.yaml`.
_Avoid_: add-on, addon, plugin, runtime pack (in prose, "pack" is enough)

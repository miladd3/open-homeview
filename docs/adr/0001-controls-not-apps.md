# Controls, not apps

Home Assistant renamed add-ons to "apps" in 2026.2, and Open HomeView ships as a Home Assistant app. Keeping our own `apps:` would have meant "install the Open HomeView app, then configure its apps". So before the first release we renamed our apps to **controls** everywhere: `kiosk.yaml`, `layout.yaml`, the schema, `src/controls`, the kit (`defineControlType`) and the docs. The runtime pack key `addons:` became `packs:` for the same reason. No aliases were kept, because nothing had been released yet.

## Considered options

- **Keep `apps:` and always write "Home Assistant app" in full for HA's.** Cheaper, but users read HA's menus, not our glossary.
- **"Panels", "tiles", "cards".** "Cards" clashes with Lovelace cards. "Tiles" names only the widget. "Panel" was already used loosely for the full-screen view, which is now called the **screen**.

## Consequences

The kit's exports changed, so `KIT_VERSION` went to 2.0.0, and packs built against 1.x don't load.

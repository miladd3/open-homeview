# Open HomeView

A touch wall dashboard for Home Assistant, for any tablet or wall screen. This Home Assistant app is **experimental**: please report problems on [GitHub](https://github.com/miladd3/open-homeview/issues).

## Install

1. Install the app and click **Start**. No options are needed: it connects to Home Assistant by itself.
2. Click **Open Web UI**. The dashboard shows the example config until you edit `kiosk.yaml`.
3. Open `http://<home-assistant-ip>:8080` on your wall screen, in any full-screen browser.

You can change the port under the app's **Network** settings.

## Edit kiosk.yaml

On first start the app creates `kiosk.yaml` from the example. Edit it with the **Studio Code Server** or **File editor** app. You'll find it at:

```
/addon_configs/<id>_open_homeview/kiosk.yaml
```

Save it and the screen reloads by itself, no restart needed. On-screen layout edits are saved to `layout.yaml` in the same folder. See the [configuration reference](https://github.com/miladd3/open-homeview/blob/main/docs/configuration.md).

## Options

| Option            | What it does                                                                                                                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ha_url`          | Optional. Your Home Assistant address, for example `http://homeassistant:8123`. Set it together with `ha_token`.                                                                                                                         |
| `ha_token`        | Optional. A long-lived token to use instead of the app's own connection. Set it together with `ha_url`.                                                                                                                                  |
| `schema_entities` | Suggest your entity IDs while you edit `kiosk.yaml` ([autocomplete](https://github.com/miladd3/open-homeview/blob/main/docs/configuration.md#autocomplete-in-your-editor)). Anyone on your network can then read the list of entity IDs. |

### A second layer of protection (optional)

By default the app uses the Supervisor's token, which has admin rights. To limit what the app can do even if something goes wrong:

1. Create a **non-admin** user under **Settings → People → Users**.
2. Sign in as that user, and under **Profile → Security** create a long-lived access token.
3. Set `ha_url` to `http://homeassistant:8123` and `ha_token` to that token, then restart the app.

## Security

- The page has **no login**. Keep it on your home network and never expose port 8080 to the internet.
- The token never reaches the browser. The server only lets the screen see and control the entities listed in `kiosk.yaml`, so that list is the main guard.
- Set `editPin` in `kiosk.yaml` if people you don't trust can reach the screen.

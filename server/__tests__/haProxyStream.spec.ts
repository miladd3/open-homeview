// @vitest-environment node
import { createServer, get, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createHaProxy, fetchHa } from '../haProxy.ts'

const CAMERA = 'camera.front_door'
const servers: Server[] = []

function listen(server: Server) {
  servers.push(server)
  return new Promise<number>((resolve) =>
    server.listen(0, () => resolve((server.address() as AddressInfo).port)),
  )
}

afterEach(() => {
  for (const server of servers.splice(0)) {
    server.closeAllConnections()
    server.close()
  }
})

describe('camera stream', () => {
  it('survives the kiosk disconnecting mid-stream', async () => {
    // Fake HA: an MJPEG stream that never ends.
    const haPort = await listen(
      createServer((_, res) => {
        res.writeHead(200, { 'content-type': 'multipart/x-mixed-replace' })
        const timer = setInterval(() => res.write('--frame\r\n'), 10)
        res.on('close', () => clearInterval(timer))
      }),
    )
    const proxy = createHaProxy({
      haUrl: `http://127.0.0.1:${haPort}`,
      token: 'token',
      configPath: new URL('../../kiosk.example.yaml', import.meta.url).pathname,
    })
    const proxyPort = await listen(createServer((req, res) => void proxy.handleRequest(req, res)))

    const crashed = vi.fn<(error: Error) => void>()
    process.on('uncaughtException', crashed)
    await new Promise<void>((resolve) => {
      const req = get(`http://127.0.0.1:${proxyPort}/api/camera_proxy_stream/${CAMERA}`, (res) => {
        res.once('data', () => {
          req.destroy()
          resolve()
        })
      })
    })
    await new Promise((resolve) => setTimeout(resolve, 100))
    process.off('uncaughtException', crashed)

    expect(crashed).not.toHaveBeenCalled()
  })
})

describe('redirects', () => {
  it("follows Home Assistant's :8123 → :80 redirect and keeps the token", async () => {
    const seen: (string | undefined)[] = []
    const corePort = await listen(
      createServer((req, res) => {
        seen.push(req.headers.authorization)
        res.writeHead(200, { 'content-type': 'image/jpeg' }).end('jpeg')
      }),
    )
    const redirectPort = await listen(
      createServer((req, res) => {
        res.writeHead(307, { location: `http://127.0.0.1:${corePort}${req.url}` }).end()
      }),
    )
    const proxy = createHaProxy({
      haUrl: `http://127.0.0.1:${redirectPort}`,
      token: 'token',
      configPath: new URL('../../kiosk.example.yaml', import.meta.url).pathname,
    })
    const proxyPort = await listen(createServer((req, res) => void proxy.handleRequest(req, res)))

    const response = await fetch(`http://127.0.0.1:${proxyPort}/api/camera_proxy/${CAMERA}`)
    expect(response.status).toBe(200)
    expect(await response.text()).toBe('jpeg')
    expect(seen).toEqual(['Bearer token'])
  })

  it('never sends the token to another host', async () => {
    const response = await fetchHaFrom('http://elsewhere.example/api/states')
    expect(response.status).toBe(307)
  })
})

async function fetchHaFrom(location: string) {
  const port = await listen(createServer((_, res) => res.writeHead(307, { location }).end()))
  return fetchHa(`http://127.0.0.1:${port}/api/states`, 'token')
}

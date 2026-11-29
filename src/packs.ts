// Packs: control types, faces and themes built with `npm run build:pack`,
// copied to /config/packs/<name>/ and listed in kiosk.yaml's `packs:`. They are
// added to the same lists as the built-in folders.
//
// This runs before src/config/home.ts loads (main.ts imports the rest of the
// kiosk after it), because kiosk.yaml's schema is built from those lists. A pack
// imports `vue`, `zod` and `@open-homeview/kit(/define)`, which the import map in
// index.html points at the kiosk's own copies (see vite.config.ts).
//
// A pack that can't load is skipped with a warning; the kiosk keeps running.

import { controlTypes } from '@/controls'
import { faceTypes } from '@/faces'
import { KIT_VERSION } from '@/kit/version'
import { themeTypes } from '@/themes'

/** A pack's pack.json (see `npm run build:pack`), or why the server couldn't read it. */
export type PackManifest =
  | {
      name: string
      kind: 'control' | 'face' | 'theme'
      version: string
      kit: number
      files: string[]
    }
  | { name: string; error: string }

const lists = { control: controlTypes, face: faceTypes, theme: themeTypes } as const
const KIT_MAJOR = Number(KIT_VERSION.split('.')[0])

/**
 * Checks a pack and adds what its index.js exports to its list. `load` imports
 * the index.js. Throws the reason it was skipped.
 */
export async function registerPack(
  manifest: PackManifest,
  load: () => Promise<{ default?: unknown }>,
): Promise<void> {
  if ('error' in manifest) throw new Error(manifest.error)
  const { name, kind, kit } = manifest
  if (kit !== KIT_MAJOR)
    throw new Error(`it was built for kit ${kit}, this kiosk has kit ${KIT_MAJOR}. Rebuild it.`)
  const list: { type?: string; id?: string }[] = lists[kind]
  if (!list) throw new Error(`"${String(kind)}" is not a kind of pack`)
  const definition = (await load()).default as { type?: string; id?: string } | undefined
  const id = definition?.type ?? definition?.id
  if (id !== name) throw new Error(`its ${kind} is called "${String(id)}", not "${name}"`)
  if (list.some((item) => (item.type ?? item.id) === id))
    throw new Error(`a built-in ${kind} is already called "${id}"; using the built-in`)
  list.push(definition!)
}

/** Loads every pack kiosk.yaml lists. Returns the warnings for the ones it skipped. */
export async function loadPacks(): Promise<string[]> {
  const base = import.meta.env.BASE_URL
  const response = await fetch(`${base}kiosk/packs`, { cache: 'no-store' }).catch(() => undefined)
  if (!response?.ok) return []
  const manifests = (await response.json()) as PackManifest[]
  const warnings: string[] = []
  await Promise.all(
    manifests.map(async (manifest) => {
      const folder = `${base}packs/${manifest.name}/`
      try {
        await registerPack(manifest, () => import(/* @vite-ignore */ `${folder}index.js`))
        if (!('error' in manifest) && manifest.files.includes('style.css')) {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = `${folder}style.css`
          document.head.append(link)
        }
      } catch (error) {
        const warning = `pack ${manifest.name} is skipped: ${(error as Error).message}`
        console.warn(`[packs] ${warning}`)
        warnings.push(warning)
      }
    }),
  )
  return warnings
}

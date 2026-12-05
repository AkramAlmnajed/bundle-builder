import { rmSync, writeFileSync } from 'node:fs'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createApp } from './app'

const catalogPath = path.join(__dirname, '../../data/catalog.json')

async function getCatalog(file: string) {
  const server: Server = await new Promise((resolve) => {
    const s = createApp(file).listen(0, () => resolve(s))
  })
  const { port } = server.address() as AddressInfo
  try {
    const res = await fetch(`http://localhost:${port}/api/catalog`)
    return { status: res.status, body: await res.json() }
  } finally {
    server.close()
  }
}

describe('GET /api/catalog', () => {
  it('returns the catalog', async () => {
    const { status, body } = await getCatalog(catalogPath)

    expect(status).toBe(200)
    expect(Array.isArray(body.steps)).toBe(true)
    expect(Array.isArray(body.groups)).toBe(true)
    expect(body.products.length).toBeGreaterThan(0)
    for (const product of body.products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          step: expect.any(String),
          group: expect.any(String),
          title: expect.any(String),
          price: expect.any(Number),
        }),
      )
    }
    expect(body.shipping).toEqual(expect.objectContaining({ price: expect.any(Number) }))
    expect(typeof body.financing).toBe('string')
  })

  describe('when the file is broken', () => {
    const badJson = path.join(tmpdir(), 'bundle-builder-bad-catalog.json')

    beforeAll(() => {
      writeFileSync(badJson, '{ not json')
      jest.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterAll(() => {
      rmSync(badJson, { force: true })
      jest.restoreAllMocks()
    })

    it.each([
      ['missing', path.join(tmpdir(), 'bundle-builder-no-such-file.json')],
      ['not valid json', badJson],
    ])('returns 500 when %s', async (_case, file) => {
      const { status, body } = await getCatalog(file)

      expect(status).toBe(500)
      expect(body).toEqual({ error: 'Could not load the catalog' })
    })
  })
})

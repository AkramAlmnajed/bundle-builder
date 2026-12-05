import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'

const port = 4000
const app = createApp(fileURLToPath(new URL('../../data/catalog.json', import.meta.url)))

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})

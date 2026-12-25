/* global process, console */
// Hai trang nhúng website cho preview.spec.ts: 4999 là WIS được phép, 4998 là địa chỉ lạ.
import { createServer } from 'node:http'

const html = `<!doctype html><iframe src="http://localhost:4191/" style="width:1280px;height:700px;border:0"></iframe>
<script>window.got=[];addEventListener('message',e=>got.push(e.data))</script>`
for (const port of [4999, 4998]) createServer((_, res) => res.setHeader('content-type', 'text/html').end(html)).listen(port, 'localhost')
process.on('SIGTERM', () => process.exit())
console.log('ready')

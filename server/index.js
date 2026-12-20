import { createServer } from 'node:http';
import { createRenderApi } from './renderApi.js';
import { createUnavailableProvider } from './renderProvider.js';

const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || '127.0.0.1';
const provider = createUnavailableProvider();
const server = createServer(createRenderApi({ provider }));

server.listen(port, host, () => {
  console.log(`Naglok render API listening on http://${host}:${port}`);
  console.log('Render provider: not configured; no video jobs can be submitted yet.');
});

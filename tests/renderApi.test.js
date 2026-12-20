import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createNaglokScenes, buildNaglokProject } from '../src/naglokProject.js';
import { createRenderApi } from '../server/renderApi.js';
import { createUnavailableProvider } from '../server/renderProvider.js';

async function withServer(provider, run, accessToken = 'test-secret') {
  const server = createServer(createRenderApi({ provider, accessToken }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base); } finally { await new Promise((resolve) => server.close(resolve)); }
}
function validProject() { return buildNaglokProject(createNaglokScenes()); }

test('reports provider not configured and creates no render job', async () => {
  await withServer(createUnavailableProvider(), async (base) => {
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer test-secret' }, body: JSON.stringify(validProject()) });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'provider_not_configured');
  });
});

test('rejects an invalid project before calling the provider', async () => {
  let submitted = false;
  const provider = { isConfigured: () => true, async submit() { submitted = true; return { providerJobId: 'x' }; }, async getStatus() { return { status: 'queued' }; } };
  await withServer(provider, async (base) => {
    const project = validProject(); project.scenes.pop();
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer test-secret' }, body: JSON.stringify(project) });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'invalid_project');
    assert.equal(submitted, false);
  });
});

test('submits a valid project and returns the real provider job state', async () => {
  const provider = { isConfigured: () => true, async submit(project) { assert.equal(project.scenes.length, 180); return { providerJobId: 'provider-123' }; }, async getStatus(id) { assert.equal(id, 'provider-123'); return { status: 'processing' }; } };
  await withServer(provider, async (base) => {
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer test-secret' }, body: JSON.stringify(validProject()) });
    assert.equal(response.status, 202);
    const { job } = await response.json();
    assert.equal(job.status, 'queued');
    assert.equal(job.providerJobId, undefined);
    const statusResponse = await fetch(`${base}/api/render-jobs/${job.id}`, { headers: { authorization: 'Bearer test-secret' } });
    assert.equal(statusResponse.status, 200);
    assert.equal((await statusResponse.json()).job.status, 'processing');
  });
});

test('returns a safe error when provider submission fails', async () => {
  const provider = { isConfigured: () => true, async submit() { throw new Error('private credential detail'); }, async getStatus() { return { status: 'failed' }; } };
  await withServer(provider, async (base) => {
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer test-secret' }, body: JSON.stringify(validProject()) });
    assert.equal(response.status, 502);
    const body = await response.json();
    assert.equal(body.error, 'provider_submission_failed');
    assert.equal(JSON.stringify(body).includes('private credential detail'), false);
  });
});

test('returns 404 for an unknown render job', async () => {
  const provider = { isConfigured: () => true, async submit() { return { providerJobId: 'x' }; }, async getStatus() { return { status: 'queued' }; } };
  await withServer(provider, async (base) => {
    const response = await fetch(`${base}/api/render-jobs/unknown`, { headers: { authorization: 'Bearer test-secret' } });
    assert.equal(response.status, 404);
  });
});

test('rejects render requests without the configured access token', async () => {
  const provider = { isConfigured: () => true, async submit() { return { providerJobId: 'x' }; }, async getStatus() { return { status: 'queued' }; } };
  await withServer(provider, async (base) => {
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(validProject()) });
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error, 'unauthorized');
  });
});

test('refuses to enable a provider when the server access token is missing', async () => {
  const provider = { isConfigured: () => true, async submit() { return { providerJobId: 'x' }; }, async getStatus() { return { status: 'queued' }; } };
  await withServer(provider, async (base) => {
    const response = await fetch(`${base}/api/render-jobs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(validProject()) });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'access_control_not_configured');
  }, '');
});

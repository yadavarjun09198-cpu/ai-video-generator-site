import { timingSafeEqual } from 'node:crypto';
import { createRenderJob, validateNaglokRenderRequest } from '../src/renderJob.js';

const MAX_BODY_BYTES = 5 * 1024 * 1024;

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.statusCode = 413;
      throw error;
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.statusCode = 400;
    throw error;
  }
}

export function createRenderApi({ provider, jobs = new Map(), accessToken = process.env.NAGLOK_RENDER_ACCESS_TOKEN }) {
  if (!provider || typeof provider.isConfigured !== 'function' || typeof provider.submit !== 'function' || typeof provider.getStatus !== 'function') {
    throw new TypeError('A render provider adapter is required.');
  }

  return async function renderApi(request, response) {
    const url = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/api/render-provider/status') {
      return sendJson(response, 200, {
        configured: Boolean(provider.isConfigured()),
        accessControlConfigured: Boolean(accessToken),
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/render-jobs') {
      let project;
      try {
        project = await readJson(request);
      } catch (error) {
        return sendJson(response, error.statusCode || 400, { error: 'invalid_request', message: error.message });
      }
      const validation = validateNaglokRenderRequest(project);
      if (!validation.valid) {
        return sendJson(response, 400, { error: 'invalid_project', errors: validation.errors });
      }
      if (!provider.isConfigured()) {
        return sendJson(response, 503, {
          error: 'provider_not_configured',
          message: 'No video-rendering provider is configured on the server. No render job was created.',
        });
      }
      if (!accessToken) {
        return sendJson(response, 503, {
          error: 'access_control_not_configured',
          message: 'A server-side Naglok render access token must be configured before rendering can be enabled.',
        });
      }
      if (!hasValidAccessToken(request, accessToken)) {
        return sendJson(response, 401, { error: 'unauthorized', message: 'Enter the valid Naglok render access token.' });
      }
      try {
        const submission = await provider.submit(project);
        if (!submission || typeof submission.providerJobId !== 'string' || !submission.providerJobId) {
          throw new Error('Provider returned an invalid job reference.');
        }
        const job = { ...createRenderJob(project), providerJobId: submission.providerJobId };
        jobs.set(job.id, job);
        return sendJson(response, 202, { job: publicJob(job) });
      } catch {
        return sendJson(response, 502, {
          error: 'provider_submission_failed',
          message: 'The video provider could not accept this render request. No completed video was created.',
        });
      }
    }

    const match = url.pathname.match(/^\/api\/render-jobs\/([^/]+)$/);
    if (request.method === 'GET' && match) {
      if (!accessToken) return sendJson(response, 503, { error: 'access_control_not_configured' });
      if (!hasValidAccessToken(request, accessToken)) return sendJson(response, 401, { error: 'unauthorized' });
      const job = jobs.get(decodeURIComponent(match[1]));
      if (!job) return sendJson(response, 404, { error: 'job_not_found' });
      try {
        const latest = await provider.getStatus(job.providerJobId);
        if (latest && ['queued', 'processing', 'completed', 'failed'].includes(latest.status)) {
          job.status = latest.status;
          job.updatedAt = new Date().toISOString();
          if (latest.status === 'completed' && Array.isArray(latest.assets)) {
            job.assets = latest.assets.filter((asset) => typeof asset === 'string' && /^https?:\/\//i.test(asset));
          }
          if (latest.status === 'failed') job.error = 'The rendering provider reported a failure.';
        }
        return sendJson(response, 200, { job: publicJob(job) });
      } catch {
        return sendJson(response, 502, { error: 'provider_status_failed', message: 'Could not retrieve the render status.' });
      }
    }

    return sendJson(response, 404, { error: 'not_found' });
  };
}

function publicJob(job) {
  const { providerJobId, ...safeJob } = job;
  return safeJob;
}

function hasValidAccessToken(request, expectedToken) {
  const authorization = request.headers.authorization || '';
  const suppliedToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const expected = Buffer.from(expectedToken, 'utf8');
  const supplied = Buffer.from(suppliedToken, 'utf8');
  return expected.length > 0 && supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

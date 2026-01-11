#!/usr/bin/env node

// checks whether the backend is reachable before starting the frontend dev server
// usage: node scripts/check-backend.js

const DEFAULT_API = process.env.VITE_API_BASE_URL || 'http://localhost:4000';
const HEALTH_PATH = process.env.BACKEND_HEALTH_PATH || '/health';
const SKIP = process.env.SKIP_BACKEND_CHECK || process.env.SKIP_BACKEND || false;

if (SKIP && SKIP !== 'false') {
  console.log('Skipping backend check because SKIP_BACKEND_CHECK is set.');
  process.exit(0);
}

const url = new URL(DEFAULT_API);

const timeoutMs = 2000;

async function check() {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Try a fetch to the health endpoint for a reliable check
    const healthUrl = new URL(HEALTH_PATH, url).toString();
    const res = await fetch(healthUrl, { method: 'GET', signal: controller.signal });
    clearTimeout(id);
    console.log(`Backend reachable at ${url.origin} (status ${res.status})`);
    process.exit(0);
  } catch (err) {
    clearTimeout(id);
    console.error(`Cannot reach backend at ${url.origin} within ${timeoutMs}ms.`);
    console.error('Error:', err.message || err);
    console.error('\nMake sure the backend is running and that `VITE_API_BASE_URL` (or default http://localhost:4000) is correct.');
    process.exit(1);
  }
}

check();

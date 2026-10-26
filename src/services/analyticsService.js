import { ENV, analyticsConfigured } from '../config/env';
import { randomHex } from '../utils/security';
import { secureStore } from './sessionStore';

/**
 * Google Analytics 4 vía Measurement Protocol (HTTPS).
 * Privacidad: solo eventos anónimos (nunca nombre, correo ni datos de salud).
 */
const NAME_RE = /^[a-z][a-z0-9_]{0,39}$/;
let enabled = true;
let clientId = null;

export const setAnalyticsEnabled = (v) => {
  enabled = !!v;
};

async function getClientId() {
  if (clientId) return clientId;
  try {
    clientId = await secureStore.get('nt_cid');
  } catch (e) {}
  if (!clientId) {
    clientId = `${await randomHex(8)}.${Math.floor(Date.now() / 1000)}`;
    secureStore.set('nt_cid', clientId).catch(() => {});
  }
  return clientId;
}

function cleanParams(params) {
  const out = {};
  Object.entries(params)
    .slice(0, 10)
    .forEach(([k, v]) => {
      if (!NAME_RE.test(k)) return;
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
      else if (typeof v === 'boolean') out[k] = v ? 1 : 0;
      else if (typeof v === 'string') out[k] = v.slice(0, 100);
    });
  return out;
}

export async function track(name, params = {}) {
  if (!enabled || !analyticsConfigured || !NAME_RE.test(name)) return;
  try {
    const url =
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(ENV.gaMeasurementId)}` +
      `&api_secret=${encodeURIComponent(ENV.gaApiSecret)}`;
    await fetch(url, {
      method: 'POST',
      body: JSON.stringify({
        client_id: await getClientId(),
        events: [{ name, params: { engagement_time_msec: 100, ...cleanParams(params) } }],
      }),
    });
  } catch (e) {
    // La analítica nunca debe romper la app
  }
}

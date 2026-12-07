import { Platform } from 'react-native';
import { mockApiRequest } from './mockApi';

const defaultHost = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
const configuredBase = process.env.EXPO_PUBLIC_API_URL || `${defaultHost}/api/v1`;
export const API_MODE = (process.env.EXPO_PUBLIC_API_MODE || 'mock').toLowerCase() === 'api' ? 'api' : 'mock';
export const API_BASE = configuredBase.replace(/\/$/, '');

function describeError(data, fallback) {
  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
      .join('\n');
  }
  return fallback;
}

export async function apiRequest(path, { method = 'GET', token, body } = {}) {
  if (API_MODE === 'mock') return mockApiRequest(path, { method, token, body });

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(`Serveur TechFix injoignable (${API_BASE}). Vérifiez que Django tourne et que l'adresse API est correcte.`);
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new Error(describeError(data, `Erreur serveur (${response.status})`));
  }
  return data;
}

export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

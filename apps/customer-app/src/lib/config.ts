import Constants from 'expo-constants';

function normalizeBaseUrl(value: string | null | undefined) {
  return value?.trim().replace(/\/+$/, '') || '';
}

function uniqueUrls(urls: string[]) {
  return Array.from(new Set(urls.map(normalizeBaseUrl).filter(Boolean)));
}

function inferApiBaseUrls() {
  const urls: string[] = [];

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const protocol = window.location.protocol || 'http:';
    urls.push(`${protocol}//${window.location.hostname}:3000`);
  }

  urls.push(normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL));

  const hostUri = Constants.expoConfig?.hostUri || '';
  const host = hostUri.split(':')[0];
  if (host) {
    urls.push(`http://${host}:3000`);
  }

  if (typeof window !== 'undefined') {
    urls.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  return uniqueUrls([...urls, 'http://127.0.0.1:3000']);
}

export const API_BASE_URLS = inferApiBaseUrls();
export const API_BASE_URL = API_BASE_URLS[0] || '';

export function requireApiBaseUrl() {
  if (!API_BASE_URL) {
    throw new Error('Thieu dia chi API base URL');
  }
  return API_BASE_URL;
}

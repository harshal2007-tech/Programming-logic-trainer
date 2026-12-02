/**
 * Runtime configuration for the native client.
 *
 * EXPO_PUBLIC_API_URL is baked in at build time. Production builds must set it
 * to the public HTTPS backend; the emulator fallback is development-only.
 * Never put API keys or secrets in EXPO_PUBLIC_* variables — they are public.
 */
const configured = String(process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
const devFallback = __DEV__ ? 'http://10.0.2.2:3000' : '';

export const API_BASE = configured || devFallback;
export const API_SOURCE = configured ? 'environment' : devFallback ? 'emulator-fallback' : 'missing';
export const IS_DEV_FALLBACK = !configured && Boolean(devFallback);

export function missingApiMessage() {
  return [
    'This build has no backend URL configured.',
    'Set EXPO_PUBLIC_API_URL to the public HTTPS address of the Programming Logic Trainer API, then rebuild the app.',
    'Example: EXPO_PUBLIC_API_URL=https://api.example.com npm run build:apk',
  ].join('\n\n');
}

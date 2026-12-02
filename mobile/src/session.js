import * as SecureStore from 'expo-secure-store';

const KEY = 'plt.mobile.session.v1';

export async function loadSession() {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSession(session) {
  await SecureStore.setItemAsync(KEY, JSON.stringify(session), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED,
  });
}

export async function clearSession() {
  try { await SecureStore.deleteItemAsync(KEY); } catch { /* already gone */ }
}

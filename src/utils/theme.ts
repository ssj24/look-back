const STORAGE_KEY = 'color-scheme';

export type StoredColorScheme = 'light' | 'dark' | null;
export type ResolvedColorScheme = 'light' | 'dark';

function getSystemScheme(): ResolvedColorScheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function getStoredColorScheme(): StoredColorScheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedColorScheme(): ResolvedColorScheme {
  const stored = getStoredColorScheme();
  return stored ?? getSystemScheme();
}

export function applyColorSchemeMeta(stored: StoredColorScheme): void {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

/**
 * Two-state header toggle per Modern Web Guidance:
 * - Target is the opposite of the currently rendered scheme.
 * - If target differs from system preference, store it literally.
 * - If target matches system preference, remove the stored override so it reverts to System.
 */
export function toggleColorScheme(): ResolvedColorScheme {
  const current = getResolvedColorScheme();
  const target: ResolvedColorScheme = current === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  try {
    if (target === system) {
      localStorage.removeItem(STORAGE_KEY);
      applyColorSchemeMeta(null);
    } else {
      localStorage.setItem(STORAGE_KEY, target);
      applyColorSchemeMeta(target);
    }
  } catch {
    applyColorSchemeMeta(target);
  }

  return target;
}

export function subscribeColorScheme(
  onChange: (resolved: ResolvedColorScheme) => void
): () => void {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');

  const handleSystemChange = () => {
    // Do NOT clear stored override on system change; only reflect if following system.
    onChange(getResolvedColorScheme());
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const stored = getStoredColorScheme();
      applyColorSchemeMeta(stored);
      onChange(getResolvedColorScheme());
    }
  };

  mq.addEventListener('change', handleSystemChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    mq.removeEventListener('change', handleSystemChange);
    window.removeEventListener('storage', handleStorage);
  };
}

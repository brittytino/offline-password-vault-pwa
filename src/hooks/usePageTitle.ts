import { useEffect } from 'react';

const BASE = 'SecureVault';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : `${BASE}: the offline password vault that keeps its mouth shut`;
  }, [title]);
}

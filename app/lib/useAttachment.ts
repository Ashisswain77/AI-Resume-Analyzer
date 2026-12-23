import { useEffect, useState } from 'react';
import { usePuterStore } from '~/lib/puter';

export function useAttachment(path: string, mimeType: string) {
  const read = usePuterStore(state => state.fs.read);
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    async function load() {
      setUrl(null);
      try {
        const blob = path && await read(path);
        if (!active) return;
        if (blob) objectUrl = URL.createObjectURL(blob.slice(0, blob.size, mimeType));
      } catch {
        // The rest of the review is still usable when an attachment is missing.
      }
      if (active) setUrl(objectUrl);
    }
    load();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [read, path, mimeType]);

  return url;
}

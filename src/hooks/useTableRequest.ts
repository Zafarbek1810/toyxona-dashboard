import { useCallback, useRef, useState } from "react";

export function useTableRequest() {
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(0);

  const run = useCallback(async (request: () => Promise<unknown>) => {
    pending.current += 1;
    setLoading(true);
    setError("");
    try {
      await request();
    } finally {
      pending.current -= 1;
      if (pending.current === 0) {
        setLoading(false);
        setHasLoaded(true);
      }
    }
  }, []);

  const refresh = useCallback((load: () => Promise<void>, update?: () => Promise<unknown>) => {
    return run(async () => {
      if (update) await update();
      await load();
    }).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Ma'lumotlarni yuklab bo'lmadi");
    });
  }, [run]);

  return { loading, updating: hasLoaded, error, run, refresh };
}

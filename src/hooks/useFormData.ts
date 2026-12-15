import { useCallback, useEffect, useState } from "react";

import { api } from "../api";
import type { FormData } from "../api/client";
import { formatApiError } from "../utils/validation";

type UseFormDataResult = {
  data: FormData | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

/** Загружает справочники `/api/workouts/form-data` с состояниями loading/error/reload. */
export function useFormData(): UseFormDataResult {
  const [data, setData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getFormData()
      .then((formData) => {
        if (active) {
          setData(formData);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(formatApiError(err));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return { data, loading, error, reload };
}

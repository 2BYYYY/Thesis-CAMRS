import useSWR from "swr";
import { fetcher, ENDPOINTS, postToggle } from "@/lib/api";

export function useQueueToggle() {
  const { data, error, mutate } = useSWR<{ enabled: boolean }>(
    ENDPOINTS.toggleState,
    fetcher
  );

  async function setEnabled(enabled: boolean) {
    await mutate(
      async () => {
        await postToggle(enabled);
        return { enabled };
      },
      { optimisticData: { enabled }, rollbackOnError: true, revalidate: false }
    );
  }

  return {
    enabled: data?.enabled,          // undefined until the GET returns
    isLoading: data === undefined && !error,
    error,
    setEnabled,
  };
}
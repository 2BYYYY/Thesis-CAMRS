import useSWR from "swr";
import { localFetcher, LOCAL_ENDPOINTS, postActivity } from "@/lib/api";
import type { Activity } from "@/types/camrs";

export function useActivity() {
  const { data, error, mutate, isLoading } = useSWR<{ activity: Activity }>(
    LOCAL_ENDPOINTS.activity,
    localFetcher,
    { revalidateOnFocus: false }
  );

  const  setActivity = async (activity: Activity) => { 
    try {
      await mutate(
        async () => {
          await postActivity(activity);
          return { activity };
        },
        { 
          optimisticData: { activity }, 
          rollbackOnError: true, 
          revalidate: false 
        }
      );
    } catch {
      // rollbackOnError already restored the previous value;
      // swallow here so a rejected setActivity() doesn't crash the caller.
    }
  }

  return {
    activity: data?.activity,
    isLoading,
    error,
    setActivity,
  };
}
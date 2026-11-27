// lib/server/activityState.ts
import "server-only";
import type { Activity } from "@/types/camrs";


let currentActivity: Activity = "No Activity";

export function getActivity(): Activity {
  return currentActivity;
}

export function setActivity(activity: Activity): Activity {
  currentActivity = activity;
  return currentActivity;
}
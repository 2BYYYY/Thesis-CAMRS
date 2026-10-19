import { NextResponse } from "next/server";
import { setActivity, getActivity } from "@/lib/server/activityState";
import { Activity_Options, type Activity } from "@/types/camrs";

export const dynamic = "force-dynamic";

const isActivity = (value: unknown): value is Activity => {
  return typeof value === "string" && (Activity_Options as readonly string[]).includes(value);
}

export const POST = async (request: Request) => {
  const body = await request.json().catch(() => null);
  if (!isActivity(body.activity)) {
    return NextResponse.json({ error: "invalid activity value" }, { status: 400 });
  } 
  return NextResponse.json({ activity: setActivity(body.activity) });
}

export const GET = async () => {
  return NextResponse.json({ activity: getActivity() });
}
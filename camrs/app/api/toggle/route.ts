import { NextResponse } from "next/server";
import { getToggleEnabled, setToggleEnabled } from "@/lib/server/toggleState";

export const dynamic = "force-dynamic"; 

export async function GET() {
  return NextResponse.json({ enabled: getToggleEnabled() });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "invalid enabled value" }, { status: 400 });
  }
  return NextResponse.json({ enabled: setToggleEnabled(body.enabled) });
}
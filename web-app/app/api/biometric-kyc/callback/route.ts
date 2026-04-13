import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  console.log("SmileID callback received:", JSON.stringify(body, null, 2));
  return NextResponse.json({ success: true });
}

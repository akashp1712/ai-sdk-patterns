import { NextResponse } from "next/server";
import { rejectDisabledAI } from "./lib/hosted-ai";

export function proxy() {
  return rejectDisabledAI() ?? NextResponse.next();
}

export const config = {
  matcher: ["/api/chat", "/api/generate"],
};

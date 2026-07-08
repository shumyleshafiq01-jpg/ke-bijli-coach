import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const next = searchParams.get("next") ?? "/ur-roman/dashboard";

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(new URL(next, request.url));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(
    new URL(request.url).searchParams.get("code") ?? ""
  );

  if (error) {
    return NextResponse.redirect(new URL("/ur-roman/auth?error=auth", request.url));
  }

  return NextResponse.redirect(new URL(next, request.url));
}

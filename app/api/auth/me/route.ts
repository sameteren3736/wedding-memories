import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const authCookie = cookieStore.get("wedding_auth")?.value;

    if (!authCookie) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const auth = JSON.parse(authCookie);
    const supabase = await createClient();

    const { data: couple, error } = await supabase
      .from("couples")
      .select("id, names, phone, is_admin, slug")
      .eq("phone", auth.phone)
      .single();

    if (error || !couple) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user: couple });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}


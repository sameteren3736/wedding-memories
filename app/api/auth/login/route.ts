import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { phone, password } = await request.json();

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: couple, error } = await supabase
      .from("couples")
      .select("id, bride_name, groom_name, phone, is_admin, slug, password_hash")
      .eq("phone", phone)
      .single();

    if (error || !couple) {
      console.error("Supabase login error:", error);
      return NextResponse.json(
        { error: "Telefon numarası veya şifre hatalı" },
        { status: 401 }
      );
    }

    if (couple.password_hash !== password) {
      return NextResponse.json(
        { error: "Telefon numarası veya şifre hatalı" },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      user: {
        id: couple.id,
        phone: couple.phone,
        names: `${couple.bride_name} & ${couple.groom_name}`,
        is_admin: couple.is_admin,
        slug: couple.slug,
      },
    });

    response.cookies.set(
      "wedding_auth",
      JSON.stringify({
        id: couple.id,
        phone: couple.phone,
        is_admin: couple.is_admin,
      }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      }
    );

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Bir hata oluştu" },
      { status: 500 }
    );
  }
}
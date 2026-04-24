import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const note = formData.get("note") as string;
    const slug = formData.get("slug") as string;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Çifti bul
    const { data: couple } = await supabase
      .from("couples")
      .select("id")
      .eq("slug", slug)
      .single();

    if (!couple) {
      return NextResponse.json({ error: "Çift bulunamadı" }, { status: 404 });
    }

    // Dosya adı oluştur
    const safeName = file.name
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/ğ/g, "g")
  .replace(/Ğ/g, "G")
  .replace(/ü/g, "u")
  .replace(/Ü/g, "U")
  .replace(/ş/g, "s")
  .replace(/Ş/g, "S")
  .replace(/ı/g, "i")
  .replace(/İ/g, "I")
  .replace(/ö/g, "o")
  .replace(/Ö/g, "O")
  .replace(/ç/g, "c")
  .replace(/Ç/g, "C")
  .replace(/[^a-zA-Z0-9._-]/g, "-");

const fileName = `${Date.now()}-${safeName}`;

    // Storage’a yükle
    const { error: uploadError } = await supabase.storage
      .from("uploads")
      .upload(fileName, file);

    if (uploadError) {
      console.error(uploadError);
      return NextResponse.json({ error: "Upload hatası" }, { status: 500 });
    }

    // Public URL al
    const { data } = supabase.storage
      .from("uploads")
      .getPublicUrl(fileName);

    // DB’ye kaydet
    const { error: dbError } = await supabase.from("uploads").insert({
      couple_id: couple.id,
      file_url: data.publicUrl,
      file_type: file.type.startsWith("video") ? "video" : "image",
      file_name: file.name,
      file_size: file.size,
      note: note || null,
    });

    if (dbError) {
      console.error(dbError);
      return NextResponse.json({ error: "DB kayıt hatası" }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}
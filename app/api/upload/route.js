import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseServer";

const BUCKET_NAME = "documents"; // 你在 Supabase 中创建的 bucket 名称

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "缺少文件" }, { status: 400 });
    }

    const fileBytes = await file.arrayBuffer();
    const fileBuffer = Buffer.from(fileBytes);

    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}.${ext}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, fileBuffer, {
        contentType: file.type || "application/octet-stream",
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Supabase upload error", error);
      return NextResponse.json(
        { error: "上传到 Supabase 失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({ path: data.path, fileName });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

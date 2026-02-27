import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseServer";

const BUCKET_NAME = "documents"; // Storage bucket 名称
const META_TABLE = "documents_meta"; // Postgres 表名，用于存储文档与摘要信息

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

    // 将文件元信息写入 Postgres 数据库（Section 8）
    try {
      const { error: dbError } = await supabase.from(META_TABLE).insert({
        storage_path: data.path,
        file_name: file.name,
        file_size: typeof file.size === "number" ? file.size : null,
      });

      if (dbError) {
        console.error("Supabase DB insert error", dbError);
      }
    } catch (e) {
      console.error("Unexpected DB insert error", e);
    }

    return NextResponse.json({ path: data.path, fileName });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

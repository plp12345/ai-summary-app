import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseServer";

const BUCKET_NAME = "documents";

export async function GET() {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list("", {
        limit: 100,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      console.error("Supabase list error", error);
      return NextResponse.json(
        { error: "获取文件列表失败" },
        { status: 500 }
      );
    }

    const files = (data || []).map((item) => ({
      name: item.name,
      size: item.metadata?.size ?? item.size,
      created_at: item.created_at,
      publicUrl: supabase.storage.from(BUCKET_NAME).getPublicUrl(item.name).data
        .publicUrl,
    }));

    return NextResponse.json({ files });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { path } = body;

    if (!path) {
      return NextResponse.json({ error: "缺少要删除的文件路径" }, { status: 400 });
    }

    const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);

    if (error) {
      console.error("Supabase delete error", error);
      return NextResponse.json(
        { error: "删除文件失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabaseServer";

const BUCKET_NAME = "documents";
const META_TABLE = "documents_meta"; // Postgres 表名

function simpleRuleSummary(text) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "文件内容为空或不是可识别的文本。";
  const maxChars = 400;
  if (cleaned.length <= maxChars) return cleaned;
  return cleaned.slice(0, maxChars) + "...（已截断，仅展示前部分内容）";
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { path } = body;

    if (!path) {
      return NextResponse.json({ error: "缺少要总结的文件路径" }, { status: 400 });
    }

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(path);

    if (error) {
      console.error("Supabase download error", error);
      return NextResponse.json(
        { error: "从 Supabase 下载文件失败" },
        { status: 500 }
      );
    }

    const arrayBuffer = await data.arrayBuffer();
    let text = Buffer.from(arrayBuffer).toString("utf-8");

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "文件内容为空或不是文本，无法生成摘要" },
        { status: 400 }
      );
    }

    // 为了控制费用和上下文长度，只取前一部分内容
    const MAX_CHARS = 6000;
    if (text.length > MAX_CHARS) {
      text = text.slice(0, MAX_CHARS);
    }

    const apiKey = process.env.OPENAI_API_KEY;

    // 如果没有配置 AI Key，直接使用本地规则摘要
    if (!apiKey) {
      const summary = simpleRuleSummary(text);
      return NextResponse.json({
        summary,
        note: "未配置 OPENAI_API_KEY，已使用本地规则摘要。",
      });
    }

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content:
              "你是一个帮助学生阅读文档并用简体中文生成简明摘要的助手，回答要简洁清晰。",
          },
          {
            role: "user",
            content:
              "请用 3-5 句话，用简体中文总结下面这份文档的主要内容和重点：\n\n" +
              text,
          },
        ],
        temperature: 0.2,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("OpenAI API error", errorText);

      // 如果是地区限制错误，降级为本地规则摘要
      try {
        const parsed = JSON.parse(errorText);
        const code = parsed?.error?.code;
        if (code === "unsupported_country_region_territory") {
          const summary = simpleRuleSummary(text);
          return NextResponse.json({
            summary,
            note:
              "由于当前地区不支持直接调用 OpenAI 接口，已使用本地规则摘要作为降级方案。",
          });
        }
      } catch (e) {
        // ignore parse error
      }

      return NextResponse.json(
        { error: "调用 AI 接口失败，请稍后重试" },
        { status: 500 }
      );
    }

    const json = await aiResponse.json();
    const summary = json.choices?.[0]?.message?.content?.trim() || "";

    if (!summary) {
      return NextResponse.json(
        { error: "AI 没有返回摘要内容，请稍后重试" },
        { status: 500 }
      );
    }

    // 将摘要写入 Postgres 表（Section 8）
    try {
      const { error: dbError } = await supabase
        .from(META_TABLE)
        .update({
          summary,
          summary_updated_at: new Date().toISOString(),
        })
        .eq("storage_path", path);

      if (dbError) {
        console.error("Supabase DB update error", dbError);
      }
    } catch (e) {
      console.error("Unexpected DB update error", e);
    }

    return NextResponse.json({ summary });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

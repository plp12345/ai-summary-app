"use client";

import { useEffect, useState } from "react";
import "./globals.css";

export default function HomePage() {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [files, setFiles] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [currentSummary, setCurrentSummary] = useState("");
  const [summaryFileName, setSummaryFileName] = useState("");

  async function fetchFiles() {
    setIsLoadingList(true);
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "获取文件列表失败");
      }
      setFiles(data.files || []);
    } catch (error) {
      console.error(error);
      setMessage("获取文件列表失败，请稍后重试。");
      setMessageType("error");
    } finally {
      setIsLoadingList(false);
    }
  }

  useEffect(() => {
    fetchFiles();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setMessage("请先选择一个要上传的文件。");
      setMessageType("error");
      return;
    }

    setIsUploading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "上传失败");
      }

      setMessage("上传成功！");
      setMessageType("success");
      setFile(null);
      // 刷新列表
      fetchFiles();
    } catch (error) {
      console.error(error);
      setMessage(error.message || "上传失败，请稍后重试。");
      setMessageType("error");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(path) {
    if (!confirm("确定要删除这个文件吗？")) return;

    try {
      const res = await fetch("/api/files", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ path }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "删除失败");
      }
      setMessage("删除成功。");
      setMessageType("success");
      fetchFiles();
    } catch (error) {
      console.error(error);
      setMessage(error.message || "删除失败，请稍后重试。");
      setMessageType("error");
    }
  }

  async function handleSummarize(path, name) {
    setIsSummarizing(true);
    setCurrentSummary("");
    setSummaryFileName(name || "");
    setMessage("");

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ path }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "生成摘要失败");
      }

      setCurrentSummary(data.summary || "");
      setMessage("AI 摘要生成成功。");
      setMessageType("success");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "生成摘要失败，请稍后重试。");
      setMessageType("error");
    } finally {
      setIsSummarizing(false);
    }
  }

  return (
    <main className="main-container">
      <div className="card">
        <h1>文档上传、管理与 AI 摘要</h1>
        <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 8 }}>
          本页面用于完成任务 Section 6 和 Section 7：将文档上传到 Supabase Storage 并进行管理，以及为文档生成 AI 摘要。
        </p>

        <div className="section">
          <h2>1. 上传文档</h2>
          <form onSubmit={handleUpload}>
            <input
              type="file"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setMessage("");
              }}
            />
            <div style={{ marginTop: 12 }}>
              <button type="submit" disabled={isUploading}>
                {isUploading ? "上传中..." : "上传文件"}
              </button>
            </div>
          </form>
          {file && (
            <div style={{ marginTop: 8, fontSize: 13 }}>
              已选择文件：<strong>{file.name}</strong>
            </div>
          )}
        </div>

        <div className="section">
          <h2>2. 已上传文件列表（支持生成 AI 摘要）</h2>
          <button
            type="button"
            className="secondary"
            onClick={fetchFiles}
            style={{ marginBottom: 8 }}
            disabled={isLoadingList}
          >
            {isLoadingList ? "刷新中..." : "手动刷新列表"}
          </button>

          <div className="file-list">
            {files.length === 0 && !isLoadingList && (
              <div style={{ fontSize: 13, color: "#6b7280", padding: "8px 0" }}>
                暂无文件，请先上传一个文档。
              </div>
            )}

            {files.map((item) => (
              <div key={item.name} className="file-row">
                <div className="file-info">
                  <div className="file-name">{item.name}</div>
                  <div className="file-meta">
                    {item.size != null && (
                      <span>
                        大小：{(item.size / 1024).toFixed(1)} KB
                      </span>
                    )}
                    {item.created_at && (
                      <span style={{ marginLeft: 8 }}>
                        上传时间：
                        {new Date(item.created_at).toLocaleString("zh-CN")}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {item.publicUrl && (
                    <a
                      href={item.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 13, paddingTop: 4 }}
                    >
                      预览/下载
                    </a>
                  )}
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => handleSummarize(item.name, item.name)}
                    disabled={isSummarizing}
                  >
                    {isSummarizing && summaryFileName === item.name
                      ? "生成中..."
                      : "生成摘要"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.name)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h2>3. AI 生成的文档摘要</h2>
          <div
            style={{
              marginTop: 8,
              padding: 12,
              borderRadius: 8,
              backgroundColor: "#f9fafb",
              border: "1px solid #e5e7eb",
              minHeight: 80,
              fontSize: 14,
              whiteSpace: "pre-wrap",
            }}
          >
            {isSummarizing && <span>正在生成摘要，请稍候...</span>}
            {!isSummarizing && currentSummary && (
              <>
                {summaryFileName && (
                  <div
                    style={{
                      fontSize: 13,
                      color: "#6b7280",
                      marginBottom: 4,
                    }}
                  >
                    文档：{summaryFileName}
                  </div>
                )}
                <div>{currentSummary}</div>
              </>
            )}
            {!isSummarizing && !currentSummary && (
              <span style={{ color: "#9ca3af" }}>
                请选择一个已上传的文档，点击“生成摘要”按钮查看 AI 总结结果。
              </span>
            )}
          </div>
        </div>

        {message && (
          <div className={`message ${messageType === "error" ? "error" : "success"}`}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}

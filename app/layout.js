import './globals.css';

export const metadata = {
  title: '文档管理 - Supabase Object Store',
  description: '使用 Supabase 存储和管理文档的示例应用',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

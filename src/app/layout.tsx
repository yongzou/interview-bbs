import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '面经知识库 | Agent-First Interview Question Bank',
  description: '纯粹结构化面经题库与 MCP 服务，为 Agent 与开发者提供零步骤题目检索',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}

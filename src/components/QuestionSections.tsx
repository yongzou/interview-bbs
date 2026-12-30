import React from 'react';
import { QuestionSection } from '@/types';

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 text-rose-700 font-mono text-[0.88em] border border-slate-200/80"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderMarkdownBlocks(markdown: string, compact?: boolean): React.ReactNode[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i++;
      continue;
    }

    // Fenced code block
    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      nodes.push(
        <pre
          key={`code-${i}`}
          className="overflow-x-auto rounded-lg bg-slate-900 text-slate-100 p-3.5 text-xs sm:text-sm font-mono leading-relaxed"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Subheadings (### or ##)
    if (line.startsWith('### ')) {
      nodes.push(
        <h4
          key={`h3-${i}`}
          className={`${
            compact ? 'text-sm mt-3' : 'text-base mt-5'
          } font-semibold text-slate-900 pt-2 border-t border-slate-100 first:mt-0 first:pt-0 first:border-t-0`}
        >
          {renderInline(line.slice(4))}
        </h4>
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      nodes.push(
        <h3
          key={`h2-${i}`}
          className={`${compact ? 'text-sm mt-3' : 'text-lg mt-5'} font-bold text-slate-900`}
        >
          {renderInline(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // Unordered list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (cur.startsWith('- ') || cur.startsWith('* ')) {
          items.push(cur.slice(2));
          i++;
        } else {
          break;
        }
      }
      nodes.push(
        <ul
          key={`ul-${i}`}
          className={`list-disc pl-5 space-y-1.5 ${
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]'
          } text-slate-700 leading-relaxed`}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^\d+\.\s+(.*)$/);
        if (m) {
          items.push(m[1]);
          i++;
        } else {
          break;
        }
      }
      nodes.push(
        <ol
          key={`ol-${i}`}
          className={`list-decimal pl-5 space-y-1.5 ${
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]'
          } text-slate-700 leading-relaxed`}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const para: string[] = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('#') ||
        next.startsWith('- ') ||
        next.startsWith('* ') ||
        next.startsWith('```') ||
        /^\d+\.\s+/.test(next)
      ) {
        break;
      }
      para.push(next);
      i++;
    }
    nodes.push(
      <p
        key={`p-${i}`}
        className={`${
          compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]'
        } text-slate-700 leading-relaxed`}
      >
        {renderInline(para.join(' '))}
      </p>
    );
  }

  return nodes;
}

export default function QuestionSections({
  sections,
  compact = false,
}: {
  sections: QuestionSection[];
  compact?: boolean;
}) {
  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      {sections.map((section, idx) => (
        <section
          key={`${section.heading}-${idx}`}
          className={
            compact
              ? 'space-y-2 pb-3 border-b border-slate-200/70 last:border-b-0 last:pb-0'
              : 'pt-5 border-t border-slate-200/80 space-y-3 first:pt-2'
          }
        >
          <h2
            className={
              compact
                ? 'text-xs font-bold uppercase tracking-wider text-blue-700'
                : 'text-lg font-bold text-slate-900 flex items-center gap-2'
            }
          >
            {!compact && <span className="inline-block w-1.5 h-5 rounded-full bg-blue-600" />}
            {section.heading}
          </h2>
          <div className="space-y-2.5">{renderMarkdownBlocks(section.body || '', compact)}</div>
        </section>
      ))}
    </div>
  );
}

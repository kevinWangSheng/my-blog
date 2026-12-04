import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Tag } from 'lucide-react';
import type { NoteCardSummary } from './BentoWorkbench';
import { playMechanicalClick } from '../lib/sound';
import { withBase } from '../lib/url';

interface NotesFilterProps {
  notes: NoteCardSummary[];
  allTags: string[];
}

const categoryColors: Record<NoteCardSummary['category'], string> = {
  长文: 'bg-[#245BFF]/12 text-[#1D4ED8] dark:text-[#00E5FF] border-[#245BFF]/30',
  视频精炼: 'bg-[#FF4826]/12 text-[#E03516] dark:text-[#FF7861] border-[#FF4826]/30',
  工程日志: 'bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FFB830] border-[#F59E0B]/35',
};

export const NotesFilter: React.FC<NotesFilterProps> = ({ notes, allTags }) => {
  const [selectedTag, setSelectedTag] = useState<string>('全部');

  const filteredNotes = useMemo(() => {
    if (selectedTag === '全部') return notes;
    return notes.filter(
      (n) => n.category === selectedTag || n.tags.includes(selectedTag)
    );
  }, [notes, selectedTag]);

  const handleSelect = (tag: string) => {
    playMechanicalClick();
    setSelectedTag(tag);
  };

  return (
    <div className="space-y-6">
      {/* Tag Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] mr-1">
          <Tag className="w-3.5 h-3.5" />
          <span>筛选:</span>
        </span>
        {['全部', ...allTags].map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => handleSelect(tag)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-[1.5px] transition-all duration-150 cursor-pointer ${
                active
                  ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] border-[var(--border-strong)] shadow-[2px_2px_0px_var(--accent-red)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
              aria-pressed={active}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Notes List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredNotes.map((note) => (
          <a
            key={note.slug}
            href={withBase(`/notes/${note.slug}`)}
            className="toy-card toy-card-interactive group p-5 sm:p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${categoryColors[note.category]}`}
                >
                  {note.category}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {note.publishedAt} · {note.readingTime}
                </span>
              </div>

              <h2 className="font-display font-bold text-xl leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-red)] transition-colors">
                {note.title}
              </h2>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {note.summary}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap gap-1.5">
                {note.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-red)] transition-colors" />
            </div>
          </a>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="toy-card p-10 text-center text-sm text-[var(--text-secondary)]">
          当前标签下还没有笔记，试试切换其他标签吧。
        </div>
      )}
    </div>
  );
};

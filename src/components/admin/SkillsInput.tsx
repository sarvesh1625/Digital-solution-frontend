'use client';

import { useEffect, useId, useState } from 'react';
import { useAdmin } from './AdminContext';

export interface SkillCount { name: string; count: number }

/** Loads skill suggestions (defaults + skills already used on leads). */
export function useSkills(enabled = true) {
  const { api } = useAdmin();
  const [data, setData] = useState<{ used: SkillCount[]; suggestions: string[] }>({ used: [], suggestions: [] });
  useEffect(() => {
    if (!enabled) return;
    api<{ used: SkillCount[]; suggestions: string[] }>('/leads/skills').then(setData).catch(() => {});
  }, [api, enabled]);
  return data;
}

/** Tag input: type a skill and press Enter or comma, or pick a suggestion. Backspace removes the last tag. */
export function SkillsInput({ value, onChange, label = 'Skills', id: idProp, disabled, suggestions: suggestionsProp }: { value: string[]; onChange: (v: string[]) => void; label?: string; id?: string; disabled?: boolean; suggestions?: string[] }) {
  const autoId = useId();
  const id = idProp || `skills-${autoId}`;
  const fromApi = useSkills(!suggestionsProp);
  const suggestions = suggestionsProp ?? fromApi.suggestions;
  const [text, setText] = useState('');

  const add = (raw: string) => {
    const v = raw.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (!v || value.some((s) => s.toLowerCase() === v.toLowerCase()) || value.length >= 20) return setText('');
    onChange([...value, v]);
    setText('');
  };
  const remove = (s: string) => onChange(value.filter((x) => x !== s));
  const available = suggestions.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));
  const quick = available.filter((s) => !text || s.toLowerCase().includes(text.toLowerCase())).slice(0, 10);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="skills-box">
        {value.map((s) => (
          <span key={s} className="skill-chip">
            {s}
            {!disabled && <button type="button" aria-label={`Remove ${s}`} onClick={() => remove(s)}>×</button>}
          </span>
        ))}
        {!disabled && (
          <input
            id={id}
            type="text"
            value={text}
            placeholder={value.length ? 'Add another…' : 'Type a skill and press Enter'}
            onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value.slice(0, -1)) : setText(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); add(text); }
              else if (e.key === 'Backspace' && !text && value.length) remove(value[value.length - 1]);
            }}
            onBlur={() => text && add(text)}
          />
        )}
      </div>
      {!disabled && quick.length > 0 && (
        <div className="skill-suggestions" aria-label="Suggested skills">
          {quick.map((s) => (
            <button key={s} type="button" className="skill-suggest" onClick={() => add(s)}>+ {s}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SkillChips({ skills, max = 4 }: { skills?: string[]; max?: number }) {
  if (!skills?.length) return null;
  return (
    <div className="skill-chips-inline">
      {skills.slice(0, max).map((s) => <span key={s} className="skill-chip small">{s}</span>)}
      {skills.length > max && <span className="muted" style={{ fontSize: '0.75rem' }}>+{skills.length - max}</span>}
    </div>
  );
}

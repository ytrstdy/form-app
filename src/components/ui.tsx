import type { LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { tryParseColor } from '../core/color';
import { useCopy } from './Toast';

export function Panel({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <div className="section-heading">
          <div>
            {title && <h2 className="panel-title">{title}</h2>}
            {description && <p className="panel-description">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function ToolHeader({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl border"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent) 25%, var(--color-surface))',
            backgroundColor: 'color-mix(in srgb, var(--accent) 10%, var(--color-surface))',
            color: 'var(--accent)',
          }}
        >
          <Icon size={20} />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
        </div>
      </div>
      {action}
    </header>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-faint">{hint}</span>}
    </label>
  );
}

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted">
        {label}
        <span className="font-mono text-[11px] normal-case tracking-normal text-ink">
          {Math.round(value * 100) / 100}{suffix}
        </span>
      </span>
      <input
        className="w-full accent-accent"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-sunken p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-lg px-3 py-1.5 text-xs transition ${
            value === option.value
              ? 'shadow'
              : 'text-muted hover:bg-sunken hover:text-ink'
          }`}
          style={
            value === option.value
              ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
              : undefined
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Swatch({
  color,
  size = 'md',
  onClick,
  label,
}: {
  color: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  label?: string;
}) {
  const copy = useCopy();
  const dimension = size === 'lg' ? 'h-24' : size === 'sm' ? 'h-8' : 'h-14';
  const handleClick = onClick ?? (() => void copy(color, `${color} copiado`));

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group relative w-full overflow-hidden rounded-xl border border-line ${dimension}`}
      style={{ backgroundColor: color }}
      title={`Copiar ${color}`}
    >
      {label && (
        <span className="absolute inset-x-0 bottom-0 bg-black/35 px-2 py-1 text-left font-mono text-[10px] text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
          {label}
        </span>
      )}
    </button>
  );
}

export function ColorField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const [draft, setDraft] = useState(value);
  const [editing, setEditing] = useState(false);
  const parsed = tryParseColor(draft);
  const invalid = editing && draft.trim().length > 0 && parsed === null;

  // O texto digitado tem prioridade enquanto a pessoa edita; quando a cor muda
  // por outra via (seletor, sliders, aleatória), o campo acompanha o valor.
  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const handleTextChange = (next: string) => {
    setDraft(next);
    const color = tryParseColor(next);
    if (color) onChange(color);
  };

  const commit = () => {
    const color = tryParseColor(draft);
    if (color) {
      onChange(color);
      setDraft(color);
    } else {
      setDraft(value);
    }
    setEditing(false);
  };

  return (
    <Field
      label={label}
      hint={invalid ? 'Código inválido. Use #RGB, #RRGGBB, rgb(...) ou hsl(...).' : hint}
    >
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={`Selecionar ${label}`}
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'}
          onChange={(event) => {
            setEditing(false);
            setDraft(event.target.value);
            onChange(event.target.value);
          }}
          className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-transparent p-1"
        />
        <input
          className={`input font-mono uppercase ${
            invalid ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : ''
          }`}
          value={draft}
          onFocus={() => setEditing(true)}
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          aria-label={`Código da cor: ${label}`}
          aria-invalid={invalid}
          placeholder="#RRGGBB"
          spellCheck={false}
        />
      </div>
    </Field>
  );
}

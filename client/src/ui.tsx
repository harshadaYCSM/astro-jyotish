import {
  Children,
  cloneElement,
  isValidElement,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

type Responsive<T> = T | { xs?: T; sm?: T; md?: T };

export type Sx = {
  p?: Responsive<number>;
  py?: Responsive<number>;
  px?: number;
  pt?: number;
  pb?: number;
  mb?: number;
  mx?: 'auto' | number;
  width?: string | number;
  maxWidth?: number;
  display?: string;
  justifyContent?: string;
  textAlign?: string;
  fontWeight?: number;
  gap?: number;
  gridTemplateColumns?: Responsive<string>;
  overflow?: string;
};

function unwrap<T>(value: Responsive<T> | undefined): T | undefined {
  if (value == null) return undefined;
  if (typeof value === 'object' && ('xs' in value || 'sm' in value || 'md' in value)) {
    const bp = value as { xs?: T; sm?: T; md?: T };
    return bp.md ?? bp.sm ?? bp.xs;
  }
  return value as T;
}

function space(n: number | undefined): string | undefined {
  return n == null ? undefined : `${n * 8}px`;
}

export function sxToStyle(sx?: Sx): CSSProperties {
  if (!sx) return {};
  const p = unwrap(sx.p);
  const py = unwrap(sx.py);
  const style: CSSProperties = {
    padding: space(p),
    paddingTop: space(sx.pt ?? py),
    paddingBottom: space(sx.pb ?? py),
    paddingLeft: space(sx.px),
    paddingRight: space(sx.px),
    marginBottom: space(sx.mb),
    marginLeft: sx.mx === 'auto' ? 'auto' : space(typeof sx.mx === 'number' ? sx.mx : undefined),
    marginRight: sx.mx === 'auto' ? 'auto' : space(typeof sx.mx === 'number' ? sx.mx : undefined),
    width: sx.width,
    maxWidth: sx.maxWidth,
    display: sx.display,
    justifyContent: sx.justifyContent,
    textAlign: sx.textAlign as CSSProperties['textAlign'],
    fontWeight: sx.fontWeight,
    gap: space(sx.gap),
    gridTemplateColumns: unwrap(sx.gridTemplateColumns),
    overflow: sx.overflow,
  };
  return Object.fromEntries(Object.entries(style).filter(([, v]) => v != null)) as CSSProperties;
}

export function Box({
  children,
  sx,
  component,
  onSubmit,
}: {
  children?: ReactNode;
  sx?: Sx;
  component?: 'div' | 'form';
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const style = sxToStyle(sx);
  if (component === 'form') {
    return (
      <form onSubmit={onSubmit} style={style}>
        {children}
      </form>
    );
  }
  return <div style={style}>{children}</div>;
}

export function Stack({
  children,
  spacing = 1,
  direction = 'column',
  alignItems,
  flexWrap,
  sx,
}: {
  children?: ReactNode;
  spacing?: number;
  direction?: 'row' | 'column';
  alignItems?: string;
  flexWrap?: 'wrap' | 'nowrap';
  sx?: Sx;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: direction,
        gap: spacing * 8,
        alignItems,
        flexWrap,
        ...sxToStyle(sx),
      }}
    >
      {children}
    </div>
  );
}

export function Container({ children }: { children?: ReactNode; maxWidth?: 'lg' | 'md' }) {
  return <div className="ui-container">{children}</div>;
}

export function Paper({ children, sx }: { children?: ReactNode; sx?: Sx }) {
  return (
    <div className="ui-paper" style={sxToStyle(sx)}>
      {children}
    </div>
  );
}

export function Typography({
  children,
  variant = 'body1',
  component,
  color,
  gutterBottom,
  sx,
}: {
  children?: ReactNode;
  variant?: 'h4' | 'h6' | 'subtitle1' | 'body1' | 'body2';
  component?: 'h1' | 'p' | 'span';
  color?: 'text.secondary';
  gutterBottom?: boolean;
  sx?: Sx;
}) {
  const className = `ui-typo ui-typo-${variant}${gutterBottom ? ' ui-typo-gutter' : ''}${
    color === 'text.secondary' ? ' ui-muted' : ''
  }`;
  const style = sxToStyle(sx);
  if (component === 'h1' || variant === 'h4') return <h1 className={className} style={style}>{children}</h1>;
  if (variant === 'h6') return <h2 className={className} style={style}>{children}</h2>;
  return <p className={className} style={style}>{children}</p>;
}

export function Alert({ children, severity = 'info' }: { children?: ReactNode; severity?: 'error' | 'info' | 'warning' | 'success' }) {
  return (
    <div role="alert" className={`ui-alert ui-alert-${severity}`}>
      {children}
    </div>
  );
}

export function Button({
  children,
  type = 'button',
  variant = 'contained',
  disabled,
}: {
  children?: ReactNode;
  type?: 'button' | 'submit';
  variant?: 'contained' | 'outlined';
  disabled?: boolean;
}) {
  return (
    <button type={type} disabled={disabled} className={`ui-btn ui-btn-${variant}`}>
      {children}
    </button>
  );
}

export function TextField({
  label,
  type = 'text',
  value,
  onChange,
  select,
  children,
  helperText,
  required,
}: {
  label: string;
  type?: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  select?: boolean;
  children?: ReactNode;
  helperText?: string;
  required?: boolean;
  slotProps?: { inputLabel?: { shrink?: boolean } };
}) {
  return (
    <label className="ui-field">
      {label}
      {select ? (
        <select value={String(value)} onChange={onChange} required={required}>
          {children}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          step={type === 'number' ? 'any' : undefined}
        />
      )}
      {helperText ? <span className="ui-help">{helperText}</span> : null}
    </label>
  );
}

export function MenuItem({ value, children }: { value: string | number; children?: ReactNode }) {
  return <option value={value}>{children}</option>;
}

export function CircularProgress() {
  return <div className="ui-spinner" aria-label="Loading" />;
}

export function Chip({
  label,
  color = 'primary',
  variant = 'filled',
}: {
  label: string;
  size?: 'small';
  color?: 'error' | 'warning' | 'success' | 'primary' | 'info';
  variant?: 'filled' | 'outlined';
}) {
  return <span className={`ui-chip ui-chip-${color} ui-chip-${variant}`}>{label}</span>;
}

export function Card({ children }: { children?: ReactNode; variant?: 'outlined' }) {
  return <div className="ui-card">{children}</div>;
}

export function CardContent({ children }: { children?: ReactNode }) {
  return <div className="ui-card-body">{children}</div>;
}

export function Tabs({
  value,
  onChange,
  children,
}: {
  value: number;
  onChange: (_event: unknown, value: number) => void;
  variant?: 'fullWidth';
  children?: ReactNode;
}) {
  return (
    <div className="ui-tabs">
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) return child;
        return cloneElement(child as ReactElement<{ selected?: boolean; onSelect?: () => void }>, {
          selected: value === index,
          onSelect: () => onChange(undefined, index),
        });
      })}
    </div>
  );
}

export function Tab({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  return (
    <button type="button" className={`ui-tab${selected ? ' is-active' : ''}`} onClick={onSelect}>
      {label}
    </button>
  );
}

export function Table({ children }: { children?: ReactNode; size?: 'small' }) {
  return <table className="ui-table">{children}</table>;
}
export function TableHead({ children }: { children?: ReactNode }) {
  return <thead>{children}</thead>;
}
export function TableBody({ children }: { children?: ReactNode }) {
  return <tbody>{children}</tbody>;
}
export function TableRow({ children }: { children?: ReactNode }) {
  return <tr>{children}</tr>;
}
export function TableCell({ children }: { children?: ReactNode }) {
  return <td>{children}</td>;
}

export function createTheme(_partial?: unknown) {
  return {};
}

export function ThemeProvider({ children }: { theme?: unknown; children?: ReactNode }) {
  return <>{children}</>;
}

export function CssBaseline() {
  return null;
}

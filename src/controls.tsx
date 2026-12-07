import React, { useState } from 'react';

const parseNum = (val: string, fallback: number): number => {
  const m = String(val || '').match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : fallback;
};

const CSS_UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw', 'svh', 'dvh', 'lvh', 'ch', 'vmin', 'vmax'] as const;

export function RangeControl({
  label, value, min, max, step = 1, unit = 'px', defaultVal = 0, onChange,
}: {
  label: string; value: string; min: number; max: number; step?: number; unit?: string; defaultVal?: number; onChange: (v: string) => void;
}) {
  const hasVal = value !== '' && value !== undefined && value !== null;
  const num = hasVal ? parseNum(value, defaultVal) : defaultVal;
  const detectedUnit = hasVal ? ((String(value).match(/([a-z%]+)$/i) || [])[1] || unit) : unit;
  const [pickedUnit, setPickedUnit] = useState(detectedUnit || unit);
  const activeUnit = hasVal && CSS_UNITS.includes(detectedUnit as any) ? detectedUnit : pickedUnit;
  const showUnitSelect = unit === 'px';

  return (
    <div className="cf-field">
      <div className="cf-range-head">
        <label>{label}</label>
        <div className="cf-range-meta">
          <input
            type="text"
            className="cf-range-val"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={unit ? `${defaultVal}${activeUnit}` : 'Auto'}
            aria-label={`${label} custom value`}
          />
          {showUnitSelect && (
            <select
              className="cf-unit-select"
              value={CSS_UNITS.includes(activeUnit as any) ? activeUnit : 'px'}
              onChange={(e) => {
                const u = e.target.value;
                setPickedUnit(u);
                if (hasVal) onChange(`${num}${u}`);
              }}
              aria-label={`${label} unit`}
            >
              {CSS_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          )}
          {hasVal && <button type="button" className="cf-reset-btn" onClick={() => onChange('')} title="Reset">↺</button>}
        </div>
      </div>
      <input
        type="range"
        className="cf-range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, num))}
        onChange={(e) => onChange(showUnitSelect ? `${e.target.value}${activeUnit}` : (unit ? `${e.target.value}${unit}` : e.target.value))}
      />
    </div>
  );
}

export function LayoutPicker({
  display, direction, cols, gap, justify, align, onChange,
}: {
  display: string; direction: string; cols: string; gap: string; justify: string; align: string;
  onChange: (key: string, val: string) => void;
}) {
  const mode = display === 'grid' ? 'grid' : display === 'flex' && direction === 'row' ? 'row' : 'stack';
  const colMatch = String(cols || '').match(/repeat\((\d+)/) || String(cols || '').match(/^(\d+)$/);
  const activeCols = colMatch ? Number(colMatch[1]) : 0;

  const setMode = (next: 'stack' | 'row' | 'grid') => {
    if (next === 'stack') {
      onChange('display', 'flex');
      onChange('flexDirection', 'column');
      onChange('gridTemplateColumns', '');
    } else if (next === 'row') {
      onChange('display', 'flex');
      onChange('flexDirection', 'row');
      onChange('gridTemplateColumns', '');
    } else {
      onChange('display', 'grid');
      onChange('flexDirection', '');
      if (!activeCols) onChange('gridTemplateColumns', 'repeat(3, minmax(0, 1fr))');
    }
  };

  return (
    <div className="cf-nocode-group">
      <div className="cf-field">
        <label>Layout Type</label>
        <div className="cf-seg">
          <button type="button" className={mode === 'stack' ? 'active' : ''} onClick={() => setMode('stack')}>Stack</button>
          <button type="button" className={mode === 'row' ? 'active' : ''} onClick={() => setMode('row')}>Row</button>
          <button type="button" className={mode === 'grid' ? 'active' : ''} onClick={() => setMode('grid')}>Grid</button>
        </div>
      </div>

      {mode === 'grid' && (
        <div className="cf-field">
          <label>Columns</label>
          <div className="cf-pill-row">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                className={activeCols === n ? 'active' : ''}
                onClick={() => onChange('gridTemplateColumns', `repeat(${n}, minmax(0, 1fr))`)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode !== 'grid' && (
        <>
          <div className="cf-field">
            <label>Horizontal Distribution</label>
            <div className="cf-seg">
              {[
                ['flex-start', 'Start'],
                ['center', 'Center'],
                ['flex-end', 'End'],
                ['space-between', 'Spread'],
              ].map(([val, lbl]) => (
                <button key={val} type="button" className={justify === val ? 'active' : ''} onClick={() => onChange('justifyContent', val)}>{lbl}</button>
              ))}
            </div>
          </div>
          <div className="cf-field">
            <label>Cross Alignment</label>
            <div className="cf-seg">
              {[
                ['flex-start', 'Start'],
                ['center', 'Center'],
                ['flex-end', 'End'],
                ['stretch', 'Stretch'],
              ].map(([val, lbl]) => (
                <button key={val} type="button" className={align === val ? 'active' : ''} onClick={() => onChange('alignItems', val)}>{lbl}</button>
              ))}
            </div>
          </div>
        </>
      )}

      <RangeControl label="Space Between Items (Gap)" value={gap} min={0} max={80} defaultVal={16} onChange={(v) => onChange('gap', v)} />
    </div>
  );
}

export function GradientBuilder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const m = String(value || '').match(/linear-gradient\((\d+)deg,\s*(#[0-9a-fA-F]{3,8}),\s*(#[0-9a-fA-F]{3,8})\)/);
  const [angle, setAngle] = useState(m ? Number(m[1]) : 135);
  const [c1, setC1] = useState(m ? m[2] : '#0f172a');
  const [c2, setC2] = useState(m ? m[3] : '#16a34a');

  const apply = (a: number, col1: string, col2: string) => {
    setAngle(a); setC1(col1); setC2(col2);
    onChange(`linear-gradient(${a}deg, ${col1}, ${col2})`);
  };

  return (
    <div className="cf-field">
      <div className="cf-range-head">
        <label>Background Gradient</label>
        {value && <button type="button" className="cf-reset-btn" onClick={() => onChange('')}>Clear</button>}
      </div>
      <div className="cf-two-col">
        <div className="cf-color-row">
          <input type="color" value={c1} onChange={(e) => apply(angle, e.target.value, c2)} />
          <span className="cf-mini-label">Start</span>
        </div>
        <div className="cf-color-row">
          <input type="color" value={c2} onChange={(e) => apply(angle, c1, e.target.value)} />
          <span className="cf-mini-label">End</span>
        </div>
      </div>
      <input type="range" className="cf-range" min={0} max={360} value={angle} onChange={(e) => apply(Number(e.target.value), c1, c2)} />
    </div>
  );
}

export function BorderBuilder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const parts = String(value || '').trim().split(/\s+/);
  const curW = parts[0] ? parseNum(parts[0], 0) : 0;
  const curStyle = ['solid', 'dashed', 'dotted'].includes(parts[1]) ? parts[1] : 'solid';
  const curColor = parts[2] && /^#/.test(parts[2]) ? parts[2] : '#e2e8f0';

  const emit = (w: number, st: string, col: string) => {
    onChange(w <= 0 ? '' : `${w}px ${st} ${col}`);
  };

  return (
    <div className="cf-field">
      <div className="cf-range-head">
        <label>Border</label>
        <span className="cf-range-meta">{curW > 0 ? `${curW}px ${curStyle}` : 'None'}</span>
      </div>
      <div className="cf-border-row">
        <input type="number" min={0} max={12} value={curW} onChange={(e) => emit(Number(e.target.value), curStyle, curColor)} aria-label="Border Width" />
        <select value={curStyle} onChange={(e) => emit(curW || 1, e.target.value, curColor)} aria-label="Border Style">
          <option value="solid">Solid</option>
          <option value="dashed">Dashed</option>
          <option value="dotted">Dotted</option>
        </select>
        <input type="color" value={curColor} onChange={(e) => emit(curW || 1, curStyle, e.target.value)} aria-label="Border Color" />
      </div>
    </div>
  );
}

export function ShadowPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const presets: [string, string][] = [
    ['None', ''],
    ['Soft', '0 4px 16px rgba(15,23,42,0.08)'],
    ['Card', '0 10px 30px rgba(15,23,42,0.12)'],
    ['Deep', '0 20px 50px rgba(15,23,42,0.22)'],
  ];
  return (
    <div className="cf-field">
      <label>Drop Shadow</label>
      <div className="cf-seg">
        {presets.map(([lbl, css]) => (
          <button key={lbl} type="button" className={(value || '') === css ? 'active' : ''} onClick={() => onChange(css)}>{lbl}</button>
        ))}
      </div>
    </div>
  );
}
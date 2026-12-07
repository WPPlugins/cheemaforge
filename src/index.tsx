import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './editor.css';
import QRCode from 'qrcode';
import { Box } from 'lucide-react';
import { WIDGETS, CATEGORIES, LUCIDE_MAP, WidgetDef } from './widgets';
import { STARTERS } from './starters';
import { NavigatorTree, moveNodeInTree, collectContainerUids } from './navigator';
import { RangeControl, LayoutPicker, GradientBuilder, BorderBuilder, ShadowPicker } from './controls';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type InspectorTab = 'content' | 'style' | 'advanced';

interface CFBlock {
  uid: string;
  blockName: string;
  attrs: Record<string, any>;
  innerBlocks: CFBlock[];
}

interface CFTemplate {
  id: number;
  title: string;
  blocks: any[];
}

interface HFPreview {
  id: number;
  title: string;
  html: string;
  editUrl: string;
}

declare global {
  interface Window {
    wp?: { media?: (opts: any) => any };
    CheemaForgeConfig: {
      postId: number;
      restUrl: string;
      nonce: string;
      backUrl: string;
      siteName: string;
      logoUrl: string;
      menus: { id: number; name: string; items?: { title: string; url: string }[] }[];
      wooActive?: boolean;
      fonts?: { label: string; value: string; google?: boolean }[];
    };
  }
}

const WidgetIcon = ({ name, size = 16 }: { name: string; size?: number }) => {
  const Comp = LUCIDE_MAP[name] || Box;
  return <Comp size={size} />;
};
const uid = () => Math.random().toString(36).slice(2, 9);
const isContainer = (name: string) => name === 'cheemaforge/section' || name === 'cheemaforge/container';
const stripHtml = (s: string) => (s || '').replace(/<[^>]*>/g, '').trim();

function hydrate(raw: any[], freshIds = false): CFBlock[] {
  const out: CFBlock[] = [];
  for (const b of raw || []) {
    if (!b) continue;
    const html = (b.innerHTML || '').trim();
    const attrs = b.attrs || {};
    const id = freshIds ? uid() : attrs.cfId || uid();

    if (b.blockName && b.blockName.startsWith('cheemaforge/')) {
      out.push({ uid: id, blockName: b.blockName, attrs: { ...attrs, cfId: id }, innerBlocks: hydrate(b.innerBlocks || [], freshIds) });
    } else if (b.blockName === 'core/heading') {
      out.push({ uid: id, blockName: 'cheemaforge/heading', attrs: { cfId: id, level: `h${attrs.level || 2}`, content: stripHtml(html) || 'Heading' }, innerBlocks: [] });
    } else if (b.blockName === 'core/paragraph') {
      const txt = stripHtml(html);
      if (txt) out.push({ uid: id, blockName: 'cheemaforge/text', attrs: { cfId: id, content: txt }, innerBlocks: [] });
    } else if (b.blockName === 'core/image') {
      const m = html.match(/src=["']([^"']+)["']/i);
      out.push({ uid: id, blockName: 'cheemaforge/image', attrs: { cfId: id, url: attrs.url || (m ? m[1] : ''), alt: attrs.alt || '' }, innerBlocks: [] });
    } else if (b.blockName === 'core/group' || b.blockName === 'core/columns' || b.blockName === 'core/column') {
      out.push({ uid: id, blockName: 'cheemaforge/container', attrs: { cfId: id, display: b.blockName === 'core/columns' ? 'flex' : 'block', gap: '16px' }, innerBlocks: hydrate(b.innerBlocks || [], freshIds) });
    } else if (html) {
      out.push({ uid: id, blockName: 'cheemaforge/html', attrs: { cfId: id, html }, innerBlocks: [] });
    }
  }
  return out;
}

function cloneBlock(b: CFBlock): CFBlock {
  const id = uid();
  return { uid: id, blockName: b.blockName, attrs: { ...JSON.parse(JSON.stringify(b.attrs)), cfId: id }, innerBlocks: b.innerBlocks.map(cloneBlock) };
}

function parseBlocks(content: string): CFBlock[] {
  const raw = String(content || '').trim();
  if (!raw) return [];
  const wpParse = (window as any).wp?.blocks?.parse;
  if (typeof wpParse === 'function') {
    const parsed = wpParse(raw).filter((b: any) => b && b.name).map((b: any) => ({
      blockName: b.name,
      attrs: b.attributes || {},
      innerBlocks: b.innerBlocks || [],
    }));
    return hydrate(parsed, false);
  }
  const root: any[] = [];
  const stack: any[][] = [root];
  const re = /<!--\s*(\/)?wp:([a-z0-9_-]+(?:\/[a-z0-9_-]+)?)\s*(\{[\s\S]*?\})?\s*(\/)?-->/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    const [, isClose, rawName, jsonStr, isSelfClose] = m;
    if (isClose) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const blockName = rawName.includes('/') ? rawName : `core/${rawName}`;
    let attrs: Record<string, any> = {};
    if (jsonStr) {
      try { attrs = JSON.parse(jsonStr); } catch { attrs = {}; }
    }
    const node = { blockName, attrs, innerBlocks: [] as any[] };
    stack[stack.length - 1].push(node);
    if (!isSelfClose) stack.push(node.innerBlocks);
  }
  return hydrate(root, false);
}
function serialize(blocks: CFBlock[]): string {
  return blocks
    .map((b) => {
      const json = Object.keys(b.attrs).length ? ' ' + JSON.stringify(b.attrs) : '';
      if (b.innerBlocks.length) {
        return `<!-- wp:${b.blockName}${json} -->\n${serialize(b.innerBlocks)}\n<!-- /wp:${b.blockName} -->`;
      }
      return `<!-- wp:${b.blockName}${json} /-->`;
    })
    .join('\n');
}

function updateTree(blocks: CFBlock[], targetId: string, fn: (b: CFBlock) => CFBlock | null): CFBlock[] {
  const out: CFBlock[] = [];
  for (const b of blocks) {
    if (b.uid === targetId) {
      const next = fn(b);
      if (next) out.push(next);
    } else {
      out.push({ ...b, innerBlocks: updateTree(b.innerBlocks, targetId, fn) });
    }
  }
  return out;
}

function insertBeforeNode(blocks: CFBlock[], targetId: string, node: CFBlock): CFBlock[] {
  const out: CFBlock[] = [];
  for (const b of blocks) {
    if (b.uid === targetId) out.push(node);
    out.push({ ...b, innerBlocks: insertBeforeNode(b.innerBlocks, targetId, node) });
  }
  return out;
}

function insertAfterNode(blocks: CFBlock[], targetId: string, node: CFBlock): CFBlock[] {
  const out: CFBlock[] = [];
  for (const b of blocks) {
    out.push({ ...b, innerBlocks: insertAfterNode(b.innerBlocks, targetId, node) });
    if (b.uid === targetId) out.push(node);
  }
  return out;
}

const NON_STYLE_KEYS = new Set([
  'cfId', 'content', 'title', 'text', 'url', 'link', 'alt', 'items', 'fields',
  'spots', 'columns', 'html', 'level', 'price', 'percent', 'targetDate',
  'beforeUrl', 'afterUrl', 'menuId', 'productId', 'count', 'locked',
  'hideDesktop', 'hideTablet', 'hideMobile', 'shape', 'template',
]);

function cloneNodeWithFreshIds(b: CFBlock): CFBlock {
  const newId = uid();
  return {
    uid: newId,
    blockName: b.blockName,
    attrs: { ...JSON.parse(JSON.stringify(b.attrs || {})), cfId: newId },
    innerBlocks: (b.innerBlocks || []).map(cloneNodeWithFreshIds),
  };
}

function extractStyleAttrs(attrs: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  Object.keys(attrs || {}).forEach((k) => {
    if (!NON_STYLE_KEYS.has(k)) out[k] = JSON.parse(JSON.stringify(attrs[k]));
  });
  return out;
}

function updateInTree(list: CFBlock[], targetId: string, fn: (b: CFBlock) => CFBlock): CFBlock[] {
  return list.map((b) =>
    b.uid === targetId
      ? fn(b)
      : { ...b, innerBlocks: b.innerBlocks?.length ? updateInTree(b.innerBlocks, targetId, fn) : [] }
  );
}
function deleteFromTree(list: CFBlock[], targetId: string): CFBlock[] {
  return list
    .filter((b) => b.uid !== targetId)
    .map((b) => ({ ...b, innerBlocks: b.innerBlocks?.length ? deleteFromTree(b.innerBlocks, targetId) : [] }));
}
function findBlock(blocks: CFBlock[], targetId: string | null): CFBlock | null {
  if (!targetId) return null;
  for (const b of blocks) {
    if (b.uid === targetId) return b;
    const found = findBlock(b.innerBlocks, targetId);
    if (found) return found;
  }
  return null;
}

function duplicateInTree(blocks: CFBlock[], targetId: string): CFBlock[] {
  const out: CFBlock[] = [];
  for (const b of blocks) {
    out.push({ ...b, innerBlocks: duplicateInTree(b.innerBlocks, targetId) });
    if (b.uid === targetId) out.push(cloneBlock(b));
  }
  return out;
}

function shiftBlock(blocks: CFBlock[], targetId: string, dir: -1 | 1): CFBlock[] {
  const idx = blocks.findIndex((b) => b.uid === targetId);
  if (idx !== -1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= blocks.length) return blocks;
    const copy = [...blocks];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    return copy;
  }
  return blocks.map((b) => ({ ...b, innerBlocks: shiftBlock(b.innerBlocks, targetId, dir) }));
}

function moveBlock(blocks: CFBlock[], dragId: string, targetId: string): CFBlock[] {
  if (dragId === targetId) return blocks;
  const dragged = findBlock(blocks, dragId);
  if (!dragged || findBlock(dragged.innerBlocks, targetId)) return blocks;
  const without = updateTree(blocks, dragId, () => null);
  return insertBeforeNode(without, targetId, dragged);
}

function resolveStyle(attrs: Record<string, any>, vp: Viewport): Record<string, any> {
  const base = { ...attrs };
  if (vp === 'tablet') return { ...base, ...(attrs.tablet || {}) };
  if (vp === 'mobile') {
    const merged: Record<string, any> = { ...base, ...(attrs.tablet || {}), ...(attrs.mobile || {}) };
    if ((base.gridTemplateColumns || base.gridCols) && !attrs.mobile?.gridTemplateColumns) { merged.gridTemplateColumns = '1fr'; delete merged.gridCols; }
    if (base.fontSize && !attrs.mobile?.fontSize) {
      const m = String(base.fontSize).match(/^(\d+)px$/);
      if (m && Number(m[1]) >= 36) merged.fontSize = '30px';
    }
    if (base.display === 'flex' && base.flexDirection === 'row' && !attrs.mobile?.flexDirection) merged.flexWrap = 'wrap';
    return merged;
  }
  return base;
}

function parseSpacing(val: string): [string, string, string, string] {
  const p = (val || '').trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return ['', '', '', ''];
  if (p.length === 1) return [p[0], p[0], p[0], p[0]];
  if (p.length === 2) return [p[0], p[1], p[0], p[1]];
  if (p.length === 3) return [p[0], p[1], p[2], p[1]];
  return [p[0], p[1], p[2], p[3]];
}

function SpacingControl({
  label, value, onChange,
}: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  const UNITS = ['px', 'rem', 'em', '%', 'vh', 'vw', 'svh', 'dvh', 'lvh', 'ch', 'vmin', 'vmax'] as const;
  type Unit = (typeof UNITS)[number];

  const parseRaw = (raw: string): { vals: [string, string, string, string]; unit: Unit } => {
    const tokens = String(raw || '').trim().split(/\s+/).filter(Boolean);
    const expanded: string[] =
      tokens.length === 1 ? [tokens[0], tokens[0], tokens[0], tokens[0]] :
      tokens.length === 2 ? [tokens[0], tokens[1], tokens[0], tokens[1]] :
      tokens.length === 3 ? [tokens[0], tokens[1], tokens[2], tokens[1]] :
      tokens.length >= 4  ? [tokens[0], tokens[1], tokens[2], tokens[3]] :
      ['', '', '', ''];

    let detected: Unit = 'px';
    const vals = expanded.map((t) => {
      if (!t) return '';
      if (t === 'auto') return 'auto';
      const m = t.match(/^(-?\d*\.?\d+)(px|rem|em|%|vh|vw|svh|dvh|lvh|ch|vmin|vmax)?$/i);
      if (m) {
        if (m[2] && UNITS.includes(m[2].toLowerCase() as Unit)) {
          detected = m[2].toLowerCase() as Unit;
        }
        return m[1];
      }
      return t;
    }) as [string, string, string, string];

    return { vals, unit: detected };
  };

  const initial = parseRaw(value);
  const [sides, setSides] = useState<[string, string, string, string]>(initial.vals);
  const [unit, setUnit] = useState<Unit>(initial.unit);
  const [linked, setLinked] = useState(() => {
    const [a, b, c, d] = initial.vals;
    return a === b && b === c && c === d;
  });

  const emit = (nextSides: [string, string, string, string], nextUnit: Unit) => {
    if (nextSides.every((s) => s.trim() === '')) {
      onChange('');
      return;
    }
    const formatted = nextSides.map((s) => {
      const clean = s.trim();
      if (clean === '') return '0';
      if (clean === 'auto') return 'auto';
      if (/^-?\d*\.?\d+$/.test(clean)) return clean === '0' ? '0' : `${clean}${nextUnit}`;
      return clean;
    });
    const [t, r, b, l] = formatted;
    if (t === r && r === b && b === l) onChange(t);
    else if (t === b && r === l) onChange(`${t} ${r}`);
    else onChange(`${t} ${r} ${b} ${l}`);
  };

  const handleSideChange = (index: number, nextVal: string) => {
    const next: [string, string, string, string] = linked
      ? [nextVal, nextVal, nextVal, nextVal]
      : [
          index === 0 ? nextVal : sides[0],
          index === 1 ? nextVal : sides[1],
          index === 2 ? nextVal : sides[2],
          index === 3 ? nextVal : sides[3],
        ];
    setSides(next);
    emit(next, unit);
  };

  const handleUnitChange = (nextUnit: Unit) => {
    setUnit(nextUnit);
    emit(sides, nextUnit);
  };

  return (
    <div className="cf-field">
      <div className="cf-spacing-head">
        <label>{label}</label>
        <div className="cf-spacing-tools">
          <select
            className="cf-unit-select"
            value={unit}
            onChange={(e) => handleUnitChange(e.target.value as Unit)}
            aria-label={`${label} unit`}
          >
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <button
            type="button"
            className={`cf-link-btn ${linked ? 'active' : ''}`}
            onClick={() => setLinked((l) => !l)}
            title={linked ? 'Unlink sides' : 'Link all sides'}
          >
            {linked ? 'Linked' : 'Split'}
          </button>
        </div>
      </div>
      <div className="cf-spacing-grid">
        {(['T', 'R', 'B', 'L'] as const).map((dir, i) => (
          <div key={dir} className="cf-spacing-cell">
            <input
              type="text"
              inputMode="decimal"
              value={sides[i]}
              onChange={(e) => handleSideChange(i, e.target.value)}
              placeholder="0"
              aria-label={`${label} ${dir}`}
            />
            <span>{dir}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const SOCIAL_ICONS: Record<string, { label: string; svg: React.ReactNode }> = {
  twitter:   { label: 'X / Twitter', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
  instagram: { label: 'Instagram', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg> },
  linkedin:  { label: 'LinkedIn', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg> },
  github:    { label: 'GitHub', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg> },
  youtube:   { label: 'YouTube', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg> },
  facebook:  { label: 'Facebook', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.5 9.9v-7H8v-2.9h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6v1.9h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg> },
  whatsapp:  { label: 'WhatsApp', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.48 15.05L2 22l5.12-1.52A9.9 9.9 0 1 0 12.04 2zm5.77 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.14.11-1.84-.11-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.24-5-4.44-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.39-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.57.34.07.12.07.72-.17 1.4z"/></svg> },
  website:   { label: 'Website', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
};

function InspSection({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  return (
    <details className="cf-insp-acc" open={defaultOpen}>
      <summary>{title}</summary>
      <div className="cf-insp-acc-body">{children}</div>
    </details>
  );
}

function QRPreview({ text, size, fg, bg }: { text: string; size: number; fg: string; bg: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    if (!text) return setSvg('');
    QRCode.toString(text, { type: 'svg', width: Math.max(80, Math.min(360, size)), margin: 1, color: { dark: fg || '#0f172a', light: bg || '#ffffff' } })
      .then(setSvg)
      .catch(() => setSvg(''));
  }, [text, size, fg, bg]);
  return svg ? <div style={{ display: 'inline-block' }} dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="cf-placeholder-pill">Enter text or URL for QR Code</div>;
}

function ColorControl({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#0f172a';
  return (
    <div className="cf-field">
      <label>{label}</label>
      <div className="cf-color-row">
        <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Inherit / #hex" />
      </div>
    </div>
  );
}

function App() {
  const cfg = window.CheemaForgeConfig;
  const [history, setHistory] = useState<{ past: CFBlock[][]; present: CFBlock[]; future: CFBlock[][] }>({ past: [], present: [], future: [] });
  const [title, setTitle] = useState('');
  const [hideTitle, setHideTitle] = useState(false);
  const [pageTemplate, setPageTemplate] = useState('');
  const [viewUrl, setViewUrl] = useState('');
  const [mode, setMode] = useState('page');
  const [headerPreview, setHeaderPreview] = useState<HFPreview | null>(null);
  const [footerPreview, setFooterPreview] = useState<HFPreview | null>(null);
  const [hfCss, setHfCss] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragWidget, setDragWidget] = useState<WidgetDef | null>(null);
  const [leftTab, setLeftTab] = useState<'elements' | 'navigator' | 'templates'>('elements');
  const [starterGroup, setStarterGroup] = useState<string>('All');
  const [hoverStarter, setHoverStarter] = useState<{ st: any; top: number } | null>(null);
  const [inspTab, setInspTab] = useState<InspectorTab>('content');
  const [search, setSearch] = useState('');
  const [templates, setTemplates] = useState<CFTemplate[]>([]);
  const [tplName, setTplName] = useState('');
  const [pasteJson, setPasteJson] = useState('');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [status, setStatus] = useState('Loading...');
  const [loadError, setLoadError] = useState('');
  const [externalBuilder, setExternalBuilder] = useState('');
  const [animPreviewKey, setAnimPreviewKey] = useState(0);
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number; uid: string } | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
const [floatNav, setFloatNav] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [clientSafe, setClientSafe] = useState(false);
  const [floatNavMin, setFloatNavMin] = useState(false);
  const [collapsedNav, setCollapsedNav] = useState<Record<string, boolean>>({});
  const [multiIds, setMultiIds] = useState<string[]>([]);
  const [pageSettingsOpen, setPageSettingsOpen] = useState(false);
  const [pageCss, setPageCss] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [seoCanonical, setSeoCanonical] = useState('');
  const [seoNoindex, setSeoNoindex] = useState(false);
  const [globalWidgets, setGlobalWidgets] = useState<{ id: number; title: string; editUrl: string }[]>([]);
  const handleSelectNode = (uid: string, isMulti: boolean) => {
    if (isMulti) {
      setMultiIds((prev) => {
        const base = prev.length ? prev : (selectedId ? [selectedId] : []);
        return base.includes(uid) ? base.filter((x) => x !== uid) : [...base, uid];
      });
    } else {
      setMultiIds([]);
      setSelectedId(uid);
    }
  };

  const batchStyleSelected = (key: string, val: string) => {
    if (!multiIds.length) return;
    commit((prev) => multiIds.reduce((tree, id) => updateInTree(tree, id, (b) => {
      if (b.attrs?.locked) return b;
      return viewport === 'desktop'
        ? { ...b, attrs: { ...b.attrs, [key]: val } }
        : { ...b, attrs: { ...b.attrs, [viewport]: { ...(b.attrs[viewport] || {}), [key]: val } } };
    }), prev));
  };

  const batchDeleteSelected = () => {
    if (!multiIds.length) return;
    commit((prev) => multiIds.reduce((tree, id) => (findBlock(tree, id)?.attrs?.locked ? tree : deleteFromTree(tree, id)), prev));
    setMultiIds([]);
    setSelectedId(null);
  };

  const batchDuplicateSelected = () => {
    if (!multiIds.length) return;
    commit((prev) => multiIds.reduce((tree, id) => duplicateInTree(tree, id), prev));
    setStatus(`Duplicated ${multiIds.length} elements`);
  };

  const batchToggleLock = () => {
    if (!multiIds.length) return;
    const anyUnlocked = multiIds.some((id) => !findBlock(blocks, id)?.attrs?.locked);
    commit((prev) => multiIds.reduce((tree, id) => updateInTree(tree, id, (b) => ({ ...b, attrs: { ...b.attrs, locked: anyUnlocked } })), prev));
  };

  const saveAsGlobalWidget = async (uid: string) => {
    const node = findBlock(blocks, uid);
    if (!node) return;
    const name = window.prompt('Global Widget Name:', node.attrs?.layerLabel || node.blockName.replace('cheemaforge/', ''));
    if (!name) return;
    const r = await fetch(`${cfg.restUrl}global-widgets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce },
      body: JSON.stringify({ title: name, content: serialize([node]) }),
    });
    if (r.ok) {
      const gw = await r.json();
      setGlobalWidgets((prev) => [gw, ...prev]);
      commit((prev) => updateInTree(prev, uid, () => ({
        uid,
        blockName: 'cheemaforge/global-widget',
        attrs: { cfId: uid, globalId: gw.id, title: gw.title },
        innerBlocks: [],
      })));
      setStatus(`Saved Global Widget: ${gw.title}`);
    }
  };

  const exportElementJson = (uid: string) => {
    const node = findBlock(blocks, uid);
    if (!node) return;
    const blob = new Blob([JSON.stringify(node, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cheemaforge-${node.blockName.replace('cheemaforge/', '')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const [navPos, setNavPos] = useState({ x: 300, y: 84 });
  const navDragRef = useRef<{ dx: number; dy: number } | null>(null);
  const [recoveryDraft, setRecoveryDraft] = useState<{ savedAt: number; content: string; title: string } | null>(null);
  const [revOpen, setRevOpen] = useState(false);
  const [revisions, setRevisions] = useState<{ id: number; date: string; author: string; content: string }[]>([]);
  const [auditOpen, setAuditOpen] = useState(false);
  const [rtToolbar, setRtToolbar] = useState<{ top: number; left: number } | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const activeEditableRef = useRef<{ uid: string; field: string; el: HTMLElement } | null>(null);

  const blocks = history.present;
  useEffect(() => { ensureFontsInTree(blocks); }, [blocks]);
  const selected = findBlock(blocks, selectedId);

  const commit = (updater: (prev: CFBlock[]) => CFBlock[]) => {
    setHistory((h) => ({ past: [...h.past.slice(-39), h.present], present: updater(h.present), future: [] }));
  };

  const undo = () => setHistory((h) => (h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] } : h));
  const redo = () => setHistory((h) => (h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h));

  useEffect(() => {
    fetch(`${cfg.restUrl}posts/${cfg.postId}`, { credentials: 'same-origin', headers: { 'X-WP-Nonce': cfg.nonce } })
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setTitle(data.title || '');
        setHideTitle(!!data.hideTitle);
        setPageTemplate(data.pageTemplate || '');
        setPageCss(data.pageCss || '');
        setSeoTitle(data.seoTitle || '');
        setSeoDesc(data.seoDesc || '');
        setSeoCanonical(data.seoCanonical || '');
        setSeoNoindex(!!data.seoNoindex);
        fetch(`${cfg.restUrl}global-widgets`, { headers: { 'X-WP-Nonce': cfg.nonce } })
          .then((r) => (r.ok ? r.json() : { items: [] }))
          .then((gw) => setGlobalWidgets(Array.isArray(gw.items) ? gw.items : []))
          .catch(() => {});
        setViewUrl(data.viewUrl || '');
        setMode(data.hfType || 'page');
        setHeaderPreview(data.header || null);
        setFooterPreview(data.footer || null);
        setHfCss(data.hfCss || '');
        setExternalBuilder(data.externalBuilder || '');
        setHistory({ past: [], present: hydrate(data.blocks), future: [] });
        setStatus('Ready');
      })
      .catch((err) => {
        setStatus('Load failed');
        setLoadError(`Could not load page content (${err.message}). Check Permalinks or REST API access.`);
      });

    fetch(`${cfg.restUrl}templates`, { credentials: 'same-origin', headers: { 'X-WP-Nonce': cfg.nonce } })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => { if (Array.isArray(data)) setTemplates(data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
      if (e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blocks, title]);

  // Floating rich-text toolbar on text selection inside .cf-editable
  useEffect(() => {
    const onSelChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        setRtToolbar(null);
        return;
      }
      const node = sel.anchorNode;
      const el = node instanceof HTMLElement ? node : node?.parentElement;
      if (!el?.closest('.cf-editable')) {
        setRtToolbar(null);
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0) return setRtToolbar(null);
      savedRangeRef.current = range.cloneRange();
      const editEl = el.closest('.cf-editable') as HTMLElement | null;
      const nodeEl = el.closest('[data-cf-uid]') as HTMLElement | null;
      if (editEl && nodeEl) {
        activeEditableRef.current = { uid: nodeEl.getAttribute('data-cf-uid') || '', field: editEl.getAttribute('data-cf-field') || 'content', el: editEl };
      }
      setRtToolbar({ top: Math.max(56, rect.top - 46), left: Math.max(220, Math.min(window.innerWidth - 220, rect.left + rect.width / 2)) });
    };
    document.addEventListener('selectionchange', onSelChange);
    return () => document.removeEventListener('selectionchange', onSelChange);
  }, []);

  const commitActiveEditable = () => {
    const cur = activeEditableRef.current;
    if (cur && cur.uid && cur.el) {
      setContentAttr(cur.field, cur.el.innerHTML, cur.uid);
    }
  };

  const restoreRange = () => {
    const r = savedRangeRef.current;
    if (!r) return null;
    const sel = window.getSelection();
    if (!sel) return null;
    sel.removeAllRanges();
    sel.addRange(r);
    return r;
  };

  const wrapSelectionSpan = (cssText: string) => {
    const r = restoreRange();
    if (!r || r.collapsed) return;
    const span = document.createElement('span');
    span.setAttribute('style', cssText);
    const frag = r.extractContents();
    span.appendChild(frag);
    r.insertNode(span);
    const sel = window.getSelection();
    if (sel) {
      const nr = document.createRange();
      nr.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(nr);
      savedRangeRef.current = nr.cloneRange();
    }
    commitActiveEditable();
  };

  const applyFormat = (cmd: 'bold' | 'italic' | 'underline' | 'link' | 'highlight' | 'clear', val?: string) => {
    restoreRange();
    if (cmd === 'link') {
      const url = window.prompt('Enter link URL:', 'https://');
      if (url) document.execCommand('createLink', false, url);
    } else if (cmd === 'highlight') {
      wrapSelectionSpan('background-color:#bbf7d0;padding:0 4px;border-radius:3px;');
      return;
    } else if (cmd === 'clear') {
      document.execCommand('removeFormat', false);
    } else {
      document.execCommand(cmd, false);
    }
    commitActiveEditable();
  };

  const makeNode = (w: WidgetDef): CFBlock => {
    const id = uid();
    return { uid: id, blockName: w.name, attrs: { ...w.defaults, cfId: id }, innerBlocks: [] };
  };

  const addWidget = (w: WidgetDef, forceRoot = false) => {
    const node = makeNode(w);
    if (!forceRoot && selected && isContainer(selected.blockName)) {
      commit((prev) => updateTree(prev, selected.uid, (b) => ({ ...b, innerBlocks: [...b.innerBlocks, node] })));
    } else {
      commit((prev) => [...prev, node]);
    }
    setSelectedId(node.uid);
  };

  const addColumnSection = (cols: number) => {
    const secId = uid();
    const inner = Array.from({ length: cols }, () => {
      const cid = uid();
      return { uid: cid, blockName: 'cheemaforge/container', attrs: { cfId: cid, padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }, innerBlocks: [] };
    });
    const sec: CFBlock = {
      uid: secId,
      blockName: 'cheemaforge/section',
      attrs: { cfId: secId, padding: '40px 24px', backgroundColor: '#ffffff', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '20px' },
      innerBlocks: inner,
    };
    commit((prev) => [...prev, sec]);
    setSelectedId(secId);
  };

  const handleNodeDrop = (e: React.DragEvent, target: CFBlock) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragWidget) {
      const node = makeNode(dragWidget);
      if (isContainer(target.blockName)) {
        commit((prev) => updateTree(prev, target.uid, (b) => ({ ...b, innerBlocks: [...b.innerBlocks, node] })));
      } else {
        commit((prev) => insertBeforeNode(prev, target.uid, node));
      }
      setSelectedId(node.uid);
      setDragWidget(null);
      return;
    }
    if (dragId) {
      commit((prev) => moveBlock(prev, dragId, target.uid));
      setDragId(null);
    }
  };

  const setContentAttr = (key: string, val: any, target = selectedId) => {
    const tNode = target ? findBlock(blocks, target) : null;
    if (tNode?.attrs?.locked && key !== 'locked') return;
    if (!target) return;
    commit((prev) => updateTree(prev, target, (b) => ({ ...b, attrs: { ...b.attrs, [key]: val } })));
  };

const SYSTEM_FONTS = new Set(['system-ui', 'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'inherit', 'initial', 'unset', 'arial', 'helvetica', 'georgia', 'times new roman', 'courier new', 'verdana', 'tahoma', 'trebuchet ms', '-apple-system', 'blinkmacsystemfont', 'segoe ui']);
const ensureEditorFont = (fam: string) => {
    const raw = String(fam || '').trim();
    if (!raw || raw.startsWith('var(')) return;
    const primary = raw.split(',')[0].replace(/['"]/g, '').trim();
    if (!primary || SYSTEM_FONTS.has(primary.toLowerCase())) return;
    const hasSpec = primary.includes(':');
    const cleanName = primary.split(':')[0].replace(/[^a-zA-Z0-9\s-]/g, '').trim();
    if (!cleanName) return;
    const q = hasSpec ? primary.replace(/\s+/g, '+') : `${cleanName.replace(/\s+/g, '+')}:wght@300;400;500;600;700;800`;
    const id = 'cf-gf-' + cleanName.toLowerCase().replace(/\s+/g, '-');
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
      document.head.appendChild(link);
    }
  };
const ensureFontsInTree = (nodes: CFBlock[]) => {
    for (const n of nodes) {
      if (n.attrs?.fontFamily) ensureEditorFont(n.attrs.fontFamily);
      if (n.innerBlocks?.length) ensureFontsInTree(n.innerBlocks);
    }
  };

const copyElement = (id: string) => {
    const n = findBlock(blocks, id);
    if (!n) return;
    localStorage.setItem('cf_clipboard_node', JSON.stringify(n));
    setStatus('Element copied');
  };

  const pasteElement = (afterId?: string | null) => {
    const raw = localStorage.getItem('cf_clipboard_node');
    if (!raw) return setStatus('Clipboard empty');
    try {
      const fresh = cloneNodeWithFreshIds(JSON.parse(raw));
      if (afterId) {
        commit((p) => insertAfterNode(p, afterId, fresh));
      } else {
        commit((p) => [...p, fresh]);
      }
      setSelectedId(fresh.uid);
      setStatus('Element pasted');
    } catch {
      setStatus('Invalid clipboard data');
    }
  };

  const copyStyles = (id: string) => {
    const n = findBlock(blocks, id);
    if (!n) return;
    localStorage.setItem('cf_clipboard_styles', JSON.stringify(extractStyleAttrs(n.attrs)));
    setStatus('Styles copied');
  };

  const pasteStyles = (id: string) => {
    const n = findBlock(blocks, id);
    if (!n || n.attrs?.locked) return;
    const raw = localStorage.getItem('cf_clipboard_styles');
    if (!raw) return setStatus('No copied styles');
    try {
      const styles = JSON.parse(raw);
      commit((p) => updateInTree(p, id, (b) => ({ ...b, attrs: { ...b.attrs, ...styles } })));
      setStatus('Styles pasted');
    } catch {
      setStatus('Invalid style data');
    }
  };

  const toggleHideOnViewport = (id: string, vp: Viewport = viewport) => {
    const k = vp === 'mobile' ? 'hideMobile' : vp === 'tablet' ? 'hideTablet' : 'hideDesktop';
    const n = findBlock(blocks, id);
    if (!n) return;
    commit((p) => updateInTree(p, id, (b) => ({ ...b, attrs: { ...b.attrs, [k]: !b.attrs[k] } })));
  };

  // Check for unsaved crash-recovery draft on load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`cf_autosave_${cfg.postId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.content && Date.now() - (parsed.savedAt || 0) < 86400000) {
          setRecoveryDraft(parsed);
        }
      }
    } catch {}
  }, [cfg.postId]);

  // Autosave working draft every 5s when edits exist
  useEffect(() => {
    if (!blocks.length) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(`cf_autosave_${cfg.postId}`, JSON.stringify({
          savedAt: Date.now(),
          title,
          content: serialize(blocks),
        }));
      } catch {}
    }, 5000);
    return () => window.clearTimeout(t);
  }, [blocks, title, cfg.postId]);

  // Drag handler for detached floating navigator window
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!navDragRef.current) return;
      setNavPos({
        x: Math.max(8, Math.min(window.innerWidth - 270, e.clientX - navDragRef.current.dx)),
        y: Math.max(56, Math.min(window.innerHeight - 120, e.clientY - navDragRef.current.dy)),
      });
    };
    const onUp = () => { navDragRef.current = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const openRevisions = async () => {
    setRevOpen(true);
    try {
      const r = await fetch(`${cfg.restUrl}revisions/${cfg.postId}`, { headers: { 'X-WP-Nonce': cfg.nonce } });
      if (r.ok) {
        const d = await r.json();
        setRevisions(Array.isArray(d.revisions) ? d.revisions : []);
      }
    } catch {}
  };

  const runAudit = () => {
    const issues: { severity: 'warn' | 'info'; msg: string; uid?: string }[] = [];
    let totalNodes = 0;
    let h1Count = 0;
    let lastHeading = 0;
    const walk = (list: CFBlock[]) => {
      list.forEach((b) => {
        totalNodes++;
        if (b.blockName === 'cheemaforge/image' && !(b.attrs.alt || '').trim()) {
          issues.push({ severity: 'warn', msg: 'Image is missing SEO Alt Text', uid: b.uid });
        }
        if (b.blockName === 'cheemaforge/heading') {
          const lvl = Number(String(b.attrs.level || 'h2').replace('h', '')) || 2;
          if (lvl === 1) h1Count++;
          if (lastHeading > 0 && lvl > lastHeading + 1) {
            issues.push({ severity: 'warn', msg: `Heading jumps from H${lastHeading} to H${lvl}`, uid: b.uid });
          }
          lastHeading = lvl;
        }
        if (b.innerBlocks?.length) walk(b.innerBlocks);
      });
    };
    walk(blocks);
    if (h1Count > 1) issues.push({ severity: 'warn', msg: `Page has ${h1Count} H1 headings (recommended: 1 for SEO)` });
    if (totalNodes > 80) issues.push({ severity: 'info', msg: `High DOM complexity (${totalNodes} blocks) — consider simplifying` });
    return { totalNodes, issues };
  };

  useEffect(() => {
    const closeCtx = () => setCtxMenu(null);
    window.addEventListener('click', closeCtx);
    return () => window.removeEventListener('click', closeCtx);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const tag = (e.target as HTMLElement | null)?.tagName || '';
      const editingText = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target as HTMLElement | null)?.isContentEditable;

      if (mod && e.key === '\\\\') { e.preventDefault(); setFocusMode((f) => !f); return; }
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
        setCmdQuery('');
        return;
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setCtxMenu(null);
        return;
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
        return;
      }
      if (editingText || !selectedId) return;

      if (mod && e.shiftKey && e.key.toLowerCase() === 'c') { e.preventDefault(); copyStyles(selectedId); }
      else if (mod && e.shiftKey && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteStyles(selectedId); }
      else if (mod && e.key.toLowerCase() === 'c') { e.preventDefault(); copyElement(selectedId); }
      else if (mod && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteElement(selectedId); }
      else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); commit((p) => duplicateInTree(p, selectedId)); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeBlock(selectedId); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, blocks, viewport, title, hideTitle, pageTemplate]);

  const setStyleAttr = (key: string, val: string) => {
    if (selected?.attrs?.locked) return;
    if (key === 'fontFamily') ensureEditorFont(val);
    if (!selectedId) return;
    commit((prev) =>
      updateTree(prev, selectedId, (b) => {
        if (viewport === 'desktop') return { ...b, attrs: { ...b.attrs, [key]: val } };
        return { ...b, attrs: { ...b.attrs, [viewport]: { ...(b.attrs[viewport] || {}), [key]: val } } };
      })
    );
  };

  const getStyleVal = (b: CFBlock, key: string): string => (viewport === 'desktop' ? b.attrs[key] || '' : b.attrs[viewport]?.[key] ?? '');

  const openMediaLibrary = (targetKey: 'url' | 'backgroundImage' | 'beforeUrl' | 'afterUrl' = 'url') => {
    if (!window.wp?.media || !selectedId) return;
    const frame = window.wp.media({ multiple: false, library: { type: 'image' } });
    frame.on('select', () => {
      const att = frame.state().get('selection').first().toJSON();
      if (targetKey === 'backgroundImage') {
        setStyleAttr('backgroundImage', att.url);
      } else if (targetKey === 'beforeUrl' || targetKey === 'afterUrl') {
        setContentAttr(targetKey, att.url);
      } else {
        commit((prev) => updateTree(prev, selectedId, (b) => ({ ...b, attrs: { ...b.attrs, url: att.url, alt: att.alt || att.title || '' } })));
      }
    });
    frame.open();
  };

  const removeBlock = (id: string) => {
    if (findBlock(blocks, id)?.attrs?.locked) return;
    commit((prev) => updateTree(prev, id, () => null));
    if (selectedId === id) setSelectedId(null);
  };

  const save = async () => {
    setStatus('Saving...');
    const res = await fetch(`${cfg.restUrl}posts/${cfg.postId}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce },
      body: JSON.stringify({ title, hideTitle, pageTemplate, seoTitle, seoDesc, seoCanonical, seoNoindex, content: serialize(blocks) }),
    });
    setStatus(res.ok ? 'Saved' : 'Save failed');
  };

  const saveAsTemplate = async () => {
    const target = selected ? [selected] : blocks;
    if (!target.length) return;
    const name = tplName.trim() || (selected ? `Saved ${selected.blockName.split('/')[1]}` : `${title || 'Page'} Template`);
    const res = await fetch(`${cfg.restUrl}templates`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce },
      body: JSON.stringify({ title: name, content: serialize(target) }),
    });
    if (res.ok) {
      const created = await res.json();
      setTemplates((prev) => [created, ...prev]);
      setTplName('');
      setStatus('Template saved');
    }
  };

  const copyAiJsonPrompt = () => {
    const widgetList = WIDGETS.map((w) => `- ${w.name} (${w.label})`).join('\n');
    const promptText = [
      'You are an Awwwards-level senior UI/UX designer & frontend architect generating an importable JSON layout for the CheemaForge WordPress Page Builder.',
      'Return ONLY valid, raw JSON (no markdown fences, no commentary) matching this exact schema:',
      '{',
      '  "title": "Template Name",',
      '  "blocks": [',
      '    {',
      '      "blockName": "cheemaforge/section",',
      '      "attrs": {',
      '        "padding": "96px 32px",',
      '        "backgroundColor": "#0a0c10",',
      '        "maxWidth": "1280px",',
      '        "mobile": { "padding": "56px 20px" }',
      '      },',
      '      "innerBlocks": [',
      '        {',
      '          "blockName": "cheemaforge/heading",',
      '          "attrs": { "content": "Headline", "level": "h1", "fontSize": "56px", "fontWeight": "800", "lineHeight": "1.05", "letterSpacing": "-1.5px", "color": "#ffffff", "animation": "slide-up" },',
      '          "innerBlocks": []',
      '        }',
      '      ]',
      '    }',
      '  ]',
      '}',
      '',
      'STRICT RULES:',
      '1. Top-level keys MUST be "title" (string) and "blocks" (array). Every block MUST have "blockName", "attrs" (object), and "innerBlocks" (array).',
      '2. LAYOUT-ONLY WRAPPERS: cheemaforge/section and cheemaforge/container NEVER take "content". Put all visible text in cheemaforge/heading (with "level": "h1"-"h6"), cheemaforge/text ("content"), or cheemaforge/button ("text", "url"). Never use cheemaforge/anchor for visible links.',
      '3. FULL-BLEED SECTIONS: cheemaforge/section automatically spans 100% width with its backgroundColor/background, while "maxWidth" centers its innerBlocks.',
      '4. VALID BLOCKS (use ONLY these):',
      widgetList,
      '',
      'SUPPORTED STYLE & LAYOUT ATTRS (put directly in "attrs"):',
      '- Layout & Bento Grids: display ("flex" | "grid" | "block"), flexDirection, flexWrap, justifyContent, alignItems, gridTemplateColumns (e.g. "1.4fr 1fr 1fr" or "repeat(4, 1fr)"), gridColumn (e.g. "span 2"), gridRow (e.g. "span 2"), gap, padding, margin, width, height, minHeight, maxWidth, overflow',
      '- Visuals & Glassmorphism: backgroundColor, background (gradients ok, avoid url() here), color, border, borderRadius, boxShadow, opacity, backdropFilter (e.g. "blur(16px)"), filter, mixBlendMode',
      '- Positioning & Layering: position ("relative" | "absolute" | "sticky"), zIndex, transform',
      '- Typography & Google Fonts: fontFamily (ANY Google Font e.g. "\'Syne\', sans-serif", "\'Instrument Serif\', serif", "\'Plus Jakarta Sans\', sans-serif" — CheemaForge auto-loads them on editor & live site; optionally list "fonts": ["Syne:wght@600;800"] at top-level), fontSize, fontWeight, lineHeight, letterSpacing, fontStyle, textTransform, textDecoration, textAlign',
      '- Images (cheemaforge/image): url, alt, width, height, objectFit ("cover" | "contain"), borderRadius',
      '- Motion & Interactivity: animation ("fade" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "slide-up-big" | "slide-down-big" | "zoom" | "zoom-out" | "zoom-up" | "zoom-down" | "blur-in" | "blur-up" | "flip-x" | "flip-y" | "flip-left" | "flip-right" | "rotate-in" | "rotate-left" | "rotate-right" | "skew-up" | "skew-left" | "clip-reveal" | "clip-left" | "clip-right" | "clip-down" | "clip-circle" | "bounce-in" | "bounce-up" | "elastic-in" | "drop-in" | "swing-in" | "float" | "pulse-soft"), magnetic (true on CTA buttons)',
      '- Responsive Overrides: nest "tablet": { ... } and "mobile": { ... } inside "attrs" (e.g. smaller fontSize, padding, or custom gridTemplateColumns). Multi-column grids auto-stack to 1fr on mobile unless overridden. Also supports hideDesktop, hideTablet, hideMobile (boolean).',
      '- Advanced / Complex UI Escape Hatch: use "customCss" with "selector" for hover states, pseudo-elements, sticky offsets, or complex rules (e.g. "selector{transition:transform .25s ease;}selector:hover{transform:translateY(-4px);}").',
      '',
      'DESIGN QUALITY:',
      '- Build rich, asymmetric editorial/Bento/neo-brutalist layouts with clear typographic hierarchy, generous whitespace, high contrast, and crisp borders/shadows.',
      '- For cheemaforge/marquee, put | where separator icons should appear.',
      '',
      'USER DESIGN REQUEST / ATTACHED IMAGE:',
      '[Describe your page or attach a reference screenshot here]',
    ].join('\n');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => setStatus('AI JSON prompt copied!')).catch(() => setStatus('Copy failed'));
    } else {
      window.prompt('Copy this AI prompt:', promptText);
    }
  };

  const normalizeAiBlocks = (nodes: any[]): any[] =>
    (Array.isArray(nodes) ? nodes : []).map((raw) => {
      const attrs = { ...(raw?.attrs || {}) };
      if (attrs.background && !attrs.backgroundColor) attrs.backgroundColor = attrs.background;
      if (attrs.gridCols && !attrs.gridTemplateColumns) attrs.gridTemplateColumns = attrs.gridCols;
      const inner = normalizeAiBlocks(raw?.innerBlocks || []);
      let blockName = String(raw?.blockName || 'cheemaforge/text');

      // Normalize hallucinated flex/grid wrapper blocks into cheemaforge/container
      if (blockName === 'cheemaforge/flex') {
        blockName = 'cheemaforge/container';
        if (!attrs.display) attrs.display = 'flex';
      } else if (blockName === 'cheemaforge/grid') {
        blockName = 'cheemaforge/container';
        attrs.display = 'grid';
        if (attrs.columns && !attrs.gridTemplateColumns) {
          attrs.gridTemplateColumns = /^\d+$/.test(String(attrs.columns))
            ? `repeat(${attrs.columns}, minmax(0, 1fr))`
            : String(attrs.columns);
        }
        ['tablet', 'mobile'].forEach((vp) => {
          if (attrs[vp]?.columns && !attrs[vp]?.gridTemplateColumns) {
            attrs[vp] = {
              ...attrs[vp],
              gridTemplateColumns: /^\d+$/.test(String(attrs[vp].columns))
                ? `repeat(${attrs[vp].columns}, minmax(0, 1fr))`
                : String(attrs[vp].columns),
            };
          }
        });
      }
      if (blockName === 'cheemaforge/button' && attrs.link && !attrs.url) attrs.url = attrs.link;
      if (blockName === 'cheemaforge/marquee') {
        if (attrs.text && !attrs.content) attrs.content = attrs.text;
        if (attrs.color && !attrs.textColor) attrs.textColor = attrs.color;
      }

      // Convert leaf containers/anchors that hold text into real text/heading blocks
      if ((blockName === 'cheemaforge/container' || blockName === 'cheemaforge/anchor') && !inner.length && typeof attrs.content === 'string' && attrs.content.trim()) {
        const px = parseFloat(String(attrs.fontSize || '0'));
        blockName = blockName === 'cheemaforge/container' && px >= 24 ? 'cheemaforge/heading' : 'cheemaforge/text';
      }
      return { ...raw, blockName, attrs, innerBlocks: inner };
    });

  const importPastedJson = async (mode: 'insert' | 'save') => {
    const cleaned = pasteJson.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    if (!cleaned) return setStatus('Paste JSON first');
    try {
      const parsed = JSON.parse(cleaned);
      const rawBlocks = Array.isArray(parsed) ? parsed : parsed?.blocks;
      if (!Array.isArray(rawBlocks) || !rawBlocks.length) return setStatus('Invalid JSON: missing blocks array');
      const hydrated = hydrate(normalizeAiBlocks(rawBlocks), true);
      if (Array.isArray(parsed?.fonts)) parsed.fonts.forEach((f: any) => ensureEditorFont(String(f || '')));
      ensureFontsInTree(hydrated);
      if (mode === 'insert') {
        commit((prev) => [...prev, ...hydrated]);
        setPasteJson('');
        setStatus(`Inserted ${hydrated.length} block(s) from JSON`);
        return;
      }
      const name = typeof parsed?.title === 'string' && parsed.title.trim() ? parsed.title.trim() : (tplName.trim() || 'AI JSON Template');
      const res = await fetch(`${cfg.restUrl}templates`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce },
        body: JSON.stringify({ title: name, content: serialize(hydrated) }),
      });
      if (res.ok) {
        const created = await res.json();
        setTemplates((prev) => [created, ...prev]);
        setPasteJson('');
        setStatus(`Saved "${name}"`);
      } else {
        setStatus('Save failed');
      }
    } catch {
      setStatus('Invalid JSON syntax');
    }
  };

  const importTemplateFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.blocks)) return setStatus('Invalid JSON');
      const hydrated = hydrate(parsed.blocks, true);
      const name = typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : file.name.replace(/\.json$/i, '');
      const res = await fetch(`${cfg.restUrl}templates`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': cfg.nonce },
        body: JSON.stringify({ title: name, content: serialize(hydrated) }),
      });
      if (res.ok) {
        const created = await res.json();
        setTemplates((prev) => [created, ...prev]);
        setStatus(`Imported "${name}"`);
      }
    } catch {
      setStatus('Import failed');
    }
  };

  const renderNode = (b: CFBlock): React.ReactNode => {
    const isSel = b.uid === selectedId;
    const s = resolveStyle(b.attrs, viewport);
    const shortName = b.blockName.replace('cheemaforge/', '');
    const style: React.CSSProperties = {
      padding: s.padding, margin: s.margin, background: s.backgroundGradient || s.background || s.backgroundColor, color: s.color,
      backgroundImage: s.backgroundImage ? `url(${s.backgroundImage})` : undefined,
      backgroundSize: s.backgroundImage ? (s.backgroundSize || 'cover') : undefined,
      backgroundPosition: s.backgroundImage ? (s.backgroundPosition || 'center') : undefined,
      fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, fontStyle: s.fontStyle, textTransform: s.textTransform, textDecoration: s.textDecoration, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing,
      textAlign: s.textAlign, maxWidth: b.blockName === 'cheemaforge/section' ? undefined : s.maxWidth, width: s.width, height: s.height, minHeight: s.minHeight, display: s.display,
      flexDirection: s.flexDirection, flexWrap: s.flexWrap, justifyContent: s.justifyContent, alignItems: s.alignItems, animationDuration: b.attrs.animation && b.attrs.animDuration ? b.attrs.animDuration : undefined, animationDelay: b.attrs.animation && b.attrs.animDelay ? b.attrs.animDelay : undefined,
      gridTemplateColumns: /^\d+$/.test(String(s.gridTemplateColumns || s.gridCols || '').trim()) ? `repeat(${String(s.gridTemplateColumns || s.gridCols).trim()}, minmax(0, 1fr))` : (s.gridTemplateColumns || s.gridCols), gap: s.gap,
      border: s.border, borderTop: s.borderTop, borderBottom: s.borderBottom, borderLeft: s.borderLeft, borderRight: s.borderRight, marginTop: s.marginTop, marginBottom: s.marginBottom, paddingTop: s.paddingTop, paddingBottom: s.paddingBottom, borderRadius: s.borderRadius, boxShadow: s.boxShadow, opacity: s.opacity, filter: s.filter, mixBlendMode: s.mixBlendMode as any, textShadow: s.textShadow, zIndex: s.zIndex, overflow: s.overflow, position: s.position, transform: s.transform, gridColumn: s.gridColumn, gridRow: s.gridRow, backdropFilter: s.backdropFilter,
    };
    Object.keys(style).forEach((k) => { if ((style as any)[k] === undefined) delete (style as any)[k]; });

    const year = new Date().getFullYear().toString();
    const copyPreview = (b.attrs.template || '').replace('{year}', year).replace('{site}', cfg.siteName || 'Site');
    const menuName = cfg.menus?.find((m) => String(m.id) === String(b.attrs.menuId))?.name || 'Default Menu';

    return (
      <div
        key={b.uid}
        data-cf-uid={b.uid} data-cf-hover={b.blockName === 'cheemaforge/button' ? (b.attrs.hoverEffect || 'lift') : undefined}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={(e) => handleNodeDrop(e, b)}
        className={`cf-node ${isSel ? 'is-selected' : ''} ${isContainer(b.blockName) ? 'is-container' : ''} ${(b.blockName === 'cheemaforge/button' || b.blockName === 'cheemaforge/badge') ? 'is-inline' : ''} ${b.blockName === 'cheemaforge/badge' ? 'is-badge' : ''} ${b.attrs.locked ? 'is-locked' : ''} ${((viewport === 'desktop' && b.attrs.hideDesktop) || (viewport === 'tablet' && b.attrs.hideTablet) || (viewport === 'mobile' && b.attrs.hideMobile)) ? 'is-hidden-vp' : ''} ${b.attrs.animation ? `cf-anim-preview-${b.attrs.animation}` : ''}`}
        style={style}
        onClick={(e) => { e.stopPropagation(); handleSelectNode(b.uid, e.ctrlKey || e.metaKey || e.shiftKey); }} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedId(b.uid); setCtxMenu({ x: Math.min(e.clientX, window.innerWidth - 210), y: Math.min(e.clientY, window.innerHeight - 280), uid: b.uid }); }}
      >
        <div className="cf-handle" onClick={(e) => e.stopPropagation()}>
          <span className="cf-drag-grip" draggable onDragStart={(e) => { e.stopPropagation(); setDragId(b.uid); setDragWidget(null); }} title="Drag to reorder">⋮⋮</span>
          <span className="cf-handle-tag">{shortName}</span>
          <button type="button" title="Move Up" onClick={() => commit((p) => shiftBlock(p, b.uid, -1))}>↑</button>
          <button type="button" title="Move Down" onClick={() => commit((p) => shiftBlock(p, b.uid, 1))}>↓</button>
          <button type="button" title="Duplicate" onClick={() => commit((p) => duplicateInTree(p, b.uid))}>⧉</button>
          <button type="button" title="Delete" onClick={() => removeBlock(b.uid)}>×</button>
        </div>

        {b.blockName === 'cheemaforge/heading' && (
          <h2
            className="cf-editable"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => setContentAttr('content', e.currentTarget.innerHTML, b.uid)}
            dangerouslySetInnerHTML={{ __html: b.attrs.content || '' }}
            style={{ margin: 0 }}
          />
        )}
        {b.blockName === 'cheemaforge/text' && (
          <p
            className="cf-editable"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => setContentAttr('content', e.currentTarget.innerHTML, b.uid)}
            dangerouslySetInnerHTML={{ __html: b.attrs.content || '' }}
            style={{ margin: 0 }}
          />
        )}
        {b.blockName === 'cheemaforge/image' && <img src={b.attrs.url} alt={b.attrs.alt || ''} style={{ maxWidth: '100%', display: 'block', width: s.width, height: s.height, objectFit: s.objectFit as any, borderRadius: s.borderRadius }} />}
        {b.blockName === 'cheemaforge/button' && (
          <span className="cf-btn-preview cf-editable" contentEditable suppressContentEditableWarning onBlur={(e) => setContentAttr('text', e.currentTarget.textContent || '', b.uid)}>
            {b.attrs.text}
          </span>
        )}
        {b.blockName === 'cheemaforge/spacer' && <div className="cf-spacer-preview" style={{ height: b.attrs.height || '40px' }}>Spacer ({b.attrs.height || '40px'})</div>}
        {b.blockName === 'cheemaforge/divider' && <hr style={{ border: 0, borderTop: `1px solid ${b.attrs.lineColor || '#cbd5e1'}`, width: '100%' }} />}
        {b.blockName === 'cheemaforge/icon-box' && (
          <div style={{ padding: 16, border: '1px solid #e2e8f0', borderRadius: 8 }}>
            <h3 className="cf-editable" data-cf-field="title" contentEditable suppressContentEditableWarning onBlur={(e) => setContentAttr('title', e.currentTarget.innerHTML, b.uid)} dangerouslySetInnerHTML={{ __html: b.attrs.title || '' }} style={{ margin: '0 0 6px' }} />
            <p className="cf-editable" contentEditable suppressContentEditableWarning onBlur={(e) => setContentAttr('content', e.currentTarget.innerHTML, b.uid)} dangerouslySetInnerHTML={{ __html: b.attrs.content || '' }} style={{ margin: 0 }} />
          </div>
        )}
        {b.blockName === 'cheemaforge/accordion' && (
          <details open style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
            <summary style={{ fontWeight: 600 }}>{b.attrs.title}</summary>
            <p style={{ margin: '8px 0 0' }}>{b.attrs.content}</p>
          </details>
        )}
        {b.blockName === 'cheemaforge/video' && <div className="cf-placeholder-pill">Video: {b.attrs.url || 'Set URL in Inspector'}</div>}
        {b.blockName === 'cheemaforge/html' && <div dangerouslySetInnerHTML={{ __html: b.attrs.html || '' }} />}
{b.blockName === 'cheemaforge/pricing' && (
          <div style={{ padding: 20, border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <h3 style={{ margin: 0 }}>{b.attrs.title}</h3>
            <div style={{ fontSize: 32, fontWeight: 800, margin: '8px 0' }}>{b.attrs.price}</div>
            <p style={{ whiteSpace: 'pre-line', fontSize: 13 }}>{b.attrs.content}</p>
            <span className="cf-btn-preview" style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', borderRadius: 6, display: 'inline-block' }}>{b.attrs.text}</span>
          </div>
        )}
        {b.blockName === 'cheemaforge/testimonial' && (
          <blockquote style={{ margin: 0, padding: 20, border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <p style={{ margin: '0 0 8px', fontStyle: 'italic' }}>"{b.attrs.content}"</p>
            <strong>{b.attrs.title}</strong>
          </blockquote>
        )}
        {b.blockName === 'cheemaforge/counter' && (
          <div><div style={{ fontSize: 40, fontWeight: 800 }}>{b.attrs.price}</div><div style={{ fontSize: 13, opacity: 0.7 }}>{b.attrs.title}</div></div>
        )}
        {b.blockName === 'cheemaforge/progress' && (
          <div><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}><span>{b.attrs.title}</span><span>{b.attrs.percent || 80}%</span></div><div style={{ height: 8, background: '#e2e8f0', borderRadius: 99, marginTop: 6 }}><div style={{ width: `${b.attrs.percent || 80}%`, height: '100%', background: '#16a34a', borderRadius: 99 }} /></div></div>
        )}
        {b.blockName === 'cheemaforge/cta' && (
          <div style={{ padding: 24, border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <h3 style={{ margin: '0 0 6px' }}>{b.attrs.title}</h3>
            <p style={{ margin: '0 0 12px' }}>{b.attrs.content}</p>
            <span className="cf-btn-preview" style={{ padding: '8px 16px', background: '#16a34a', color: '#fff', borderRadius: 6, display: 'inline-block' }}>{b.attrs.text}</span>
          </div>
        )}
        {b.blockName === 'cheemaforge/social-icons' && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {(Array.isArray(b.attrs.items) ? b.attrs.items : [{ platform: 'twitter', url: '#' }, { platform: 'instagram', url: '#' }, { platform: 'linkedin', url: '#' }]).map((it: any, idx: number) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', border: '1px solid #cbd5e1', color: 'inherit' }}>
                {it.customIcon ? <img src={it.customIcon} alt={it.platform} style={{ width: 18, height: 18, objectFit: 'contain' }} /> : (SOCIAL_ICONS[it.platform]?.svg || SOCIAL_ICONS.website.svg)}
              </span>
            ))}
          </div>
        )}
        {b.blockName === 'cheemaforge/tabs' && <div className="cf-placeholder-pill">Interactive Tabs ({(b.attrs.content || '').split('\n').filter(Boolean).length} tabs)</div>}
        {b.blockName === 'cheemaforge/marquee' && (
          <div
            className={b.attrs.pauseOnHover ? 'cf-marquee cf-marquee-pause' : 'cf-marquee'}
            style={{
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              width: '100%',
              fontSize: b.attrs.fontSize || undefined,
              fontWeight: b.attrs.fontWeight || undefined,
              fontStyle: b.attrs.fontStyle || undefined,
              textTransform: (b.attrs.textTransform || undefined) as any,
              color: b.attrs.textColor || undefined,
              background: b.attrs.bgColor || undefined,
            }}
          >
            {(() => {
              const txt = String(b.attrs.content ?? b.attrs.text ?? 'CREATE FREELY | BUILD WITHOUT LIMITS |');
              const iconUrl = String(b.attrs.iconUrl || '');
              const iconSize = String(b.attrs.iconSize || '18px');
              const itemGap = String(b.attrs.itemGap || '12px');
              const speed = Math.max(3, Math.min(120, Number(b.attrs.speed || 20)));
              const dir = b.attrs.direction === 'right' ? 'reverse' : 'normal';
              const renderItem = (repIdx: number) => {
                if (iconUrl && txt.includes('|')) {
                  const parts = txt.split('|').map((p) => p.trim()).filter(Boolean);
                  return (
                    <span key={repIdx} style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                      {parts.map((part, idx) => (
                        <React.Fragment key={idx}>
                          <span>{part}</span>
                          <img src={iconUrl} alt="" style={{ width: iconSize, height: iconSize, objectFit: 'contain', margin: `0 ${itemGap}`, display: 'inline-block', flexShrink: 0 }} />
                        </React.Fragment>
                      ))}
                    </span>
                  );
                }
                return <span key={repIdx} style={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', paddingRight: itemGap }}>{txt}</span>;
              };
              return (
                <div className="cf-marquee-track" style={{ display: 'inline-flex', flexWrap: 'nowrap', alignItems: 'center', width: 'max-content', animation: `cf-marquee ${speed}s linear infinite ${dir}` }}>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map(renderItem)}
                </div>
              );
            })()}
          </div>
        )}
        {b.blockName === 'cheemaforge/form' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 520 }}>
            {(Array.isArray(b.attrs.fields) ? b.attrs.fields : [{ label: 'Your Name', type: 'text' }, { label: 'Email', type: 'email' }, { label: 'Message', type: 'textarea' }]).map((f: any, i: number) => (
              f.type === 'textarea'
                ? <textarea key={i} readOnly rows={3} placeholder={f.label} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }} />
                : <input key={i} readOnly type={f.type || 'text'} placeholder={f.label} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }} />
            ))}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ padding: '9px 18px', borderRadius: 6, background: b.attrs.btnBg || '#16a34a', color: b.attrs.btnColor || '#fff', fontWeight: 600, fontSize: 13 }}>{b.attrs.text || 'Send Message'}</span>
              {b.attrs.secondaryText && <span style={{ padding: '9px 16px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}>{b.attrs.secondaryText}</span>}
            </div>
          </div>
        )}
        {b.blockName === 'cheemaforge/countdown' && (
          <div><div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.7 }}>{b.attrs.title}</div><div style={{ fontSize: 32, fontWeight: 800 }}>{b.attrs.targetDate || '2026-12-31'}</div></div>
        )}
        {b.blockName === 'cheemaforge/before-after' && (
          <div style={{ ['--pos' as any]: '50%', position: 'relative', overflow: 'hidden', borderRadius: 8, userSelect: 'none' }} onClick={(e) => e.stopPropagation()}>
            <img src={b.attrs.afterUrl} alt="After" style={{ width: '100%', display: 'block' }} />
            <img src={b.attrs.beforeUrl} alt="Before" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', clipPath: 'inset(0 calc(100% - var(--pos)) 0 0)' }} />
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: 'var(--pos)', width: 2, background: '#fff', pointerEvents: 'none' }} />
            <input type="range" min="0" max="100" defaultValue="50" onInput={(e) => (e.currentTarget.parentElement as HTMLElement).style.setProperty('--pos', `${e.currentTarget.value}%`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', margin: 0 }} />
          </div>
        )}
        {b.blockName === 'cheemaforge/alert' && (
          <div style={{ padding: '12px 16px', borderLeft: '4px solid #16a34a', background: '#f8fafc', borderRadius: 6 }}><strong>{b.attrs.title}</strong><div>{b.attrs.content}</div></div>
        )}
{b.blockName === 'cheemaforge/gallery' && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${b.attrs.columns || 3}, minmax(0, 1fr))`, gap: 10 }}>
            {(b.attrs.content || '').split('\n').filter(Boolean).map((u: string, i: number) => (
              <img key={i} src={u.trim()} alt="" style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 6, display: 'block' }} />
            ))}
          </div>
        )}
        {b.blockName === 'cheemaforge/team' && (
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden', textAlign: 'center', background: '#fff' }}>
            <img src={b.attrs.url} alt={b.attrs.title} style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: 12 }}><h3 style={{ margin: '0 0 4px' }}>{b.attrs.title}</h3><p style={{ margin: 0, opacity: 0.7, fontSize: 13 }}>{b.attrs.content}</p></div>
          </div>
        )}
        {b.blockName === 'cheemaforge/map' && (
          b.attrs.title ? (
            <div style={{ position: 'relative', width: '100%' }}>
              <iframe
                title="Map Preview"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(String(b.attrs.title))}&z=${Number(b.attrs.zoom || 14)}&t=${encodeURIComponent(String(b.attrs.mapType || 'm'))}&output=embed`}
                style={{ width: '100%', height: `${Math.max(160, Math.min(900, Number(b.attrs.height || 360)))}px`, border: 0, borderRadius: 8, display: 'block', pointerEvents: 'none' }}
                loading="lazy"
              />
            </div>
          ) : (
            <div className="cf-placeholder-pill">Map Embed — Enter an address or click "Use My Location" in the inspector</div>
          )
        )}
        {b.blockName === 'cheemaforge/rating' && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 18, color: '#f59e0b' }}>
            <span>{'★'.repeat(Math.min(5, Math.max(1, Number(b.attrs.percent || 5))))}{'☆'.repeat(5 - Math.min(5, Math.max(1, Number(b.attrs.percent || 5))))}</span>
            <span style={{ fontSize: 13, color: '#475569' }}>{b.attrs.title}</span>
          </div>
        )}
{b.blockName === 'cheemaforge/highlighted-text' && <h2 style={{ margin: 0 }}>{b.attrs.title} <mark style={{ background: b.attrs.lineColor || '#bbf7d0', padding: '0 6px', borderRadius: 4 }}>{b.attrs.text}</mark> {b.attrs.content}</h2>}
        {b.blockName === 'cheemaforge/icon-list' && <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>{(b.attrs.content || '').split('\n').filter(Boolean).map((l: string, i: number) => <li key={i}>✓ {l}</li>)}</ul>}
        {b.blockName === 'cheemaforge/drop-cap' && <p style={{ margin: 0 }}>{b.attrs.content}</p>}
        {b.blockName === 'cheemaforge/flip-box' && <div className="cf-placeholder-pill">Flip Box — Front: <strong>{b.attrs.title}</strong> | Back: {b.attrs.content}</div>}
        {b.blockName === 'cheemaforge/modal' && <span style={{ display: 'inline-block', padding: '10px 20px', background: '#16a34a', color: '#fff', borderRadius: 6 }}>{b.attrs.text || 'Open Popup'} (Modal)</span>}
        {b.blockName === 'cheemaforge/copy-clipboard' && <div className="cf-placeholder-pill">Copy Clipboard: <code>{b.attrs.content}</code> [{b.attrs.text}]</div>}
        {b.blockName === 'cheemaforge/coupon' && <div className="cf-placeholder-pill">Coupon: <strong>{b.attrs.title}</strong> — {b.attrs.content}</div>}
        {b.blockName === 'cheemaforge/whatsapp-btn' && <span style={{ display: 'inline-block', padding: '10px 20px', background: '#25D366', color: '#fff', borderRadius: 6, fontWeight: 600 }}>{b.attrs.text}</span>}
        {b.blockName === 'cheemaforge/phone-btn' && <span style={{ display: 'inline-block', padding: '10px 20px', background: '#0f172a', color: '#fff', borderRadius: 6, fontWeight: 600 }}>{b.attrs.text}</span>}
        {b.blockName === 'cheemaforge/business-hours' && <div className="cf-placeholder-pill">Business Hours ({(b.attrs.content || '').split('\n').filter(Boolean).length} rows)</div>}
        {['cheemaforge/anchor', 'cheemaforge/shape-divider', 'cheemaforge/breadcrumbs', 'cheemaforge/reading-progress', 'cheemaforge/scroll-top', 'cheemaforge/toc', 'cheemaforge/post-content', 'cheemaforge/featured-image', 'cheemaforge/post-excerpt', 'cheemaforge/post-meta', 'cheemaforge/search-form', 'cheemaforge/archive-title', 'cheemaforge/site-tagline', 'cheemaforge/login-form', 'cheemaforge/wc-product-title', 'cheemaforge/wc-product-price', 'cheemaforge/wc-product-image', 'cheemaforge/wc-cart', 'cheemaforge/wc-checkout', 'cheemaforge/wc-my-account'].includes(b.blockName) && (
          <div className="cf-placeholder-pill">{b.blockName.replace('cheemaforge/', '').toUpperCase()} {b.attrs.title ? `— ${b.attrs.title}` : '(Dynamic Live Output)'}</div>
        )}
{b.blockName === 'cheemaforge/lottie' && (
          <div className="cf-placeholder-pill" style={{ height: b.attrs.height || '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Lottie Animation: {b.attrs.url ? b.attrs.url.split('/').pop() : 'Set Lottie .json URL in Inspector'}
          </div>
        )}
        {b.blockName === 'cheemaforge/hotspot' && (
          <div style={{ position: 'relative', width: '100%' }}>
            <img src={b.attrs.url} alt="Hotspot" style={{ width: '100%', display: 'block', borderRadius: 8 }} />
            {(Array.isArray(b.attrs.spots) ? b.attrs.spots : []).map((s: any, i: number) => (
              <span key={i} title={`${s.title}: ${s.content}`} style={{ position: 'absolute', left: `${s.x ?? 50}%`, top: `${s.y ?? 50}%`, transform: 'translate(-50%, -50%)', width: 26, height: 26, borderRadius: '50%', background: '#16a34a', color: '#fff', border: '2px solid #fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, boxShadow: '0 3px 10px rgba(0,0,0,.3)' }}>+</span>
            ))}
          </div>
        )}
        {b.blockName === 'cheemaforge/qr-code' && (
          <QRPreview text={b.attrs.content || ''} size={Number(b.attrs.size || 180)} fg={b.attrs.fgColor || '#0f172a'} bg={b.attrs.bgColor || '#ffffff'} />
        )}
        {b.blockName === 'cheemaforge/mega-menu' && (
          <div style={{ display: 'inline-block' }}>
            <div style={{ fontWeight: 600, padding: '6px 10px', border: '1px dashed #cbd5e1', borderRadius: 6, display: 'inline-block' }}>{b.attrs.text || 'Solutions ▾'}</div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, (b.attrs.columns || []).length)}, minmax(120px, 1fr))`, gap: 12, marginTop: 6, padding: 12, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff' }}>
              {(Array.isArray(b.attrs.columns) ? b.attrs.columns : []).map((c: any, i: number) => (
                <div key={i}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>{c.heading}</div>
                  {(c.links || '').split('\n').filter(Boolean).map((l: string, j: number) => (
                    <div key={j} style={{ fontSize: 12, padding: '2px 0' }}>{l.split('|')[0]}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
{b.blockName === 'cheemaforge/stamp-badge' && (
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: Number(b.attrs.size || 92), height: Number(b.attrs.size || 92), borderRadius: '50%', background: b.attrs.bgColor || '#fff', color: b.attrs.fgColor || '#0f172a', boxShadow: '0 6px 20px rgba(0,0,0,.15)', position: 'relative' }}>
            <svg viewBox="0 0 100 100" width={Number(b.attrs.size || 92)} height={Number(b.attrs.size || 92)}>
              <defs><path id={`tp-${b.uid}`} d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" /></defs>
              <text fontSize="9.5" fontWeight="700" letterSpacing="1.8" fill="currentColor"><textPath href={`#tp-${b.uid}`}>{b.attrs.content}</textPath></text>
            </svg>
            <span style={{ position: 'absolute', fontSize: 18, fontWeight: 700 }}>{b.attrs.text || '+'}</span>
          </div>
        )}
        {b.blockName === 'cheemaforge/overlay-card' && (
          <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 18, minHeight: b.attrs.height || '320px', backgroundImage: `url(${b.attrs.url})`, backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'flex-end', color: '#fff' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 35%, rgba(0,0,0,0.72) 100%)' }} />
            <div style={{ position: 'relative', zIndex: 2, padding: 20, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
              <div>
                {b.attrs.content && <div style={{ fontSize: 12, opacity: 0.9, marginBottom: 4 }}>{b.attrs.content}</div>}
                <h3 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#fff' }}>{b.attrs.title}</h3>
                {b.attrs.price && <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{b.attrs.price}</div>}
              </div>
              {b.attrs.text && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ padding: '8px 16px', borderRadius: 999, background: '#fff', color: '#0f172a', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>{b.attrs.text}</span>
                  <span style={{ width: 30, height: 30, borderRadius: '50%', background: '#0f172a', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
                </span>
              )}
            </div>
          </div>
        )}
        {b.blockName === 'cheemaforge/arrow-button' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 12, textTransform: 'uppercase' }}>
            <span style={{ padding: '10px 20px', borderRadius: 999, background: b.attrs.btnBg || '#fff', color: b.attrs.btnColor || '#0f172a', border: '1px solid #e2e8f0' }}>{b.attrs.text}</span>
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: b.attrs.circleBg || '#0f172a', color: b.attrs.circleColor || '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>→</span>
          </span>
        )}
        {b.blockName === 'cheemaforge/filter-pills' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(b.attrs.content || '').split('\n').filter(Boolean).map((l: string, i: number) => (
              <span key={i} style={{ padding: '7px 16px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: i === 0 ? '#0f172a' : '#fff', color: i === 0 ? '#fff' : '#0f172a', border: '1px solid #e2e8f0' }}>{l.split('|')[0]}</span>
            ))}
          </div>
        )}
        {b.blockName === 'cheemaforge/header-icons' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 13, fontWeight: 600 }}>🔍 &nbsp; 👤 &nbsp; 🛍️ 0</span>
        )}
{b.blockName === 'cheemaforge/global-widget' && (
          <div className="cf-placeholder-pill" style={{ borderColor: '#3b82f6', background: '#eff6ff', color: '#1e3a8a' }}>
            🌐 Global Widget: <strong>{b.attrs.title || `#${b.attrs.globalId}`}</strong> (Synced across pages)
          </div>
        )}
        {b.blockName === 'cheemaforge/badge' && (
          <span className="cf-badge-preview cf-editable" contentEditable suppressContentEditableWarning onBlur={(e) => setContentAttr('text', e.currentTarget.textContent || '', b.uid)}>{b.attrs.text}</span>
        )}
        {b.blockName === 'cheemaforge/site-logo' && (cfg.logoUrl ? <img src={cfg.logoUrl} alt={cfg.siteName} style={{ maxWidth: '100%' }} /> : <strong>{cfg.siteName || 'Site Logo'}</strong>)}
        {b.blockName === 'cheemaforge/nav-menu' && (() => {
          const m = cfg.menus?.find((x) => String(x.id) === String(b.attrs.menuId)) || cfg.menus?.[0];
          const items = m?.items || [];
          return items.length ? (
            <nav className="cf-live-nav">
              {items.map((it, i) => <span key={i}>{it.title}</span>)}
            </nav>
          ) : (
            <div className="cf-placeholder-pill">WP Menu ({menuName}) — add links in Appearance &gt; Menus</div>
          );
        })()}
        {b.blockName === 'cheemaforge/copyright' && <p style={{ margin: 0 }}>{copyPreview}</p>}
        {b.blockName === 'cheemaforge/post-title' && <h1 style={{ margin: 0 }}>{title || 'Dynamic Post Title'}</h1>}
{b.blockName === 'cheemaforge/wc-product-grid' && <div className="cf-placeholder-pill">WooCommerce Product Grid ({b.attrs.count || 4} products · {b.attrs.columns || 4} cols)</div>}
        {b.blockName === 'cheemaforge/wc-add-to-cart' && <div className="cf-placeholder-pill">WooCommerce Add to Cart (Product ID: {b.attrs.productId || 'Current'})</div>}
        {b.blockName === 'cheemaforge/wc-mini-cart' && <span className="cf-placeholder-pill">Mini Cart (0 · $0.00)</span>}
        {b.blockName === 'cheemaforge/post-grid' && <div className="cf-placeholder-pill">Dynamic Post Grid ({b.attrs.count || 6} posts · {b.attrs.columns || 3} cols)</div>}
        {isContainer(b.blockName) && (
          b.innerBlocks.length ? (b.blockName === 'cheemaforge/section' && s.maxWidth && s.maxWidth !== '100%' ? <div style={{ maxWidth: s.maxWidth, margin: '0 auto', width: '100%' }}>{b.innerBlocks.map(renderNode)}</div> : b.innerBlocks.map(renderNode)) : <div className="cf-drop-empty">Drop any widget here or click a widget on the left</div>
        )}
        {b.blockName === 'cheemaforge/section' && (
          <button
            type="button"
            className="cf-insert-between"
            onClick={(e) => {
              e.stopPropagation();
              const newSec = makeNode(WIDGETS[0]);
              commit((prev) => insertAfterNode(prev, b.uid, newSec));
              setSelectedId(newSec.uid);
            }}
          >+ Add Section Below</button>
        )}
      </div>
    );
  };

  const renderNav = (list: CFBlock[], depth = 0): React.ReactNode =>
    list.map((b) => (
      <div key={b.uid} style={{ paddingLeft: depth * 14 }}>
        <div
          draggable
          onDragStart={(e) => { e.stopPropagation(); setDragId(b.uid); setDragWidget(null); }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleNodeDrop(e, b)}
          className={`cf-nav-item ${b.uid === selectedId ? 'is-selected' : ''}`}
          onClick={() => { setSelectedId(b.uid); document.querySelector(`[data-cf-uid="${b.uid}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
        >
          <span className="cf-nav-label">
            <WidgetIcon name={b.blockName.replace('cheemaforge/', '')} size={13} />
            {b.blockName.replace('cheemaforge/', '')}
          </span>
          <span className="cf-nav-btns">
            <button type="button" onClick={(e) => { e.stopPropagation(); commit((p) => duplicateInTree(p, b.uid)); }}>⧉</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); removeBlock(b.uid); }}>×</button>
          </span>
        </div>
        {b.innerBlocks.length > 0 && renderNav(b.innerBlocks, depth + 1)}
      </div>
    ));

  const filteredWidgets = WIDGETS.filter((w) => (w.cat !== 'WooCommerce' || cfg.wooActive) && w.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="cf-app">
      {rtToolbar && (
        <div className="cf-rt-toolbar" style={{ top: rtToolbar.top, left: rtToolbar.left }} onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== 'SELECT' && (e.target as HTMLElement).tagName !== 'INPUT') e.preventDefault(); }}>
          <button type="button" onClick={() => applyFormat('bold')} title="Bold"><strong>B</strong></button>
          <button type="button" onClick={() => applyFormat('italic')} title="Italic"><em>I</em></button>
          <button type="button" onClick={() => applyFormat('underline')} title="Underline"><u>U</u></button>
          <button type="button" onClick={() => applyFormat('highlight')} title="Highlight">Hi</button>
          <select
            aria-label="Selection Font"
            defaultValue=""
            onChange={(e) => {
              const f = e.target.value;
              if (!f) return;
              ensureEditorFont(f);
              wrapSelectionSpan(`font-family:${f};`);
              e.target.value = '';
            }}
          >
            <option value="">Font…</option>
            <option value="'Playfair Display', serif">Playfair</option>
            <option value="'Inter', sans-serif">Inter</option>
            <option value="'Poppins', sans-serif">Poppins</option>
            <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
            <option value="'Syne', sans-serif">Syne</option>
            <option value="'Merriweather', serif">Merriweather</option>
            <option value="'JetBrains Mono', monospace">Mono</option>
          </select>
          <input
            type="color"
            title="Selection Color"
            defaultValue="#16a34a"
            onChange={(e) => wrapSelectionSpan(`color:${e.target.value};`)}
          />
          <button type="button" onClick={() => applyFormat('link')} title="Add Link">Link</button>
        </div>
      )}

      <header className="cf-topbar">
        <div className="cf-top-left">
          <a className="cf-icon-btn" href={cfg.backUrl} title="Back to WordPress">←</a>
          <div className="cf-logo">CheemaForge</div>
          <span className="cf-mode-pill">{mode}</span>
          <input className="cf-title-input" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Document Title" />
          {mode === 'page' && (
            <>
              <select
                className="cf-layout-select"
                value={pageTemplate}
                onChange={(e) => setPageTemplate(e.target.value)}
                aria-label="Page Layout Mode"
                title="Switch between Theme Default, Full Width, or Blank Canvas"
              >
                <option value="">Theme Default</option>
                <option value="cheemaforge-full-width">Full Width</option>
                <option value="cheemaforge-canvas">Canvas (Blank)</option>
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#a1a1aa', cursor: 'pointer' }}>
                <input type="checkbox" checked={hideTitle} onChange={(e) => setHideTitle(e.target.checked)} /> Hide Title
              </label>
            </>
          )}
        </div>
        <div className="cf-top-center">
          <button type="button" className="cf-icon-btn" disabled={!history.past.length} onClick={undo} title="Undo (Ctrl+Z)">↶</button>
          <button type="button" className="cf-icon-btn" disabled={!history.future.length} onClick={redo} title="Redo (Ctrl+Y)">↷</button>
          <div className="cf-seg">
            {(['desktop', 'tablet', 'mobile'] as const).map((v) => (
              <button key={v} type="button" className={viewport === v ? 'active' : ''} onClick={() => setViewport(v)}>{v}</button>
            ))}
          </div>
        </div>
        <div className="cf-top-right">
          <span className="cf-status">{status}</span>
          {viewUrl && <a className="cf-ghost-btn" href={viewUrl} target="_blank" rel="noreferrer">Preview</a>}
          <button type="button" className="cf-cmd-trigger" onClick={() => setClientSafe((c) => !c)} title="Client-Safe Mode (Content Only)"><span>{clientSafe ? 'Client Mode: ON' : 'Client Mode'}</span></button><button type="button" className="cf-cmd-trigger" onClick={() => setFocusMode((f) => !f)} title="Hide Panels (Ctrl+\\)"><span>{focusMode ? 'Show Panels' : 'Focus'}</span></button><button type="button" className="cf-cmd-trigger" onClick={() => setFloatNav((v) => !v)} title="Detach Navigator Window"><span>{floatNav ? 'Dock Layers' : 'Float Layers'}</span></button><button type="button" className="cf-cmd-trigger" onClick={() => setPageSettingsOpen(true)} title="Page SEO & Custom CSS"><span>Page SEO</span></button><button type="button" className="cf-primary-btn" onClick={save}>Publish</button>
        </div>
      </header>

      <div className={`cf-workspace ${focusMode ? 'is-focus' : ''} ${clientSafe ? 'is-client-safe' : ''}`}>
        <aside className="cf-sidebar cf-left">
          <div className="cf-sidebar-tabs">
            {(['elements', 'navigator', 'templates'] as const).map((t) => (
              <button key={t} type="button" className={leftTab === t ? 'active' : ''} onClick={() => setLeftTab(t)}>{t}</button>
            ))}
          </div>
          <div className="cf-sidebar-body">
            {leftTab === 'elements' && (
              <>
                <input className="cf-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search widgets..." />
                {CATEGORIES.map((cat) => {
                  const items = filteredWidgets.filter((w) => w.cat === cat);
                  if (!items.length) return null;
                  return (
                    <div key={cat} className="cf-cat-group">
                      <div className="cf-cat-title">{cat}</div>
                      <div className="cf-widget-grid">
                        {items.map((w) => (
                          <button key={w.name} type="button" draggable onDragStart={() => { setDragWidget(w); setDragId(null); }} onDragEnd={() => setDragWidget(null)} className="cf-widget-card" onClick={() => addWidget(w)}>
                            <WidgetIcon name={w.key} size={18} />
                            <span>{w.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
            {leftTab === 'navigator' && (<NavigatorTree
                blocks={blocks}
                selectedId={selectedId}
                multiIds={multiIds}
                viewport={viewport}
                collapsed={collapsedNav}
                onToggleCollapse={(id) => setCollapsedNav((c) => ({ ...c, [id]: !c[id] }))}
                onCollapseAll={() => {
                  const next: Record<string, boolean> = {};
                  collectContainerUids(blocks).forEach((id) => { next[id] = true; });
                  setCollapsedNav(next);
                }}
                onExpandAll={() => setCollapsedNav({})}
                onSelect={handleSelectNode}
                onRename={(id, name) => setContentAttr('layerLabel', name, id)}
                onToggleLock={(id) => setContentAttr('locked', !findBlock(blocks, id)?.attrs?.locked, id)}
                onToggleHide={(id) => toggleHideOnViewport(id)}
                onDuplicate={(id) => commit((p) => duplicateInTree(p, id))}
                onDelete={(id) => removeBlock(id)}
                onMove={(src, dst, pos) => commit((p) => moveNodeInTree(p, src, dst, pos))}
              />)}
            {leftTab === 'templates' && (
              <div className="cf-stack">
          <div className="cf-nocode-group" style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 4 }}>AI JSON Prompt</div>
            <div className="cf-muted" style={{ textAlign: 'left', marginBottom: 6 }}>
              Copy this prompt into ChatGPT, Claude, or Gemini with your instructions or a design screenshot, then save the output as <code>.json</code> and click Import.
            </div>
            <button type="button" className="cf-secondary-btn" onClick={copyAiJsonPrompt} style={{ marginBottom: 8 }}>
              Copy AI Prompt
            </button>
            <textarea
              rows={4}
              value={pasteJson}
              onChange={(e) => setPasteJson(e.target.value)}
              placeholder='Paste AI JSON here ({ "title": "...", "blocks": [...] })...'
              style={{ width: '100%', fontFamily: 'monospace', fontSize: 11, marginBottom: 6, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="cf-primary-btn" style={{ flex: 1 }} onClick={() => importPastedJson('insert')}>
                Insert on Page
              </button>
              <button type="button" className="cf-secondary-btn" style={{ flex: 1 }} onClick={() => importPastedJson('save')}>
                Save Template
              </button>
            </div>
          </div>
                <input className="cf-input" value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Template name..." />
                <button type="button" className="cf-primary-btn" onClick={saveAsTemplate}>{selected ? 'Save Selected Block' : 'Save Whole Page'}</button>
                <label className="cf-file-btn">Import JSON Template<input type="file" accept="application/json,.json" onChange={importTemplateFile} hidden /></label>
                <div className="cf-divider" />
                {templates.length ? templates.map((t) => (
                  <div key={t.id} className="cf-nav-item">
                    <span>{t.title}</span>
                    <span className="cf-nav-btns">
                      <button type="button" title="Insert" onClick={() => { commit((p) => [...p, ...hydrate(t.blocks, true)]); setStatus(`Inserted "${t.title}"`); }}>+</button>
                      <button type="button" title="Export" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(t, null, 2)], { type: 'application/json' })); a.download = `${t.title}.json`; a.click(); }}>↓</button>
                      <button type="button" title="Delete" onClick={async () => { const r = await fetch(`${cfg.restUrl}templates/${t.id}`, { method: 'DELETE', credentials: 'same-origin', headers: { 'X-WP-Nonce': cfg.nonce } }); if (r.ok) setTemplates((p) => p.filter((x) => x.id !== t.id)); }}>×</button>
                    </span>
                  </div>
                )) : <p className="cf-muted">No saved templates yet.</p>}
                <div className="cf-divider" />
                <div className="cf-cat-title">Starter Library ({mode === 'header' ? 'Header Templates' : mode === 'footer' ? 'Footer Templates' : 'Sections & Pages'})</div>
                {(() => {
                  const list = STARTERS.filter((st) => (mode === 'header' ? st.cat === 'Headers' : mode === 'footer' ? st.cat === 'Footers' : st.cat === 'Pages'));
                  const groups = ['Hero Sections', 'Features & Bento', 'About & Process', 'Portfolio', 'Pricing', 'Social Proof', 'CTA & Contact', 'Full Pages'];
                  const isPages = mode !== 'header' && mode !== 'footer';
                  const visible = isPages && starterGroup !== 'All' ? list.filter((st) => (st.group || 'Full Pages') === starterGroup) : list;
                  const pickStyle = (a: Record<string, any> = {}): React.CSSProperties => {
                    const keys = ['padding', 'margin', 'marginTop', 'backgroundColor', 'background', 'color', 'border', 'borderRadius', 'display', 'flexDirection', 'flexWrap', 'justifyContent', 'alignItems', 'gap', 'gridTemplateColumns', 'gridColumn', 'maxWidth', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textAlign'];
                    const out: Record<string, any> = { boxSizing: 'border-box' };
                    for (const k of keys) if (a[k] !== undefined && a[k] !== '') out[k] = a[k];
                    return out;
                  };
                  const renderMini = (nodes: any[], prefix = 'm'): React.ReactNode =>
                    (nodes || []).map((n, i) => {
                      const k = `${prefix}-${i}`;
                      const a = n.attrs || {};
                      const st = pickStyle(a);
                      switch (n.blockName) {
                        case 'cheemaforge/section':
                          return <div key={k} style={{ width: '100%', ...st }}>{renderMini(n.innerBlocks, k)}</div>;
                        case 'cheemaforge/container':
                          return <div key={k} style={{ ...(a.maxWidth ? { margin: '0 auto' } : {}), ...st }}>{renderMini(n.innerBlocks, k)}</div>;
                        case 'cheemaforge/heading':
                          return <div key={k} style={{ margin: 0, fontWeight: 700, ...st }} dangerouslySetInnerHTML={{ __html: a.content || '' }} />;
                        case 'cheemaforge/text':
                          return <p key={k} style={{ margin: 0, ...st }} dangerouslySetInnerHTML={{ __html: a.content || '' }} />;
                        case 'cheemaforge/button':
                          return <span key={k} style={{ display: 'inline-block', borderRadius: 6, ...st }}>{a.text || 'Button'}</span>;
                        case 'cheemaforge/badge':
                          return <span key={k} style={{ display: 'inline-block', width: 'fit-content', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, backgroundColor: '#dcfce7', color: '#166534', ...st }}>{a.text || 'Badge'}</span>;
                        case 'cheemaforge/divider':
                          return <hr key={k} style={{ width: '100%', margin: 0, border: 0, borderTop: `1px solid ${a.lineColor || '#e2e8f0'}` }} />;
                        case 'cheemaforge/icon-box':
                          return <div key={k} style={{ padding: 16, border: '1px solid #e2e8f0', borderRadius: 8, ...st }}><div style={{ fontWeight: 700, marginBottom: 6 }}>{a.title}</div><div style={{ fontSize: 14, opacity: 0.85 }}>{a.content}</div></div>;
                        case 'cheemaforge/marquee':
                          return <div key={k} style={{ whiteSpace: 'nowrap', overflow: 'hidden', ...st }}>{a.text || a.content}</div>;
                        case 'cheemaforge/accordion':
                          return <div key={k} style={{ padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff', color: '#0f172a', fontWeight: 600 }}>{a.title}</div>;
                        case 'cheemaforge/site-logo':
                          return <strong key={k} style={{ fontSize: 18, ...st }}>BrandLogo</strong>;
                        case 'cheemaforge/nav-menu':
                          return <div key={k} style={{ display: 'flex', gap: 18, fontSize: 14, ...st }}><span>Home</span><span>About</span><span>Services</span><span>Contact</span></div>;
                        case 'cheemaforge/copyright':
                          return <div key={k} style={{ fontSize: 13, ...st }}>© 2026 Your Site. All rights reserved.</div>;
                        default:
                          return <div key={k} style={{ padding: 12, border: '1px dashed #94a3b8', borderRadius: 8, fontSize: 12, color: '#64748b' }}>{n.blockName}</div>;
                      }
                    });
                  const renderCard = (st: typeof list[number]) => (
                    <div
                      key={st.id}
                      className="cf-starter-card"
                      onMouseEnter={(e) => {
                        ensureFontsInTree(st.blocks);
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoverStarter({ st, top: Math.max(56, Math.min(rect.top, window.innerHeight - 340)) });
                      }}
                      onMouseLeave={() => setHoverStarter(null)}
                    >
                      <div>
                        <span className="cf-mode-pill">{st.group || st.cat}</span>
                        <strong>{st.title}</strong>
                        <p>{st.desc}</p>
                      </div>
                      <button type="button" className="cf-secondary-btn" onClick={() => { setHoverStarter(null); commit((p) => [...p, ...hydrate(st.blocks, true)]); setStatus(`Inserted "${st.title}"`); }}>Insert</button>
                    </div>
                  );
                  return (
                    <>
                      {isPages && (
                        <div className="cf-starter-pills">
                          {['All', ...groups].map((g) => (
                            <button
                              key={g}
                              type="button"
                              className={`cf-starter-pill ${starterGroup === g ? 'is-active' : ''}`}
                              onClick={() => setStarterGroup(g)}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      )}
                      {isPages && starterGroup === 'All'
                        ? groups.map((g) => {
                            const items = list.filter((st) => (st.group || 'Full Pages') === g);
                            return items.length ? (
                              <div key={g} className="cf-starter-group">
                                <div className="cf-starter-group-head">
                                  <span>{g}</span>
                                  <span>{items.length}</span>
                                </div>
                                {items.map(renderCard)}
                              </div>
                            ) : null;
                          })
                        : visible.map(renderCard)}
                      {hoverStarter && (
                        <div className="cf-starter-preview-pop" style={{ top: hoverStarter.top }}>
                          <div className="cf-starter-preview-head">
                            <strong>{hoverStarter.st.title}</strong>
                            <span>{hoverStarter.st.group || hoverStarter.st.cat}</span>
                          </div>
                          <div className="cf-starter-preview-viewport">
                            <div className="cf-starter-preview-stage">
                              {renderMini(hoverStarter.st.blocks)}
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </aside>

        <main className="cf-canvas-stage" onClick={() => setSelectedId(null)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (dragWidget) { addWidget(dragWidget, true); setDragWidget(null); } }}>
          <div className={`cf-canvas cf-live-page vp-${viewport} ${dragWidget ? 'is-dragging-widget' : ''}`}>
            {hfCss && <style>{hfCss}</style>}

            {headerPreview && (
              <div className="cf-hf-region" onClick={(e) => e.stopPropagation()}>
                <div className="cf-hf-overlay">
                  <span>Header: {headerPreview.title}</span>
                  <a href={headerPreview.editUrl}>Edit Header</a>
                </div>
                <div dangerouslySetInnerHTML={{ __html: headerPreview.html }} />
              </div>
            )}

            <div className="cf-page-body">
              {loadError && <div className="cf-error-banner">{loadError}</div>}
              {externalBuilder && <div className="cf-warn-banner">This page was built with <strong>{externalBuilder}</strong>. Editing and publishing here will replace its {externalBuilder} layout with CheemaForge blocks.</div>}
              {blocks.map(renderNode)}
              <div className="cf-preset-bar" onClick={(e) => e.stopPropagation()}>
                <span>Add Layout:</span>
                <button type="button" onClick={() => addColumnSection(1)}>+ 1 Column</button>
                <button type="button" onClick={() => addColumnSection(2)}>+ 2 Columns</button>
                <button type="button" onClick={() => addColumnSection(3)}>+ 3 Columns</button>
              </div>
            </div>

            {footerPreview && (
              <div className="cf-hf-region" onClick={(e) => e.stopPropagation()}>
                <div className="cf-hf-overlay">
                  <span>Footer: {footerPreview.title}</span>
                  <a href={footerPreview.editUrl}>Edit Footer</a>
                </div>
                <div dangerouslySetInnerHTML={{ __html: footerPreview.html }} />
              </div>
            )}
          </div>
        </main>

        <aside className="cf-sidebar cf-right">
          {!selected ? (
            <div className="cf-empty-inspector"><p>Select any element on the canvas to edit its Content, Style, and Advanced settings.</p></div>
          ) : (
            <>
              <div className="cf-insp-header">
                <strong>Edit {selected.blockName.replace('cheemaforge/', '')}</strong>
                <span className="cf-mode-pill">{viewport}</span>
              </div>
              <div className="cf-sidebar-tabs">
                {(['content', 'style', 'advanced'] as const).map((t) => (
                  <button key={t} type="button" className={inspTab === t ? 'active' : ''} onClick={() => setInspTab(t)}>{t}</button>
                ))}
              </div>
              <div className="cf-sidebar-body cf-stack">
                {inspTab === 'content' && (
                  <>
                    {selected.blockName === 'cheemaforge/map' && (
                      <div className="cf-nocode-group">
                        <div className="cf-field">
                          <label>Location / Address or Coordinates</label>
                          <input
                            type="text"
                            value={selected.attrs.title ?? ''}
                            onChange={(e) => setContentAttr('title', e.target.value)}
                            placeholder="e.g. Eiffel Tower, Paris or 40.7128,-74.0060"
                          />
                        </div>
                        <button
                          type="button"
                          className="cf-secondary-btn"
                          style={{ marginBottom: 8 }}
                          onClick={() => {
                            if (!navigator.geolocation) {
                              setStatus('Geolocation not supported by browser');
                              return;
                            }
                            setStatus('Detecting location...');
                            navigator.geolocation.getCurrentPosition(
                              (pos) => {
                                const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
                                setContentAttr('title', coords);
                                setStatus('Location set');
                              },
                              () => setStatus('Location permission denied')
                            );
                          }}
                        >
                          Use My Current Location
                        </button>
                        <div className="cf-two-col">
                          <div className="cf-field">
                            <label>Zoom ({selected.attrs.zoom ?? 14})</label>
                            <input
                              type="range"
                              min={1}
                              max={20}
                              value={selected.attrs.zoom ?? 14}
                              onChange={(e) => setContentAttr('zoom', Number(e.target.value))}
                            />
                          </div>
                          <div className="cf-field">
                            <label>Height (px)</label>
                            <input
                              type="number"
                              min={160}
                              max={900}
                              value={selected.attrs.height ?? 360}
                              onChange={(e) => setContentAttr('height', e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="cf-field">
                          <label>Map Type</label>
                          <select value={selected.attrs.mapType ?? 'm'} onChange={(e) => setContentAttr('mapType', e.target.value)}>
                            <option value="m">Standard Road</option>
                            <option value="k">Satellite</option>
                            <option value="h">Hybrid</option>
                            <option value="p">Terrain</option>
                          </select>
                        </div>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/marquee' && (
                      <div className="cf-nocode-group">
                        <div className="cf-field">
                          <label>Separator Icon (replaces |)</label>
                          <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                            <button
                              type="button"
                              className="cf-secondary-btn"
                              style={{ flex: 1 }}
                              onClick={() => {
                                const wpMedia = (window as any).wp?.media;
                                if (!wpMedia) {
                                  window.alert('WordPress Media Library is not loaded. Paste an image URL below.');
                                  return;
                                }
                                const frame = wpMedia({ library: { type: 'image' }, multiple: false });
                                frame.on('select', () => {
                                  const att = frame.state().get('selection').first()?.toJSON();
                                  if (att?.url) setContentAttr('iconUrl', att.url);
                                });
                                frame.open();
                              }}
                            >
                              {selected.attrs.iconUrl ? 'Change / Upload Icon' : 'Media Library / Upload'}
                            </button>
                            {selected.attrs.iconUrl && (
                              <button type="button" className="cf-ghost-btn" onClick={() => setContentAttr('iconUrl', '')}>Clear</button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={selected.attrs.iconUrl ?? ''}
                            onChange={(e) => setContentAttr('iconUrl', e.target.value)}
                            placeholder="Or paste custom SVG / PNG URL..."
                          />
                        </div>
                        <div className="cf-two-col">
                          <div className="cf-field">
                            <label>Icon Size</label>
                            <input type="text" value={selected.attrs.iconSize ?? '18px'} onChange={(e) => setContentAttr('iconSize', e.target.value)} placeholder="18px" />
                          </div>
                          <div className="cf-field">
                            <label>Item Spacing</label>
                            <input type="text" value={selected.attrs.itemGap ?? '12px'} onChange={(e) => setContentAttr('itemGap', e.target.value)} placeholder="12px" />
                          </div>
                        </div>
                        <div className="cf-two-col">
                          <div className="cf-field">
                            <label>Font Size</label>
                            <input type="text" value={selected.attrs.fontSize ?? ''} onChange={(e) => setContentAttr('fontSize', e.target.value)} placeholder="e.g. 28px, 2rem" />
                          </div>
                          <div className="cf-field">
                            <label>Font Weight</label>
                            <select value={selected.attrs.fontWeight ?? ''} onChange={(e) => setContentAttr('fontWeight', e.target.value)}>
                              <option value="">Default</option>
                              <option value="300">Light (300)</option>
                              <option value="400">Normal (400)</option>
                              <option value="500">Medium (500)</option>
                              <option value="600">SemiBold (600)</option>
                              <option value="700">Bold (700)</option>
                              <option value="800">ExtraBold (800)</option>
                            </select>
                          </div>
                        </div>
                        <div className="cf-two-col">
                          <div className="cf-field">
                            <label>Font Style</label>
                            <select value={selected.attrs.fontStyle ?? 'normal'} onChange={(e) => setContentAttr('fontStyle', e.target.value)}>
                              <option value="normal">Normal</option>
                              <option value="italic">Italic</option>
                            </select>
                          </div>
                          <div className="cf-field">
                            <label>Transform</label>
                            <select value={selected.attrs.textTransform ?? 'none'} onChange={(e) => setContentAttr('textTransform', e.target.value)}>
                              <option value="none">None</option>
                              <option value="uppercase">UPPERCASE</option>
                              <option value="lowercase">lowercase</option>
                              <option value="capitalize">Capitalize</option>
                            </select>
                          </div>
                        </div>
                        <div className="cf-two-col">
                          <div className="cf-field">
                            <label>Speed (seconds)</label>
                            <input type="number" min={3} max={120} value={selected.attrs.speed ?? 20} onChange={(e) => setContentAttr('speed', Number(e.target.value) || 20)} />
                          </div>
                          <div className="cf-field">
                            <label>Direction</label>
                            <select value={selected.attrs.direction || 'left'} onChange={(e) => setContentAttr('direction', e.target.value)}>
                              <option value="left">Left</option>
                              <option value="right">Right</option>
                            </select>
                          </div>
                        </div>
                        <ColorControl label="Text Color" value={selected.attrs.textColor || ''} onChange={(v) => setContentAttr('textColor', v)} />
                        <ColorControl label="Background Color" value={selected.attrs.bgColor || ''} onChange={(v) => setContentAttr('bgColor', v)} />
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!selected.attrs.pauseOnHover} onChange={(e) => setContentAttr('pauseOnHover', e.target.checked)} /> Pause on Hover
                        </label>
                        <div className="cf-muted" style={{ textAlign: 'left' }}>
                          Put <code>|</code> in Text Content where you want the icon.
                        </div>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/featured-image' && (
                      <div className="cf-nocode-group">
                        <div className="cf-field"><label>Image Size</label>
                          <select value={selected.attrs.size || 'large'} onChange={(e) => setContentAttr('size', e.target.value)}>
                            <option value="full">Full Resolution</option>
                            <option value="large">Large</option>
                            <option value="medium_large">Medium Large</option>
                            <option value="medium">Medium</option>
                            <option value="thumbnail">Thumbnail</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Aspect Ratio</label>
                          <input value={selected.attrs.aspectRatio || ''} onChange={(e) => setContentAttr('aspectRatio', e.target.value)} placeholder="e.g. 16/9, 4/3, 1/1, auto" />
                        </div>
                        <div className="cf-field"><label>Object Fit</label>
                          <select value={selected.attrs.objectFit || 'cover'} onChange={(e) => setContentAttr('objectFit', e.target.value)}>
                            <option value="cover">Cover</option>
                            <option value="contain">Contain</option>
                            <option value="fill">Fill</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Fallback Image URL</label>
                          <input value={selected.attrs.fallbackUrl || ''} onChange={(e) => setContentAttr('fallbackUrl', e.target.value)} placeholder="https://..." />
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!selected.attrs.linkToPost} onChange={(e) => setContentAttr('linkToPost', e.target.checked)} /> Link to Post
                        </label>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/social-icons' && (() => {
                      const items: { platform: string; url: string; customIcon?: string }[] = Array.isArray(selected.attrs.items) ? selected.attrs.items : [];
                      const updateItem = (i: number, patch: Record<string, string>) => {
                        const next = items.map((it, idx) => (idx === i ? { ...it, ...patch } : it));
                        setContentAttr('items', next);
                      };
                      const pickIcon = (i: number) => {
                        if (!window.wp?.media) return;
                        const frame = window.wp.media({ multiple: false, library: { type: 'image' } });
                        frame.on('select', () => {
                          const att = frame.state().get('selection').first().toJSON();
                          updateItem(i, { customIcon: att.url });
                        });
                        frame.open();
                      };
                      return (
                        <div className="cf-social-repeater">
                          {items.map((it, i) => (
                            <div key={i} className="cf-social-item">
                              <div className="cf-two-col">
                                <select value={it.platform} onChange={(e) => updateItem(i, { platform: e.target.value })}>
                                  {Object.entries(SOCIAL_ICONS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                                <button type="button" className="cf-danger-btn" onClick={() => setContentAttr('items', items.filter((_, idx) => idx !== i))}>Remove</button>
                              </div>
                              <input value={it.url} onChange={(e) => updateItem(i, { url: e.target.value })} placeholder="https://..." />
                              <div className="cf-two-col">
                                <input value={it.customIcon || ''} onChange={(e) => updateItem(i, { customIcon: e.target.value })} placeholder="Custom icon URL" />
                                <button type="button" className="cf-secondary-btn" onClick={() => pickIcon(i)}>Upload Icon</button>
                              </div>
                            </div>
                          ))}
                          <button type="button" className="cf-secondary-btn" onClick={() => setContentAttr('items', [...items, { platform: 'website', url: 'https://', customIcon: '' }])}>+ Add Social Icon</button>
                        </div>
                      );
                    })()}
                    {selected.blockName === 'cheemaforge/form' && (() => {
                      const fields: { label: string; type: string; required?: boolean }[] = Array.isArray(selected.attrs.fields) ? selected.attrs.fields : [];
                      const upd = (i: number, patch: Record<string, any>) => setContentAttr('fields', fields.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
                      return (
                        <div className="cf-social-repeater">
                          <div className="cf-insp-group">Form Fields</div>
                          {fields.map((f, i) => (
                            <div key={i} className="cf-social-item">
                              <input value={f.label} onChange={(e) => upd(i, { label: e.target.value })} placeholder="Field Label" />
                              <div className="cf-two-col">
                                <select value={f.type} onChange={(e) => upd(i, { type: e.target.value })}>
                                  <option value="text">Text</option><option value="email">Email</option><option value="tel">Phone</option><option value="number">Number</option><option value="textarea">Textarea</option>
                                </select>
                                <button type="button" className="cf-danger-btn" onClick={() => setContentAttr('fields', fields.filter((_, idx) => idx !== i))}>Remove</button>
                              </div>
                            </div>
                          ))}
                          <button type="button" className="cf-secondary-btn" onClick={() => setContentAttr('fields', [...fields, { label: 'New Field', type: 'text', required: false }])}>+ Add Field</button>
                          <div className="cf-insp-group">Submit &amp; Secondary Button</div>
                          <ColorControl label="Button Background" value={selected.attrs.btnBg || '#16a34a'} onChange={(v) => setContentAttr('btnBg', v)} />
                          <ColorControl label="Button Text Color" value={selected.attrs.btnColor || '#ffffff'} onChange={(v) => setContentAttr('btnColor', v)} />
                          <div className="cf-field"><label>Secondary Button Text (optional)</label><input value={selected.attrs.secondaryText || ''} onChange={(e) => setContentAttr('secondaryText', e.target.value)} placeholder="e.g. Cancel / Book Call" /></div>
                          {selected.attrs.secondaryText && <div className="cf-field"><label>Secondary Button URL</label><input list="cf-site-pages" value={selected.attrs.secondaryUrl || '#'} onChange={(e) => setContentAttr('secondaryUrl', e.target.value)} /></div>}
                        </div>
                      );
                    })()}
                    {selected.blockName === 'cheemaforge/countdown' && (
                      <div className="cf-field"><label>Target Date (YYYY-MM-DD)</label><input value={selected.attrs.targetDate || ''} onChange={(e) => setContentAttr('targetDate', e.target.value)} placeholder="2026-12-31" /></div>
                    )}
{selected.blockName === 'cheemaforge/gallery' && (
                      <div className="cf-field"><label>Columns (1-6)</label><input type="number" min="1" max="6" value={selected.attrs.columns || '3'} onChange={(e) => setContentAttr('columns', e.target.value)} /></div>
                    )}
                    {selected.blockName === 'cheemaforge/team' && (
                      <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('url')}>Choose Member Photo</button>
                    )}
                    {selected.blockName === 'cheemaforge/before-after' && (
                      <div className="cf-two-col">
                        <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('beforeUrl')}>Choose Before Image</button>
                        <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('afterUrl')}>Choose After Image</button>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/shape-divider' && (
                      <div className="cf-field">
                        <label>Divider Shape</label>
                        <div className="cf-seg">
                          {(['wave', 'curve', 'tilt'] as const).map((sh) => (
                            <button key={sh} type="button" className={(selected.attrs.shape || 'wave') === sh ? 'active' : ''} onClick={() => setContentAttr('shape', sh)}>{sh}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/lottie' && (
                      <>
                        <div className="cf-two-col">
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11 }}><input type="checkbox" checked={selected.attrs.loop !== false} onChange={(e) => setContentAttr('loop', e.target.checked)} /> Loop</label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11 }}><input type="checkbox" checked={selected.attrs.autoplay !== false} onChange={(e) => setContentAttr('autoplay', e.target.checked)} /> Autoplay</label>
                        </div>
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/hotspot' && (() => {
                      const spots: { x: number; y: number; title: string; content: string }[] = Array.isArray(selected.attrs.spots) ? selected.attrs.spots : [];
                      const upd = (i: number, patch: Record<string, any>) => setContentAttr('spots', spots.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
                      return (
                        <div className="cf-social-repeater">
                          <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('url')}>Choose Hotspot Image</button>
                          <div className="cf-insp-group">Hotspot Pins</div>
                          {spots.map((s, i) => (
                            <div key={i} className="cf-social-item">
                              <input value={s.title} onChange={(e) => upd(i, { title: e.target.value })} placeholder="Pin Title" />
                              <input value={s.content} onChange={(e) => upd(i, { content: e.target.value })} placeholder="Tooltip Description" />
                              <div className="cf-two-col">
                                <input type="number" min="0" max="100" value={s.x} onChange={(e) => upd(i, { x: Number(e.target.value) })} placeholder="X %" />
                                <input type="number" min="0" max="100" value={s.y} onChange={(e) => upd(i, { y: Number(e.target.value) })} placeholder="Y %" />
                              </div>
                              <button type="button" className="cf-danger-btn" onClick={() => setContentAttr('spots', spots.filter((_, idx) => idx !== i))}>Remove Pin</button>
                            </div>
                          ))}
                          <button type="button" className="cf-secondary-btn" onClick={() => setContentAttr('spots', [...spots, { x: 50, y: 50, title: 'New Pin', content: 'Details here' }])}>+ Add Hotspot Pin</button>
                        </div>
                      );
                    })()}
                    {selected.blockName === 'cheemaforge/qr-code' && (
                      <>
                        <div className="cf-field"><label>Size (px)</label><input type="number" min="80" max="512" value={selected.attrs.size || '180'} onChange={(e) => setContentAttr('size', e.target.value)} /></div>
                        <ColorControl label="QR Foreground" value={selected.attrs.fgColor || '#0f172a'} onChange={(v) => setContentAttr('fgColor', v)} />
                        <ColorControl label="QR Background" value={selected.attrs.bgColor || '#ffffff'} onChange={(v) => setContentAttr('bgColor', v)} />
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/mega-menu' && (() => {
                      const cols: { heading: string; links: string }[] = Array.isArray(selected.attrs.columns) ? selected.attrs.columns : [];
                      const upd = (i: number, patch: Record<string, string>) => setContentAttr('columns', cols.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
                      return (
                        <div className="cf-social-repeater">
                          <div className="cf-insp-group">Mega Menu Columns</div>
                          {cols.map((c, i) => (
                            <div key={i} className="cf-social-item">
                              <input value={c.heading} onChange={(e) => upd(i, { heading: e.target.value })} placeholder="Column Heading" />
                              <textarea rows={3} value={c.links} onChange={(e) => upd(i, { links: e.target.value })} placeholder="Label|https://..." />
                              <button type="button" className="cf-danger-btn" onClick={() => setContentAttr('columns', cols.filter((_, idx) => idx !== i))}>Remove Column</button>
                            </div>
                          ))}
                          <button type="button" className="cf-secondary-btn" onClick={() => setContentAttr('columns', [...cols, { heading: 'New Column', links: 'Link 1|#' }])}>+ Add Column</button>
                        </div>
                      );
                    })()}
                    {selected.blockName === 'cheemaforge/overlay-card' && (
                      <>
                        <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('url')}>Choose Card Image</button>
                        <div className="cf-field"><label>Button Link URL</label><input list="cf-site-pages" value={selected.attrs.link || '#'} onChange={(e) => setContentAttr('link', e.target.value)} /></div>
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/stamp-badge' && (
                      <>
                        <div className="cf-field"><label>Diameter (px)</label><input type="number" min="64" max="180" value={selected.attrs.size || '92'} onChange={(e) => setContentAttr('size', e.target.value)} /></div>
                        <ColorControl label="Badge Background" value={selected.attrs.bgColor || '#ffffff'} onChange={(v) => setContentAttr('bgColor', v)} />
                        <ColorControl label="Badge Text Color" value={selected.attrs.fgColor || '#0f172a'} onChange={(v) => setContentAttr('fgColor', v)} />
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11 }}><input type="checkbox" checked={selected.attrs.spin !== false} onChange={(e) => setContentAttr('spin', e.target.checked)} /> Rotate Continuously</label>
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/arrow-button' && (
                      <>
                        <ColorControl label="Pill Background" value={selected.attrs.btnBg || '#ffffff'} onChange={(v) => setContentAttr('btnBg', v)} />
                        <ColorControl label="Pill Text Color" value={selected.attrs.btnColor || '#0f172a'} onChange={(v) => setContentAttr('btnColor', v)} />
                        <ColorControl label="Arrow Circle BG" value={selected.attrs.circleBg || '#0f172a'} onChange={(v) => setContentAttr('circleBg', v)} />
                        <ColorControl label="Arrow Icon Color" value={selected.attrs.circleColor || '#ffffff'} onChange={(v) => setContentAttr('circleColor', v)} />
                      </>
                    )}
                    {'title' in selected.attrs && <div className="cf-field"><label>Title</label><input value={selected.attrs.title || ''} onChange={(e) => setContentAttr('title', e.target.value)} /></div>}
                    {'price' in selected.attrs && <div className="cf-field"><label>Value / Price</label><input value={selected.attrs.price || ''} onChange={(e) => setContentAttr('price', e.target.value)} /></div>}
                    {'percent' in selected.attrs && <div className="cf-field"><label>Percent (0-100)</label><input type="number" min="0" max="100" value={selected.attrs.percent || '80'} onChange={(e) => setContentAttr('percent', e.target.value)} /></div>}
                    {'content' in selected.attrs && <div className="cf-field"><label>Text Content</label><textarea rows={4} value={selected.attrs.content || ''} onChange={(e) => setContentAttr('content', e.target.value)} /></div>}
                    {'html' in selected.attrs && <div className="cf-field"><label>Custom HTML</label><textarea rows={6} value={selected.attrs.html || ''} onChange={(e) => setContentAttr('html', e.target.value)} /></div>}
                    {'text' in selected.attrs && <div className="cf-field"><label>Button Label</label><input value={selected.attrs.text || ''} onChange={(e) => setContentAttr('text', e.target.value)} /></div>}
                    {'height' in selected.attrs && <div className="cf-field"><label>Spacer Height</label><input value={selected.attrs.height || ''} onChange={(e) => setContentAttr('height', e.target.value)} placeholder="40px" /></div>}
                    {'lineColor' in selected.attrs && <ColorControl label="Line Color" value={selected.attrs.lineColor || ''} onChange={(v) => setContentAttr('lineColor', v)} />}
                    {'url' in selected.attrs && (
                      <>
                        <div className="cf-field"><label>URL</label><input list={selected.blockName !== 'cheemaforge/image' ? 'cf-site-pages' : undefined} value={selected.attrs.url || ''} onChange={(e) => setContentAttr('url', e.target.value)} placeholder="Type page name or URL..." /><datalist id="cf-site-pages">{((cfg as any).sitePages || []).map((pg: any) => <option key={pg.id} value={pg.url}>{pg.title} ({pg.type})</option>)}</datalist></div>{selected.blockName === 'cheemaforge/button' && (<div className="cf-field"><label>Hover Animation</label><select value={selected.attrs.hoverEffect || 'lift'} onChange={(e) => setContentAttr('hoverEffect', e.target.value)}><option value="lift">Lift &amp; Shadow</option><option value="scale">Zoom Scale</option><option value="glow">Soft Glow</option><option value="shine">Shine Sweep</option><option value="press">3D Press</option><option value="bounce">Elastic Bounce</option><option value="pulse">Pulse Ring</option><option value="tilt">Playful Tilt</option><option value="skew">Kinetic Skew</option><option value="wobble">Micro Wobble</option><option value="float">Continuous Float</option><option value="slide-right">Nudge Right</option><option value="expand">Letter Expand</option><option value="border-pop">Outline Pop</option><option value="neon">Neon Aura</option><option value="rubber">Rubber Band</option><option value="jello">Jello Jiggle</option><option value="heartbeat">Heartbeat</option><option value="shake">Horizontal Shake</option><option value="flip-x">3D Flip X</option><option value="flip-y">3D Flip Y</option><option value="sink">Soft Sink</option><option value="pill-morph">Pill Morph</option><option value="shadow-hard">Brutalist Shadow</option><option value="spotlight">Spotlight Wash</option><option value="none">None</option></select></div>)}
                                            {(selected.blockName === 'cheemaforge/featured-image' || selected.blockName === 'cheemaforge/featured-image' || selected.blockName === 'cheemaforge/post-featured-image') && (
                      <>
                        <div className="cf-field"><label>Image Size</label>
                          <select value={selected.attrs.size || 'large'} onChange={(e) => setContentAttr('size', e.target.value)}>
                            <option value="full">Full Resolution</option>
                            <option value="large">Large</option>
                            <option value="medium_large">Medium Large</option>
                            <option value="medium">Medium</option>
                            <option value="thumbnail">Thumbnail</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Aspect Ratio</label>
                          <input value={selected.attrs.aspectRatio || ''} onChange={(e) => setContentAttr('aspectRatio', e.target.value)} placeholder="e.g. 16/9, 4/3, 1/1, auto" />
                        </div>
                        <div className="cf-field"><label>Object Fit</label>
                          <select value={selected.attrs.objectFit || 'cover'} onChange={(e) => setContentAttr('objectFit', e.target.value)}>
                            <option value="cover">Cover</option>
                            <option value="contain">Contain</option>
                            <option value="fill">Fill</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Fallback Image URL (if no featured image)</label>
                          <input value={selected.attrs.fallbackUrl || ''} onChange={(e) => setContentAttr('fallbackUrl', e.target.value)} placeholder="https://..." />
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!selected.attrs.linkToPost} onChange={(e) => setContentAttr('linkToPost', e.target.checked)} /> Link to Post
                        </label>
                      </>
                    )}
                    {(selected.blockName === 'cheemaforge/post-title' || selected.blockName === 'cheemaforge/site-title') && (
                      <>
                        <div className="cf-field"><label>HTML Tag</label>
                          <select value={selected.attrs.tag || 'h1'} onChange={(e) => setContentAttr('tag', e.target.value)}>
                            <option value="h1">H1</option>
                            <option value="h2">H2</option>
                            <option value="h3">H3</option>
                            <option value="h4">H4</option>
                            <option value="p">Paragraph</option>
                            <option value="div">Div</option>
                          </select>
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!selected.attrs.link} onChange={(e) => setContentAttr('link', e.target.checked)} /> Link to Post / Home
                        </label>
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/post-excerpt' && (
                      <div className="cf-field"><label>Max Words</label>
                        <input value={selected.attrs.length || '25'} onChange={(e) => setContentAttr('length', e.target.value)} placeholder="25" />
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/site-logo' && (
                      <>
                        <div className="cf-field"><label>Logo Width</label>
                          <input value={selected.attrs.width || '140px'} onChange={(e) => setContentAttr('width', e.target.value)} placeholder="e.g. 140px or 10rem" />
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                          <input type="checkbox" checked={selected.attrs.linkHome !== false} onChange={(e) => setContentAttr('linkHome', e.target.checked)} /> Link to Home
                        </label>
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/global-widget' && (
                      <div className="cf-field">
                        <label>Linked Global Widget</label>
                        <div className="cf-muted" style={{ textAlign: 'left', marginBottom: 6 }}>
                          <strong>{selected.attrs.title || `#${selected.attrs.globalId}`}</strong> — edits to the master update all instances.
                        </div>
                        <a
                          className="cf-secondary-btn"
                          href={`admin.php?cheemaforge_editor=1&post=${selected.attrs.globalId || 0}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Edit Master Widget
                        </a>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/image' && (
                          <>
                            <div className="cf-field"><label>Alt Text (SEO &amp; Accessibility)</label><input value={selected.attrs.alt || ''} onChange={(e) => setContentAttr('alt', e.target.value)} placeholder="Describe this image..." /></div>
                            <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('url')}>Choose from Media Library</button>
                          </>
                        )}
                      </>
                    )}
                    {selected.blockName === 'cheemaforge/nav-menu' && (
                      <div className="cf-field"><label>WordPress Menu</label>
                        <select value={selected.attrs.menuId || ''} onChange={(e) => setContentAttr('menuId', e.target.value)}>
                          <option value="">Default Menu</option>
                          {(cfg.menus || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/copyright' && <div className="cf-field"><label>Template ({'{year}'}, {'{site}'})</label><input value={selected.attrs.template || ''} onChange={(e) => setContentAttr('template', e.target.value)} /></div>}
                    {(selected.blockName === 'cheemaforge/heading' || selected.blockName === 'cheemaforge/post-title') && (
                      <div className="cf-field"><label>HTML Tag</label>
                        <select value={selected.attrs.level || 'h2'} onChange={(e) => setContentAttr('level', e.target.value)}>
                          {['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((h) => <option key={h} value={h}>{h.toUpperCase()}</option>)}
                        </select>
                      </div>
                    )}
{selected.blockName === 'cheemaforge/wc-product-grid' && (
                      <div className="cf-two-col">
                        <div className="cf-field"><label>Products</label><input type="number" min="1" max="24" value={selected.attrs.count || '4'} onChange={(e) => setContentAttr('count', e.target.value)} /></div>
                        <div className="cf-field"><label>Columns</label><input type="number" min="1" max="6" value={selected.attrs.columns || '4'} onChange={(e) => setContentAttr('columns', e.target.value)} /></div>
                      </div>
                    )}
                    {selected.blockName === 'cheemaforge/wc-add-to-cart' && (
                      <div className="cf-field"><label>Product ID (blank = current)</label><input type="number" value={selected.attrs.productId || ''} onChange={(e) => setContentAttr('productId', e.target.value)} placeholder="Auto" /></div>
                    )}
                    {selected.blockName === 'cheemaforge/post-grid' && (
                      <div className="cf-two-col">
                        <div className="cf-field"><label>Posts</label><input type="number" min="1" max="24" value={selected.attrs.count || '6'} onChange={(e) => setContentAttr('count', e.target.value)} /></div>
                        <div className="cf-field"><label>Columns</label><input type="number" min="1" max="6" value={selected.attrs.columns || '3'} onChange={(e) => setContentAttr('columns', e.target.value)} /></div>
                      </div>
                    )}
                    {isContainer(selected.blockName) && (
                      <LayoutPicker
                        display={getStyleVal(selected, 'display')}
                        direction={getStyleVal(selected, 'flexDirection')}
                        cols={getStyleVal(selected, 'gridTemplateColumns')}
                        gap={getStyleVal(selected, 'gap')}
                        justify={getStyleVal(selected, 'justifyContent')}
                        align={getStyleVal(selected, 'alignItems')}
                        onChange={(k, v) => setStyleAttr(k, v)}
                      />
                    )}
                  </>
                )}
                {inspTab === 'style' && (
                  <>
                    <InspSection title="Background" defaultOpen>
                      <ColorControl label="Solid Color" value={getStyleVal(selected, 'backgroundColor')} onChange={(v) => setStyleAttr('backgroundColor', v)} />
                      <GradientBuilder value={getStyleVal(selected, 'backgroundGradient')} onChange={(v) => setStyleAttr('backgroundGradient', v)} />
                      <div className="cf-field">
                        <label>Background Image</label>
                        <div className="cf-two-col">
                          <button type="button" className="cf-secondary-btn" onClick={() => openMediaLibrary('backgroundImage')}>Choose Image</button>
                          {getStyleVal(selected, 'backgroundImage') && <button type="button" className="cf-danger-btn" onClick={() => setStyleAttr('backgroundImage', '')}>Remove</button>}
                        </div>
                      </div>
                      {getStyleVal(selected, 'backgroundImage') && (
                        <div className="cf-two-col">
                          <div className="cf-field"><label>Image Fit</label><select value={getStyleVal(selected, 'backgroundSize') || 'cover'} onChange={(e) => setStyleAttr('backgroundSize', e.target.value)}><option value="cover">Fill (Cover)</option><option value="contain">Fit (Contain)</option><option value="auto">Original</option></select></div>
                          <div className="cf-field"><label>Focal Point</label><select value={getStyleVal(selected, 'backgroundPosition') || 'center'} onChange={(e) => setStyleAttr('backgroundPosition', e.target.value)}><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option></select></div>
                        </div>
                      )}
                    </InspSection>

                    <InspSection title="Typography" defaultOpen>
                      <ColorControl label="Text Color" value={getStyleVal(selected, 'color')} onChange={(v) => setStyleAttr('color', v)} />
                      <div className="cf-field"><label>Font Family</label>
                        <select value={getStyleVal(selected, 'fontFamily')} onChange={(e) => setStyleAttr('fontFamily', e.target.value)}>
                          <option value="">Default Site Font</option>
                          {(cfg.fonts || []).map((f, i) => <option key={i} value={f.value}>{f.label}</option>)}
                          <option value="system-ui, -apple-system, sans-serif">System Sans</option>
                          <option value="Georgia, serif">System Serif</option>
                          <option value="ui-monospace, monospace">System Monospace</option>
                          <option value="'Inter', sans-serif">Inter</option>
                          <option value="'Poppins', sans-serif">Poppins</option>
                          <option value="'Montserrat', sans-serif">Montserrat</option>
                          <option value="'Roboto', sans-serif">Roboto</option>
                          <option value="'Open Sans', sans-serif">Open Sans</option>
                          <option value="'Lato', sans-serif">Lato</option>
                          <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans</option>
                          <option value="'DM Sans', sans-serif">DM Sans</option>
                          <option value="'Outfit', sans-serif">Outfit</option>
                          <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
                          <option value="'Syne', sans-serif">Syne</option>
                          <option value="'Raleway', sans-serif">Raleway</option>
                          <option value="'Oswald', sans-serif">Oswald</option>
                          <option value="'Playfair Display', serif">Playfair Display</option>
                          <option value="'Merriweather', serif">Merriweather</option>
                          <option value="'Lora', serif">Lora</option>
                          <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
                        </select>
                      </div>
                      <RangeControl label="Font Size" value={getStyleVal(selected, 'fontSize')} min={10} max={96} defaultVal={16} onChange={(v) => setStyleAttr('fontSize', v)} />
                      <div className="cf-two-col">
                        <div className="cf-field"><label>Weight</label>
                          <select value={getStyleVal(selected, 'fontWeight')} onChange={(e) => setStyleAttr('fontWeight', e.target.value)}>
                            <option value="">Default</option>
                            <option value="300">Light</option>
                            <option value="400">Regular</option>
                            <option value="500">Medium</option>
                            <option value="600">Semi Bold</option>
                            <option value="700">Bold</option>
                            <option value="800">Extra Bold</option>
                            <option value="900">Black</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Case</label>
                          <select value={getStyleVal(selected, 'textTransform')} onChange={(e) => setStyleAttr('textTransform', e.target.value)}>
                            <option value="">Normal</option>
                            <option value="uppercase">UPPERCASE</option>
                            <option value="capitalize">Capitalize</option>
                            <option value="lowercase">lowercase</option>
                          </select>
                        </div>
                      </div>
                      <div className="cf-field">
                        <label>Style &amp; Alignment</label>
                        <div className="cf-two-col">
                          <div className="cf-seg">
                            <button type="button" className={getStyleVal(selected, 'fontWeight') === '700' ? 'active' : ''} onClick={() => setStyleAttr('fontWeight', getStyleVal(selected, 'fontWeight') === '700' ? '400' : '700')}><strong>B</strong></button>
                            <button type="button" className={getStyleVal(selected, 'fontStyle') === 'italic' ? 'active' : ''} onClick={() => setStyleAttr('fontStyle', getStyleVal(selected, 'fontStyle') === 'italic' ? 'normal' : 'italic')}><em>I</em></button>
                            <button type="button" className={getStyleVal(selected, 'textDecoration') === 'underline' ? 'active' : ''} onClick={() => setStyleAttr('textDecoration', getStyleVal(selected, 'textDecoration') === 'underline' ? 'none' : 'underline')}><u>U</u></button>
                          </div>
                          <div className="cf-seg">
                            {(['left', 'center', 'right'] as const).map((a) => (
                              <button key={a} type="button" className={getStyleVal(selected, 'textAlign') === a ? 'active' : ''} onClick={() => setStyleAttr('textAlign', a)}>{a[0].toUpperCase()}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <RangeControl label="Line Height" value={getStyleVal(selected, 'lineHeight')} min={0.8} max={2.5} step={0.1} unit="" defaultVal={1.5} onChange={(v) => setStyleAttr('lineHeight', v)} />
                      <RangeControl label="Letter Spacing" value={getStyleVal(selected, 'letterSpacing')} min={-4} max={12} step={0.5} defaultVal={0} onChange={(v) => setStyleAttr('letterSpacing', v)} />
                    </InspSection>

                    <InspSection title="Border &amp; Effects">
                      <BorderBuilder value={getStyleVal(selected, 'border')} onChange={(v) => setStyleAttr('border', v)} />
                      <RangeControl label="Corner Roundness" value={getStyleVal(selected, 'borderRadius')} min={0} max={48} defaultVal={0} onChange={(v) => setStyleAttr('borderRadius', v)} />
                      <ShadowPicker value={getStyleVal(selected, 'boxShadow')} onChange={(v) => setStyleAttr('boxShadow', v)} />
                      <RangeControl label="Opacity" value={getStyleVal(selected, 'opacity')} min={0.1} max={1} step={0.05} unit="" defaultVal={1} onChange={(v) => setStyleAttr('opacity', v)} />
                      <RangeControl
                        label="Glass Blur"
                        value={getStyleVal(selected, 'backdropFilter').replace(/[^0-9.]/g, '')}
                        min={0}
                        max={24}
                        defaultVal={0}
                        onChange={(v) => setStyleAttr('backdropFilter', v && v !== '0px' ? `blur(${v})` : '')}
                      />
                    </InspSection>

                    <InspSection title="Hover Effects">
                      <ColorControl label="Hover Text Color" value={selected.attrs.hoverColor || ''} onChange={(v) => setContentAttr('hoverColor', v)} />
                      <ColorControl label="Hover Background" value={selected.attrs.hoverBg || ''} onChange={(v) => setContentAttr('hoverBg', v)} />
                      <RangeControl label="Hover Zoom" value={selected.attrs.hoverScale || ''} min={0.95} max={1.15} step={0.01} unit="" defaultVal={1} onChange={(v) => setContentAttr('hoverScale', v === '1' ? '' : v)} />
                    </InspSection>
                  </>
                )}
                {inspTab === 'advanced' && (
                  <>
                    <InspSection title="Spacing &amp; Size" defaultOpen>
                      <SpacingControl key={`pad-${selected.uid}-${viewport}`} label="Inner Space (Padding)" value={getStyleVal(selected, 'padding')} onChange={(v) => setStyleAttr('padding', v)} />
                      <SpacingControl key={`mar-${selected.uid}-${viewport}`} label="Outer Space (Margin)" value={getStyleVal(selected, 'margin')} onChange={(v) => setStyleAttr('margin', v)} />
                      <div className="cf-field">
                        <label>Container Max Width</label>
                        <select value={getStyleVal(selected, 'maxWidth')} onChange={(e) => setStyleAttr('maxWidth', e.target.value)}>
                          <option value="">Full Width (Auto)</option>
                          <option value="680px">Narrow (680px)</option>
                          <option value="960px">Medium (960px)</option>
                          <option value="1140px">Standard (1140px)</option>
                          <option value="1280px">Wide (1280px)</option>
                        </select>
                      </div>
                      <RangeControl label="Minimum Height" value={getStyleVal(selected, 'minHeight')} min={0} max={700} step={10} defaultVal={0} onChange={(v) => setStyleAttr('minHeight', v === '0px' ? '' : v)} />
                      <div className="cf-two-col">
                        <div className="cf-field"><label>Grid Width</label>
                          <select value={getStyleVal(selected, 'gridColumn')} onChange={(e) => setStyleAttr('gridColumn', e.target.value)}>
                            <option value="">1 Column</option>
                            <option value="span 2">2 Columns</option>
                            <option value="span 3">3 Columns</option>
                            <option value="1 / -1">Full Row</option>
                          </select>
                        </div>
                        <div className="cf-field"><label>Clip Overflow</label>
                          <select value={getStyleVal(selected, 'overflow')} onChange={(e) => setStyleAttr('overflow', e.target.value)}>
                            <option value="">Default</option>
                            <option value="hidden">Clip (Rounded)</option>
                          </select>
                        </div>
                      </div>
                    </InspSection>

                    <InspSection title="Motion &amp; Entrance" defaultOpen>
                      <div className="cf-field">
                        <label>Entrance Animation</label>
                        <select value={selected.attrs.animation || ''} onChange={(e) => { setContentAttr('animation', e.target.value); setAnimPreviewKey((k) => k + 1); }}>
                          <option value="">None</option>
                          <option value="fade">Fade In</option>
                          <option value="slide-up">Slide Up</option>
                          <option value="zoom">Zoom In</option>
                          <option value="clip-reveal">Clip Reveal (Up)</option><option value="letter-reveal">Letter by Letter</option>
                          <option value="slide-down">Slide Down</option>
                          <option value="slide-left">Slide Left</option>
                          <option value="slide-right">Slide Right</option>
                          <option value="slide-up-big">Slide Up (Dramatic)</option>
                          <option value="slide-down-big">Slide Down (Dramatic)</option>
                          <option value="zoom-out">Zoom Out</option>
                          <option value="zoom-up">Zoom + Slide Up</option>
                          <option value="zoom-down">Zoom + Slide Down</option>
                          <option value="blur-in">Blur Reveal</option>
                          <option value="blur-up">Blur + Slide Up</option>
                          <option value="flip-x">3D Flip X</option>
                          <option value="flip-y">3D Flip Y</option>
                          <option value="flip-left">3D Flip Left</option>
                          <option value="flip-right">3D Flip Right</option>
                          <option value="rotate-in">Rotate In</option>
                          <option value="rotate-left">Rotate Left</option>
                          <option value="rotate-right">Rotate Right</option>
                          <option value="skew-up">Skew Up</option>
                          <option value="skew-left">Skew Left</option>
                          <option value="clip-left">Clip Reveal (Left)</option>
                          <option value="clip-right">Clip Reveal (Right)</option>
                          <option value="clip-down">Clip Reveal (Down)</option>
                          <option value="clip-circle">Clip Circle</option>
                          <option value="bounce-in">Bounce In</option>
                          <option value="bounce-up">Bounce Up</option>
                          <option value="elastic-in">Elastic Pop</option>
                          <option value="drop-in">Drop In</option>
                          <option value="swing-in">Swing In</option>
                          <option value="float">Float (Loop)</option>
                          <option value="pulse-soft">Soft Pulse (Loop)</option>
                        </select>
                        {selected.attrs.animation && (
                          <>
                            <div style={{ marginTop: 10 }}>
                              <RangeControl
                                label="Speed (Duration)"
                                value={selected.attrs.animDuration || '650ms'}
                                min={100}
                                max={3000}
                                unit="ms"
                                defaultVal={650}
                                onChange={(v) => setContentAttr('animDuration', v)}
                              />
                              <RangeControl
                                label="Start Delay"
                                value={selected.attrs.animDelay || '0ms'}
                                min={0}
                                max={2000}
                                unit="ms"
                                defaultVal={0}
                                onChange={(v) => setContentAttr('animDelay', v)}
                              />
                            </div>
                            <button type="button" className="cf-secondary-btn" style={{ marginTop: 6 }} onClick={() => {
                              const el = document.querySelector(`[data-cf-uid="${selected.uid}"]`) as HTMLElement | null;
                              if (el) { el.style.animation = 'none'; void el.offsetHeight; el.style.animation = ''; }
                            }}>Replay Animation</button>
                          </>
                        )}
                      </div>
                      <RangeControl
                        label="Tilt / Rotate"
                        value={getStyleVal(selected, 'transform').replace(/[^0-9.-]/g, '')}
                        min={-15}
                        max={15}
                        unit="deg"
                        defaultVal={0}
                        onChange={(v) => setStyleAttr('transform', v && v !== '0deg' ? `rotate(${v})` : '')}
                      />
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 11 }}>
                        <input type="checkbox" checked={!!selected.attrs.magnetic} onChange={(e) => setContentAttr('magnetic', e.target.checked ? '1' : '')} />
                        Magnetic Pointer Follow
                      </label>
                    </InspSection>

                    <InspSection title="Responsive Visibility &amp; Lock">
                      <div className="cf-field"><label>Layer Name (Navigator)</label><input value={selected.attrs.layerLabel || ''} onChange={(e) => setContentAttr('layerLabel', e.target.value)} placeholder="e.g. Hero Banner" /></div>
                      <div className="cf-field"><label>User Visibility</label>
                        <select value={selected.attrs.visibility || ''} onChange={(e) => setContentAttr('visibility', e.target.value)}>
                          <option value="">Everyone</option>
                          <option value="logged_in">Logged-in Users Only</option>
                          <option value="logged_out">Logged-out Visitors Only</option>
                        </select>
                      </div>
<div className="cf-field"><label>Restrict to User Role</label>
                        <select value={selected.attrs.visRole || ''} onChange={(e) => setContentAttr('visRole', e.target.value)}>
                          <option value="">Any Role</option>
                          <option value="administrator">Administrator</option>
                          <option value="editor">Editor</option>
                          <option value="author">Author</option>
                          <option value="subscriber">Subscriber</option>
                          <option value="customer">WooCommerce Customer</option>
                        </select>
                      </div>
                      <div className="cf-two-col">
                        <div className="cf-field"><label>Show From</label><input type="date" value={selected.attrs.visStart || ''} onChange={(e) => setContentAttr('visStart', e.target.value)} /></div>
                        <div className="cf-field"><label>Show Until</label><input type="date" value={selected.attrs.visEnd || ''} onChange={(e) => setContentAttr('visEnd', e.target.value)} /></div>
                      </div>
                      <div className="cf-field"><label>Show Only if URL Contains</label><input value={selected.attrs.visUrl || ''} onChange={(e) => setContentAttr('visUrl', e.target.value)} placeholder="e.g. ?promo=vip" /></div>
                      <div className="cf-two-col">
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer' }}><input type="checkbox" checked={!!selected.attrs.hideDesktop} onChange={(e) => setContentAttr('hideDesktop', e.target.checked)} /> Hide Desktop</label>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer' }}><input type="checkbox" checked={!!selected.attrs.hideTablet} onChange={(e) => setContentAttr('hideTablet', e.target.checked)} /> Hide Tablet</label>
                      </div>
                      <div className="cf-two-col">
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer' }}><input type="checkbox" checked={!!selected.attrs.hideMobile} onChange={(e) => setContentAttr('hideMobile', e.target.checked)} /> Hide Mobile</label>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, cursor: 'pointer', color: selected.attrs.locked ? '#fbbf24' : 'inherit' }}><input type="checkbox" checked={!!selected.attrs.locked} onChange={(e) => setContentAttr('locked', e.target.checked)} /> Lock Element</label>
                      </div>
                    </InspSection>

                    <InspSection title="CSS Filters &amp; Position">
                      <div className="cf-field"><label>Position</label>
                        <select value={getStyleVal(selected, 'position')} onChange={(e) => setStyleAttr('position', e.target.value)}>
                          <option value="">Static (Default)</option>
                          <option value="relative">Relative</option>
                          <option value="absolute">Absolute</option>
                          <option value="sticky">Sticky</option>
                          <option value="fixed">Fixed</option>
                        </select>
                      </div>
                      <RangeControl
                        label="Filter Blur"
                        value={(getStyleVal(selected, 'filter').match(/blur\(([\d.]+)px\)/) || [])[1] || ''}
                        min={0} max={20} defaultVal={0}
                        onChange={(v) => setStyleAttr('filter', v && v !== '0px' ? `blur(${v})` : '')}
                      />
                      <RangeControl
                        label="Grayscale"
                        value={(getStyleVal(selected, 'filter').match(/grayscale\(([\d.]+)%\)/) || [])[1] || ''}
                        min={0} max={100} unit="%" defaultVal={0}
                        onChange={(v) => setStyleAttr('filter', v && v !== '0%' ? `grayscale(${v})` : '')}
                      />
                    </InspSection>

                    <InspSection title="Developer (Optional)">
                      <div className="cf-field"><label>Blend Mode</label>
                        <select value={getStyleVal(selected, 'mixBlendMode')} onChange={(e) => setStyleAttr('mixBlendMode', e.target.value)}>
                          <option value="">Normal</option>
                          <option value="multiply">Multiply</option>
                          <option value="screen">Screen</option>
                          <option value="overlay">Overlay</option>
                          <option value="difference">Difference</option>
                        </select>
                      </div>
                      <div className="cf-field"><label>Text Shadow</label>
                        <select value={getStyleVal(selected, 'textShadow')} onChange={(e) => setStyleAttr('textShadow', e.target.value)}>
                          <option value="">None</option>
                          <option value="0 2px 6px rgba(0,0,0,0.35)">Soft</option>
                          <option value="0 4px 16px rgba(0,0,0,0.55)">Strong</option>
                        </select>
                      </div>
                      <div className="cf-muted" style={{ textAlign: 'left', lineHeight: 1.45 }}>
                        <strong>Dynamic Tags:</strong> Use <code>{'{{post_title}}'}</code>, <code>{'{{post_date}}'}</code>, <code>{'{{post_author}}'}</code>, <code>{'{{site_title}}'}</code>, <code>{'{{year}}'}</code>, or <code>{'{{meta:field_key}}'}</code> in any text.
                      </div>
                      <div className="cf-field"><label>Layer Order (Z-Index)</label><input type="number" value={getStyleVal(selected, 'zIndex')} onChange={(e) => setStyleAttr('zIndex', e.target.value)} placeholder="Auto" /></div>
                      <div className="cf-field"><label>Custom CSS (use <code>selector</code>)</label><textarea rows={3} value={selected.attrs.customCss || ''} onChange={(e) => setContentAttr('customCss', e.target.value)} placeholder="selector { ... }" /></div>
                    </InspSection>

                    <div className="cf-two-col" style={{ marginTop: 4 }}>
                      <button type="button" className="cf-secondary-btn" onClick={() => commit((p) => duplicateInTree(p, selected.uid))}>Duplicate</button>
                      <button type="button" className="cf-danger-btn" onClick={() => removeBlock(selected.uid)}>Delete</button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </aside>
      </div>
{ctxMenu && (() => {
        const target = findBlock(blocks, ctxMenu.uid);
        if (!target) return null;
        return (
          <div className="cf-ctx-menu" style={{ top: ctxMenu.y, left: ctxMenu.x }} onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => { copyElement(ctxMenu.uid); setCtxMenu(null); }}><span>Copy Element</span><kbd>Ctrl+C</kbd></button>
            <button type="button" onClick={() => { pasteElement(ctxMenu.uid); setCtxMenu(null); }}><span>Paste Below</span><kbd>Ctrl+V</kbd></button>
            <div className="cf-ctx-sep" />
            <button type="button" onClick={() => { copyStyles(ctxMenu.uid); setCtxMenu(null); }}><span>Copy Styles</span><kbd>Ctrl+⇧+C</kbd></button>
            <button type="button" onClick={() => { pasteStyles(ctxMenu.uid); setCtxMenu(null); }}><span>Paste Styles</span><kbd>Ctrl+⇧+V</kbd></button>
            <div className="cf-ctx-sep" />
            <button type="button" onClick={() => { commit((p) => duplicateInTree(p, ctxMenu.uid)); setCtxMenu(null); }}><span>Duplicate</span><kbd>Ctrl+D</kbd></button>
            <button type="button" onClick={() => { toggleHideOnViewport(ctxMenu.uid); setCtxMenu(null); }}><span>Toggle Hide ({viewport})</span></button>
            <button type="button" onClick={() => { setContentAttr('locked', !target.attrs?.locked, ctxMenu.uid); setCtxMenu(null); }}><span>{target.attrs?.locked ? 'Unlock Element' : 'Lock Element'}</span></button>
            <div className="cf-ctx-sep" />
            <button type="button" onClick={() => { saveAsGlobalWidget(ctxMenu.uid); setCtxMenu(null); }}><span>Save as Global Widget</span></button>
            <button type="button" onClick={() => { exportElementJson(ctxMenu.uid); setCtxMenu(null); }}><span>Export Element JSON</span></button>
            <button type="button" onClick={() => { setFloatNav(true); setCtxMenu(null); }}><span>Open Floating Layers</span></button>
            <div className="cf-ctx-sep" />
            <button type="button" className="is-danger" onClick={() => { removeBlock(ctxMenu.uid); setCtxMenu(null); }}><span>Delete</span><kbd>Del</kbd></button>
          </div>
        );
      })()}

      {recoveryDraft && (
        <div className="cf-recovery-bar">
          <span>Unsaved local draft found ({new Date(recoveryDraft.savedAt).toLocaleTimeString()}).</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="cf-primary-btn" onClick={() => {
              commit(() => parseBlocks(recoveryDraft.content));
              if (recoveryDraft.title) setTitle(recoveryDraft.title);
              setRecoveryDraft(null);
              setStatus('Recovered draft');
            }}>Restore Draft</button>
            <button type="button" className="cf-ghost-btn" onClick={() => { localStorage.removeItem(`cf_autosave_${cfg.postId}`); setRecoveryDraft(null); }}>Discard</button>
          </div>
        </div>
      )}

      {floatNav && (
        <div className="cf-float-nav" style={{ left: navPos.x, top: navPos.y }}>
          <div
            className="cf-float-nav-head"
            onMouseDown={(e) => { e.preventDefault(); navDragRef.current = { dx: e.clientX - navPos.x, dy: e.clientY - navPos.y }; }}
          >
            <strong>Layers Navigator</strong>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <button type="button" onClick={(e) => { e.stopPropagation(); setFloatNavMin((m) => !m); }} title={floatNavMin ? 'Expand Navigator' : 'Collapse Navigator'}>{floatNavMin ? '▸' : '▾'}</button>
              <button type="button" onClick={() => setFloatNav(false)} title="Close / Dock">×</button>
            </div>
          </div>
          {!floatNavMin && (<div className="cf-float-nav-body">
            <NavigatorTree
                blocks={blocks}
                selectedId={selectedId}
                multiIds={multiIds}
                viewport={viewport}
                collapsed={collapsedNav}
                onToggleCollapse={(id) => setCollapsedNav((c) => ({ ...c, [id]: !c[id] }))}
                onCollapseAll={() => {
                  const next: Record<string, boolean> = {};
                  collectContainerUids(blocks).forEach((id) => { next[id] = true; });
                  setCollapsedNav(next);
                }}
                onExpandAll={() => setCollapsedNav({})}
                onSelect={handleSelectNode}
                onRename={(id, name) => setContentAttr('layerLabel', name, id)}
                onToggleLock={(id) => setContentAttr('locked', !findBlock(blocks, id)?.attrs?.locked, id)}
                onToggleHide={(id) => toggleHideOnViewport(id)}
                onDuplicate={(id) => commit((p) => duplicateInTree(p, id))}
                onDelete={(id) => removeBlock(id)}
                onMove={(src, dst, pos) => commit((p) => moveNodeInTree(p, src, dst, pos))}
              />
          </div>)}
        </div>
      )}

{multiIds.length > 1 && (
        <div className="cf-multi-bar">
          <strong>{multiIds.length} selected</strong>
          <label className="cf-multi-color" title="Set Text Color">A<input type="color" onChange={(e) => batchStyleSelected('color', e.target.value)} /></label>
          <label className="cf-multi-color" title="Set Background Color">BG<input type="color" onChange={(e) => batchStyleSelected('backgroundColor', e.target.value)} /></label>
          <button type="button" className="cf-ghost-btn" onClick={batchToggleLock}>Lock/Unlock</button>
          <button type="button" className="cf-ghost-btn" onClick={batchDuplicateSelected}>Duplicate</button>
          <button type="button" className="cf-danger-btn" style={{ width: 'auto' }} onClick={batchDeleteSelected}>Delete</button>
          <button type="button" className="cf-ghost-btn" onClick={() => setMultiIds([])}>Clear</button>
        </div>
      )}

      {pageSettingsOpen && (
        <div className="cf-cmd-backdrop cf-modal-center" onClick={() => setPageSettingsOpen(false)}>
          <div className="cf-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="cf-modal-head"><strong>Page SEO &amp; Global Widgets</strong><button type="button" onClick={() => setPageSettingsOpen(false)}>×</button></div>
            <div className="cf-modal-body">
              <div className="cf-field"><label>SEO Meta Title</label><input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="Custom browser &amp; Google title (50–60 chars)..." /></div>
              <div className="cf-field"><label>SEO Meta Description</label><textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="150–160 character page summary for Google..." /></div>
              <div className="cf-field"><label>Canonical URL (Optional)</label><input value={seoCanonical} onChange={(e) => setSeoCanonical(e.target.value)} placeholder="https://example.com/canonical-page/" /></div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                <input type="checkbox" checked={seoNoindex} onChange={(e) => setSeoNoindex(e.target.checked)} /> Discourage search engines (noindex)
              </label>
              <div className="cf-divider" />
              
              {globalWidgets.length > 0 && (
                <>
                  <div className="cf-divider" />
                  <div className="cf-field"><label>Saved Global Widgets (Click to Insert)</label></div>
                  {globalWidgets.map((gw) => (
                    <div key={gw.id} className="cf-audit-row">
                      <strong>{gw.title}</strong>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="cf-secondary-btn" style={{ width: 'auto' }} onClick={() => {
                          const id = uid();
                          commit((p) => [...p, { uid: id, blockName: 'cheemaforge/global-widget', attrs: { cfId: id, globalId: gw.id, title: gw.title }, innerBlocks: [] }]);
                          setPageSettingsOpen(false);
                        }}>Insert</button>
                        <a className="cf-ghost-btn" href={gw.editUrl} target="_blank" rel="noreferrer">Edit Master</a>
                      </div>
                    </div>
                  ))}
                </>
              )}
              </div>
            <div className="cf-modal-footer">
              <button type="button" className="cf-ghost-btn" onClick={() => setPageSettingsOpen(false)}>Cancel</button>
              <button type="button" className="cf-primary-btn" onClick={() => { setPageSettingsOpen(false); save(); }}>Save Settings</button>
            </div>
          </div>
        </div>
      )}

      {revOpen && (
        <div className="cf-cmd-backdrop" onClick={() => setRevOpen(false)}>
          <div className="cf-cmd-box" onClick={(e) => e.stopPropagation()}>
            <div className="cf-modal-head"><strong>Revision History</strong><button type="button" onClick={() => setRevOpen(false)}>×</button></div>
            <div className="cf-cmd-list">
              {revisions.length ? revisions.map((r) => (
                <div key={r.id} className="cf-audit-row">
                  <div><strong>{r.date}</strong><div className="cf-muted" style={{ textAlign: 'left' }}>by {r.author}</div></div>
                  <button type="button" className="cf-secondary-btn" style={{ width: 'auto' }} onClick={() => {
                    commit(() => parseBlocks(r.content));
                    setRevOpen(false);
                    setStatus('Revision restored (click Publish to save)');
                  }}>Restore</button>
                </div>
              )) : <div className="cf-muted" style={{ padding: 20 }}>No saved WordPress revisions yet. Click Publish to create one.</div>}
            </div>
          </div>
        </div>
      )}

      {auditOpen && (() => {
        const res = runAudit();
        return (
          <div className="cf-cmd-backdrop" onClick={() => setAuditOpen(false)}>
            <div className="cf-cmd-box" onClick={(e) => e.stopPropagation()}>
              <div className="cf-modal-head"><strong>SEO, Accessibility &amp; Performance Audit</strong><button type="button" onClick={() => setAuditOpen(false)}>×</button></div>
              <div className="cf-cmd-list" style={{ padding: 12 }}>
                <div className="cf-muted" style={{ textAlign: 'left', marginBottom: 8 }}>Total elements on page: <strong>{res.totalNodes}</strong></div>
                {res.issues.length ? res.issues.map((it, i) => (
                  <button key={i} type="button" className="cf-cmd-item" onClick={() => {
                    if (it.uid) {
                      setSelectedId(it.uid);
                      document.querySelector(`[data-cf-uid="${it.uid}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    setAuditOpen(false);
                  }}>
                    <span>{it.severity === 'warn' ? '⚠ ' : 'ℹ '}{it.msg}</span>
                    {it.uid && <span>Inspect →</span>}
                  </button>
                )) : <div style={{ color: '#4ade80', padding: 12, fontSize: 12.5 }}>✓ No accessibility, heading hierarchy, or DOM bloat issues found.</div>}
              </div>
            </div>
          </div>
        );
      })()}

      {cmdOpen && (() => {
        const q = cmdQuery.trim().toLowerCase();
        const actions: { label: string; meta: string; run: () => void }[] = [
          { label: 'Save / Publish Page', meta: 'Ctrl+S', run: () => save() },
          { label: 'Switch to Desktop View', meta: 'Viewport', run: () => setViewport('desktop') },
          { label: 'Switch to Tablet View', meta: 'Viewport', run: () => setViewport('tablet') },
          { label: 'Switch to Mobile View', meta: 'Viewport', run: () => setViewport('mobile') },
          { label: 'Paste Element from Clipboard', meta: 'Ctrl+V', run: () => pasteElement(selectedId) },
          ...WIDGETS.map((w) => ({
            label: `Add ${w.label}`,
            meta: w.cat,
            run: () => addWidget(w),
          })),
        ].filter((a) => !q || a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q));
        return (
          <div className="cf-cmd-backdrop" onClick={() => setCmdOpen(false)}>
            <div className="cf-cmd-box" onClick={(e) => e.stopPropagation()}>
              <input
                className="cf-cmd-input"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Type a command or widget name (e.g. Heading, Pricing, Save)..."
              />
              <div className="cf-cmd-list">
                {actions.slice(0, 14).map((a, i) => (
                  <button key={i} type="button" className="cf-cmd-item" onClick={() => { a.run(); setCmdOpen(false); }}>
                    <strong>{a.label}</strong>
                    <span>{a.meta}</span>
                  </button>
                ))}
                {!actions.length && <div className="cf-muted" style={{ padding: 16 }}>No matching commands</div>}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
const el = document.getElementById('cheemaforge-root');
if (el) createRoot(el).render(<App />);
import React, { useState } from 'react';
import {
  ChevronDown, ChevronRight, Lock, Unlock, Eye, EyeOff, Copy, Trash2, Box, GripVertical
} from 'lucide-react';
import { LUCIDE_MAP } from './widgets';

export interface NavBlock {
  uid: string;
  blockName: string;
  attrs: Record<string, any>;
  innerBlocks: NavBlock[];
}

const isContainerBlock = (name: string) =>
  name === 'cheemaforge/section' || name === 'cheemaforge/container';

function containsUid(node: NavBlock, targetUid: string): boolean {
  if (node.uid === targetUid) return true;
  return (node.innerBlocks || []).some((c) => containsUid(c, targetUid));
}

function removeFromTree(list: NavBlock[], uid: string): { removed: NavBlock | null; tree: NavBlock[] } {
  let removed: NavBlock | null = null;
  const walk = (arr: NavBlock[]): NavBlock[] => {
    const out: NavBlock[] = [];
    for (const item of arr) {
      if (item.uid === uid) {
        removed = item;
        continue;
      }
      out.push({ ...item, innerBlocks: walk(item.innerBlocks || []) });
    }
    return out;
  };
  const tree = walk(list);
  return { removed, tree };
}

export function moveNodeInTree(
  list: NavBlock[],
  sourceUid: string,
  targetUid: string,
  pos: 'before' | 'after' | 'inside'
): NavBlock[] {
  if (sourceUid === targetUid) return list;
  const { removed, tree } = removeFromTree(list, sourceUid);
  if (!removed || containsUid(removed, targetUid)) return list;

  const insert = (arr: NavBlock[]): NavBlock[] => {
    const out: NavBlock[] = [];
    for (const item of arr) {
      if (item.uid === targetUid) {
        if (pos === 'before') {
          out.push(removed!, item);
        } else if (pos === 'after') {
          out.push(item, removed!);
        } else {
          out.push({ ...item, innerBlocks: [...(item.innerBlocks || []), removed!] });
        }
      } else {
        out.push({ ...item, innerBlocks: insert(item.innerBlocks || []) });
      }
    }
    return out;
  };
  return insert(tree);
}

export function collectContainerUids(list: NavBlock[]): string[] {
  const ids: string[] = [];
  const walk = (arr: NavBlock[]) => {
    arr.forEach((b) => {
      if (b.innerBlocks?.length || isContainerBlock(b.blockName)) ids.push(b.uid);
      if (b.innerBlocks?.length) walk(b.innerBlocks);
    });
  };
  walk(list);
  return ids;
}

export function NavigatorTree({
  blocks,
  selectedId,
  multiIds,
  viewport,
  collapsed,
  onToggleCollapse,
  onCollapseAll,
  onExpandAll,
  onSelect,
  onRename,
  onToggleLock,
  onToggleHide,
  onDuplicate,
  onDelete,
  onMove,
}: {
  blocks: NavBlock[];
  selectedId: string | null;
  multiIds: string[];
  viewport: 'desktop' | 'tablet' | 'mobile';
  collapsed: Record<string, boolean>;
  onToggleCollapse: (uid: string) => void;
  onCollapseAll: () => void;
  onExpandAll: () => void;
  onSelect: (uid: string, multi: boolean) => void;
  onRename: (uid: string, name: string) => void;
  onToggleLock: (uid: string) => void;
  onToggleHide: (uid: string) => void;
  onDuplicate: (uid: string) => void;
  onDelete: (uid: string) => void;
  onMove: (sourceUid: string, targetUid: string, pos: 'before' | 'after' | 'inside') => void;
}) {
  const [dragUid, setDragUid] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{ uid: string; pos: 'before' | 'after' | 'inside' } | null>(null);
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const isHiddenOnVp = (b: NavBlock) =>
    (viewport === 'desktop' && !!b.attrs?.hideDesktop) ||
    (viewport === 'tablet' && !!b.attrs?.hideTablet) ||
    (viewport === 'mobile' && !!b.attrs?.hideMobile);

  const renderList = (list: NavBlock[], depth = 0): React.ReactNode =>
    list.map((b) => {
      const hasKids = (b.innerBlocks?.length || 0) > 0;
      const canExpand = hasKids || isContainerBlock(b.blockName);
      const isCollapsed = !!collapsed[b.uid];
      const isSelected = selectedId === b.uid || multiIds.includes(b.uid);
      const locked = !!b.attrs?.locked;
      const hidden = isHiddenOnVp(b);
      const key = b.blockName.replace('cheemaforge/', '');
      const IconComp = LUCIDE_MAP[key] || Box;
      const displayLabel = b.attrs?.layerLabel || (key === 'global-widget' ? `Global: ${b.attrs?.title || 'Widget'}` : key);
      const hintClass =
        dropHint?.uid === b.uid ? `cf-drop-${dropHint.pos}` : '';

      return (
        <React.Fragment key={b.uid}>
          <div
            className={`cf-nav-item ${isSelected ? 'is-selected' : ''} ${hidden ? 'is-muted-layer' : ''} ${hintClass}`}
            style={{ paddingLeft: 6 + depth * 14 }}
            draggable={!locked && editingUid !== b.uid}
            onDragStart={(e) => {
              e.stopPropagation();
              setDragUid(b.uid);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              if (!dragUid || dragUid === b.uid) return;
              e.preventDefault();
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientY - rect.top) / rect.height;
              const pos: 'before' | 'after' | 'inside' =
                isContainerBlock(b.blockName) && ratio > 0.28 && ratio < 0.72
                  ? 'inside'
                  : ratio < 0.5
                  ? 'before'
                  : 'after';
              setDropHint({ uid: b.uid, pos });
            }}
            onDragLeave={() => setDropHint(null)}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (dragUid && dropHint) {
                onMove(dragUid, dropHint.uid, dropHint.pos);
              }
              setDragUid(null);
              setDropHint(null);
            }}
            onDragEnd={() => {
              setDragUid(null);
              setDropHint(null);
            }}
            onClick={(e) => {
              onSelect(b.uid, e.ctrlKey || e.metaKey || e.shiftKey);
              document.querySelector(`[data-cf-uid="${b.uid}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditingUid(b.uid);
              setDraftName(b.attrs?.layerLabel || '');
            }}
          >
            <div className="cf-nav-left">
              {canExpand ? (
                <button
                  type="button"
                  className="cf-nav-chev"
                  onClick={(e) => { e.stopPropagation(); onToggleCollapse(b.uid); }}
                  title={isCollapsed ? 'Expand' : 'Collapse'}
                >
                  {isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
                </button>
              ) : (
                <span className="cf-nav-chev-spacer" />
              )}
              <GripVertical size={11} className="cf-nav-grip" />
              <IconComp size={12} />
              {editingUid === b.uid ? (
                <input
                  className="cf-nav-rename"
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onBlur={() => { onRename(b.uid, draftName.trim()); setEditingUid(null); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { onRename(b.uid, draftName.trim()); setEditingUid(null); }
                    if (e.key === 'Escape') setEditingUid(null);
                  }}
                />
              ) : (
                <span className="cf-nav-name" title="Double-click to rename">{displayLabel}</span>
              )}
              {hasKids && isCollapsed && <span className="cf-nav-count">{b.innerBlocks.length}</span>}
            </div>

            <div className="cf-nav-actions" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => onToggleHide(b.uid)} title={hidden ? `Show on ${viewport}` : `Hide on ${viewport}`}>
                {hidden ? <EyeOff size={11} /> : <Eye size={11} />}
              </button>
              <button type="button" onClick={() => onToggleLock(b.uid)} title={locked ? 'Unlock' : 'Lock'} className={locked ? 'is-active-warn' : ''}>
                {locked ? <Lock size={11} /> : <Unlock size={11} />}
              </button>
              <button type="button" onClick={() => onDuplicate(b.uid)} title="Duplicate">
                <Copy size={11} />
              </button>
              <button type="button" onClick={() => onDelete(b.uid)} title="Delete" className="is-del">
                <Trash2 size={11} />
              </button>
            </div>
          </div>

          {hasKids && !isCollapsed && renderList(b.innerBlocks, depth + 1)}
        </React.Fragment>
      );
    });

  const containerIds = collectContainerUids(blocks);
  const allCollapsed = containerIds.length > 0 && containerIds.every((id) => !!collapsed[id]);

  return (
    <div className="cf-nav-wrap">
      <div className="cf-nav-toolbar">
        <span className="cf-muted">Double-click rename · Drag reorder</span>
        {containerIds.length > 0 && (
          <button
            type="button"
            className="cf-mini-btn"
            onClick={allCollapsed ? onExpandAll : onCollapseAll}
          >
            {allCollapsed ? 'Expand All' : 'Collapse All'}
          </button>
        )}
      </div>
      {blocks.length ? renderList(blocks) : <div className="cf-muted" style={{ padding: 14 }}>No elements on page yet</div>}
    </div>
  );
}
import { useRef, useState, useCallback } from 'react';

/**
 * useDragReorder
 *
 * Provides drag-and-drop AND touch-based reordering for a list.
 * Returns props to spread onto each list item.
 *
 * Usage:
 *   const { getDragProps, dragOverId } = useDragReorder(items, setItems);
 *   <li {...getDragProps(item.id)} ...>
 */
export default function useDragReorder(items, setItems) {
  // Which item is currently being dragged
  const dragId   = useRef(null);
  // Which item the dragged item is hovering over
  const [dragOverId, setDragOverId] = useState(null);

  // ── Reorder helper ─────────────────────────────────────────
  const reorder = useCallback((fromId, toId) => {
    if (fromId === toId) return;
    setItems(prev => {
      const arr    = [...prev];
      const fromIdx = arr.findIndex(i => i.id === fromId);
      const toIdx   = arr.findIndex(i => i.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      return arr;
    });
  }, [setItems]);

  // ── Touch drag state ───────────────────────────────────────
  const touchState = useRef({
    active: false,
    id: null,
    startY: 0,
    clone: null,
    itemHeight: 0,
  });

  // ── HTML5 Drag handlers ────────────────────────────────────
  function onDragStart(e, id) {
    dragId.current = id;
    // Make the ghost image slightly transparent
    e.dataTransfer.effectAllowed = 'move';
    // Delay so the drag image captures the normal (not yet styled) element
    requestAnimationFrame(() => setDragOverId(id));
  }

  function onDragEnter(e, id) {
    e.preventDefault();
    if (id !== dragId.current) setDragOverId(id);
  }

  function onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function onDrop(e, id) {
    e.preventDefault();
    reorder(dragId.current, id);
    dragId.current = null;
    setDragOverId(null);
  }

  function onDragEnd() {
    dragId.current = null;
    setDragOverId(null);
  }

  // ── Touch handlers ─────────────────────────────────────────
  function onTouchStart(e, id) {
    const touch = e.touches[0];
    const el    = e.currentTarget;
    const rect  = el.getBoundingClientRect();

    // Create a floating clone that follows the finger
    const clone = el.cloneNode(true);
    clone.style.cssText = `
      position: fixed;
      top: ${rect.top}px;
      left: ${rect.left}px;
      width: ${rect.width}px;
      opacity: 0.85;
      pointer-events: none;
      z-index: 9999;
      border-radius: 14px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      transition: none;
      background: var(--surface-2);
      border: 1.5px solid var(--accent);
    `;
    document.body.appendChild(clone);

    touchState.current = {
      active: true,
      id,
      startY: touch.clientY,
      offsetY: touch.clientY - rect.top,
      clone,
      itemHeight: rect.height + 10, // height + gap
    };

    dragId.current = id;
    setDragOverId(id);
  }

  function onTouchMove(e) {
    const ts = touchState.current;
    if (!ts.active) return;
    e.preventDefault();

    const touch = e.touches[0];
    const clone = ts.clone;

    // Move the clone with the finger
    clone.style.top = `${touch.clientY - ts.offsetY}px`;

    // Find which item the finger is over by hit-testing
    clone.style.display = 'none';
    const elBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    clone.style.display = '';

    // Walk up to find a list item with a data-id attribute
    const li = elBelow?.closest('[data-drag-id]');
    if (li) {
      const overId = li.getAttribute('data-drag-id');
      if (overId && overId !== dragId.current) {
        setDragOverId(overId);
        reorder(dragId.current, overId);
        dragId.current = overId;
      }
    }
  }

  function onTouchEnd() {
    const ts = touchState.current;
    if (!ts.active) return;

    ts.clone?.remove();
    touchState.current = { active: false };
    dragId.current = null;
    setDragOverId(null);
  }

  // ── getDragProps ────────────────────────────────────────────
  function getDragProps(id) {
    return {
      'data-drag-id': id,
      draggable: true,
      onDragStart:  e => onDragStart(e, id),
      onDragEnter:  e => onDragEnter(e, id),
      onDragOver:   e => onDragOver(e),
      onDrop:       e => onDrop(e, id),
      onDragEnd:    e => onDragEnd(e),
      onTouchStart: e => onTouchStart(e, id),
      onTouchMove:  e => onTouchMove(e),
      onTouchEnd:   e => onTouchEnd(e),
    };
  }

  return { getDragProps, dragOverId, draggingId: dragId.current };
}

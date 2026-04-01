import React, { useState, useEffect, useRef } from 'react';
import ShoppingItem from './components/ShoppingItem';
import useDragReorder from './hooks/useDragReorder';
import styles from './App.module.css';

// ─── Helpers ────────────────────────────────────────────────
const STORAGE_KEY = 'shopping_list_items';

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function createItem(text) {
  return {
    id: Date.now().toString(),
    text: text.trim(),
    done: false,
  };
}

// ─── App ────────────────────────────────────────────────────
export default function App() {
  const [items, setItems]       = useState(loadItems);
  const [inputVal, setInputVal] = useState('');
  const inputRef                = useRef(null);

  const { getDragProps, dragOverId } = useDragReorder(items, setItems);

  // Persist to localStorage whenever items change
  useEffect(() => {
    saveItems(items);
  }, [items]);

  // ── Actions ────────────────────────────────────────────────
  function handleAdd() {
    const text = inputVal.trim();
    if (!text) return;
    setItems(prev => [createItem(text), ...prev]);
    setInputVal('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleAdd();
  }

  function handleToggle(id) {
    setItems(prev =>
      prev.map(item => item.id === id ? { ...item, done: !item.done } : item)
    );
  }

  function handleDelete(id) {
    setItems(prev => prev.filter(item => item.id !== id));
  }

  function handleClearCompleted() {
    setItems(prev => prev.filter(item => !item.done));
  }

  // ── Derived counts ─────────────────────────────────────────
  const totalCount    = items.length;
  const doneCount     = items.filter(i => i.done).length;
  const pendingCount  = totalCount - doneCount;
  const hasCompleted  = doneCount > 0;

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className={styles.app}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <span className={styles.emoji}>🛒</span>
          <h1 className={styles.title}>Shopping List</h1>
        </div>
        {totalCount > 0 && (
          <p className={styles.subtitle}>
            {pendingCount} item{pendingCount !== 1 ? 's' : ''} left
            {doneCount > 0 && <span className={styles.doneCount}> · {doneCount} done</span>}
          </p>
        )}
      </header>

      {/* ── Input Row ── */}
      <div className={styles.inputRow}>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          placeholder="Add an item…"
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={120}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
        />
        <button
          className={styles.addBtn}
          onClick={handleAdd}
          disabled={!inputVal.trim()}
          aria-label="Add item"
        >
          +
        </button>
      </div>

      {/* ── List ── */}
      <main className={styles.listWrapper}>
        {items.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>🌿</span>
            <p>Your list is empty.</p>
            <p className={styles.emptyHint}>Add something above to get started.</p>
          </div>
        ) : (
          <ul className={styles.list}>
            {items.map(item => (
              <ShoppingItem
                key={item.id}
                item={item}
                onToggle={handleToggle}
                onDelete={handleDelete}
                dragProps={getDragProps(item.id)}
                isDragOver={dragOverId === item.id}
              />
            ))}
          </ul>
        )}
      </main>

      {/* ── Footer actions ── */}
      {hasCompleted && (
        <div className={styles.footer}>
          <button className={styles.clearBtn} onClick={handleClearCompleted}>
            Clear {doneCount} completed item{doneCount !== 1 ? 's' : ''}
          </button>
        </div>
      )}
    </div>
  );
}

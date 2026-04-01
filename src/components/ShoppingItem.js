import React, { useState } from 'react';
import styles from './ShoppingItem.module.css';

/**
 * ShoppingItem
 * Props:
 *   item       { id, text, done }
 *   onToggle   (id) => void
 *   onDelete   (id) => void
 *   dragProps  object — spread onto <li> for drag/touch reorder
 *   isDragOver boolean — highlight drop target
 */
export default function ShoppingItem({ item, onToggle, onDelete, dragProps, isDragOver }) {
  const [pressing, setPressing] = useState(false);

  function handleToggle() {
    onToggle(item.id);
  }

  function handleDelete(e) {
    e.stopPropagation();
    onDelete(item.id);
  }

  // Prevent drag starting from interactive elements (checkbox, label, delete btn)
  function stopDrag(e) {
    e.stopPropagation();
  }

  return (
    <li
      className={[
        styles.item,
        item.done  ? styles.done     : '',
        pressing   ? styles.pressing : '',
        isDragOver ? styles.dragOver : '',
      ].filter(Boolean).join(' ')}
      {...dragProps}
    >
      {/* ── Drag Handle ── */}
      <span
        className={styles.dragHandle}
        aria-label="Drag to reorder"
        onPointerDown={() => setPressing(true)}
        onPointerUp={() => setPressing(false)}
        onPointerLeave={() => setPressing(false)}
      >
        <svg viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="3" cy="3"  r="1.2" fill="currentColor"/>
          <circle cx="7" cy="3"  r="1.2" fill="currentColor"/>
          <circle cx="3" cy="8"  r="1.2" fill="currentColor"/>
          <circle cx="7" cy="8"  r="1.2" fill="currentColor"/>
          <circle cx="3" cy="13" r="1.2" fill="currentColor"/>
          <circle cx="7" cy="13" r="1.2" fill="currentColor"/>
        </svg>
      </span>

      {/* ── Custom Checkbox ── */}
      <button
        className={`${styles.checkbox} ${item.done ? styles.checkboxChecked : ''}`}
        onClick={handleToggle}
        onPointerDown={stopDrag}
        aria-label={item.done ? 'Mark as pending' : 'Mark as done'}
        aria-checked={item.done}
        role="checkbox"
      >
        {item.done && (
          <svg
            className={styles.checkIcon}
            viewBox="0 0 12 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 5L4.5 8.5L11 1.5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* ── Text Label ── */}
      <span className={styles.label} onClick={handleToggle} onPointerDown={stopDrag}>
        {item.text}
      </span>

      {/* ── Delete Button ── */}
      <button
        className={styles.deleteBtn}
        onClick={handleDelete}
        onPointerDown={stopDrag}
        aria-label={`Remove ${item.text}`}
      >
        ×
      </button>
    </li>
  );
}

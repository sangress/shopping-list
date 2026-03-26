import React, { useState } from 'react';
import styles from './ShoppingItem.module.css';

/**
 * ShoppingItem
 * Props:
 *   item     { id, text, done }
 *   onToggle (id) => void
 *   onDelete (id) => void
 */
export default function ShoppingItem({ item, onToggle, onDelete }) {
  const [pressing, setPressing] = useState(false);

  function handleToggle() {
    onToggle(item.id);
  }

  function handleDelete(e) {
    // Prevent the label click from also toggling
    e.stopPropagation();
    onDelete(item.id);
  }

  return (
    <li
      className={`${styles.item} ${item.done ? styles.done : ''} ${pressing ? styles.pressing : ''}`}
      onPointerDown={() => setPressing(true)}
      onPointerUp={() => setPressing(false)}
      onPointerLeave={() => setPressing(false)}
    >
      {/* ── Custom Checkbox ── */}
      <button
        className={`${styles.checkbox} ${item.done ? styles.checkboxChecked : ''}`}
        onClick={handleToggle}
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
      <span className={styles.label} onClick={handleToggle}>
        {item.text}
      </span>

      {/* ── Delete Button ── */}
      <button
        className={styles.deleteBtn}
        onClick={handleDelete}
        aria-label={`Remove ${item.text}`}
      >
        ×
      </button>
    </li>
  );
}

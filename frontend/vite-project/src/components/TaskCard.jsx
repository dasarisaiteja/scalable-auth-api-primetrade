// src/components/TaskCard.jsx
// Single task card displayed in the dashboard grid

import styles from './TaskCard.module.css'
import ui from './ui.module.css'

// Badge color configs
const STATUS_CONFIG = {
  'pending':     { label: 'Pending',     color: '#f5a623', bg: '#3d2a08' },
  'in-progress': { label: 'In Progress', color: '#4ea8de', bg: '#0d2234' },
  'completed':   { label: 'Done',        color: '#3ecf8e', bg: '#0d2d1f' },
}
const PRIORITY_CONFIG = {
  low:    { color: '#3ecf8e', dot: '●' },
  medium: { color: '#f5a623', dot: '●' },
  high:   { color: '#e84040', dot: '●' },
}

export default function TaskCard({ task, onEdit, onDelete, isAdmin }) {
  const sc = STATUS_CONFIG[task.status]   || STATUS_CONFIG.pending
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium

  const date = new Date(task.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric'
  })

  return (
    <div className={styles.card}>
      {/* Top row: status badge + priority dot */}
      <div className={styles.top}>
        <span
          className={`${ui.badge}`}
          style={{ background: sc.bg, color: sc.color }}
        >
          {sc.label}
        </span>
        <span className={styles.priority} style={{ color: pc.color }}>
          {pc.dot} {task.priority}
        </span>
      </div>

      {/* Title */}
      <h3 className={`${styles.title} ${task.status === 'completed' ? styles.done : ''}`}>
        {task.title}
      </h3>

      {/* Description (truncated) */}
      {task.description && (
        <p className={styles.desc}>{task.description}</p>
      )}

      {/* Admin: show task owner */}
      {isAdmin && task.user?.name && (
        <p className={styles.owner}>👤 {task.user.name}</p>
      )}

      {/* Footer: date + actions */}
      <div className={styles.footer}>
        <span className={styles.date}>{date}</span>
        <div className={styles.actions}>
          <button
            className={`${ui.btn} ${ui.btnGhost} ${ui.btnSm}`}
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            className={`${ui.btn} ${ui.btnDanger} ${ui.btnSm}`}
            onClick={() => onDelete(task._id)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
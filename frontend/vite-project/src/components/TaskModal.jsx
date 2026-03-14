// src/components/TaskModal.jsx
// Modal for creating / editing a task

import { useState, useEffect } from 'react'
import styles from './TaskModal.module.css'
import ui from './ui.module.css'

const EMPTY = { title: '', description: '', status: 'pending', priority: 'medium' }

export default function TaskModal({ task, onClose, onSave }) {
  const [form,    setForm]    = useState(EMPTY)
  const [loading, setLoading] = useState(false)

  // Pre-fill form when editing
  useEffect(() => {
    if (task) {
      setForm({
        title:       task.title       || '',
        description: task.description || '',
        status:      task.status      || 'pending',
        priority:    task.priority    || 'medium',
      })
    } else {
      setForm(EMPTY)
    }
  }, [task])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setLoading(true)
    await onSave(form)   // parent handles API call + toast
    setLoading(false)
  }

  // Close on backdrop click
  const onBackdrop = (e) => { if (e.target === e.currentTarget) onClose() }

  return (
    <div className={styles.backdrop} onClick={onBackdrop}>
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <h3 className={styles.title}>
            {task ? 'Edit Task' : 'New Task'}
          </h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className={ui.field}>
            <label className={ui.label}>Title *</label>
            <input
              className={ui.input}
              name="title"
              value={form.title}
              onChange={update}
              placeholder="What needs to be done?"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className={ui.field}>
            <label className={ui.label}>Description</label>
            <textarea
              className={`${ui.input} ${styles.textarea}`}
              name="description"
              value={form.description}
              onChange={update}
              placeholder="Optional details..."
              rows={3}
            />
          </div>

          {/* Status + Priority side by side */}
          <div className={styles.row}>
            <div className={ui.field} style={{ flex: 1 }}>
              <label className={ui.label}>Status</label>
              <select className={ui.input} name="status" value={form.status} onChange={update}>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className={ui.field} style={{ flex: 1 }}>
              <label className={ui.label}>Priority</label>
              <select className={ui.input} name="priority" value={form.priority} onChange={update}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className={styles.actions}>
            <button type="button" className={`${ui.btn} ${ui.btnGhost}`} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={`${ui.btn} ${ui.btnPrimary}`}
              style={{ flex: 1, justifyContent: 'center' }}
              disabled={loading || !form.title.trim()}
            >
              {loading
                ? <><span className={ui.spinner} style={{ width: 14, height: 14 }} /> Saving…</>
                : task ? 'Save Changes' : 'Create Task'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
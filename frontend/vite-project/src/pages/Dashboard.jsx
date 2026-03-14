// src/pages/Dashboard.jsx
// Main app screen after login

import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../utils/AuthContext'
import { getTasks, createTask, updateTask, deleteTask, getAdminStats } from '../utils/api'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import styles from './Dashboard.module.css'
import ui from '../components/ui.module.css'

export default function Dashboard() {
  const { user, logout } = useAuth()

  const [tasks,   setTasks]   = useState([])
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [modal,   setModal]   = useState(null)   // null | 'create' | task object (edit)
  const [filter,  setFilter]  = useState({ status: '', priority: '' })

  // ── Fetch tasks ──────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter.status)   params.status   = filter.status
      if (filter.priority) params.priority = filter.priority
      const { data } = await getTasks(params)
      setTasks(data.tasks)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filter])

  const fetchStats = useCallback(async () => {
    if (user?.role !== 'admin') return
    try {
      const { data } = await getAdminStats()
      setStats(data.stats)
    } catch {}
  }, [user])

  useEffect(() => {
    fetchTasks()
    fetchStats()
  }, [fetchTasks, fetchStats])

  // ── Save task (create or update) ─────────────────────────
  const handleSave = async (form) => {
    try {
      if (modal && modal !== 'create') {
        await updateTask(modal._id, form)
        toast.success('Task updated!')
      } else {
        await createTask(form)
        toast.success('Task created!')
      }
      setModal(null)
      fetchTasks()
      fetchStats()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task')
      throw err  // so modal keeps loading=false properly
    }
  }

  // ── Delete task ──────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(id)
      toast.success('Task deleted')
      fetchTasks()
      fetchStats()
    } catch {
      toast.error('Failed to delete task')
    }
  }

  // ── Stats cards config ───────────────────────────────────
  const statCards = stats
    ? [
        { label: 'Total Tasks',  value: stats.totalTasks,  color: '#f5a623' },
        { label: 'Pending',      value: stats.pending,     color: '#9a9690' },
        { label: 'In Progress',  value: stats.inProgress,  color: '#4ea8de' },
        { label: 'Completed',    value: stats.completed,   color: '#3ecf8e' },
        { label: 'Users',        value: stats.totalUsers,  color: '#b794f4' },
      ]
    : []

  return (
    <div className={styles.page}>
      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        <div className={styles.sideTop}>
          <div className={styles.logo}>⚡ TaskAPI</div>
          <nav className={styles.nav}>
            <span className={`${styles.navItem} ${styles.navActive}`}>📋 Tasks</span>
          </nav>
        </div>

        <div className={styles.sideBottom}>
          <div className={styles.userBox}>
            <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userRole}>{user?.role}</div>
            </div>
          </div>
          <button className={`${ui.btn} ${ui.btnGhost}`} onClick={logout} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className={styles.main}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>
              {user?.role === 'admin' ? 'All Tasks' : 'My Tasks'}
            </h1>
            <p className={styles.pageSubtitle}>
              {tasks.length} task{tasks.length !== 1 ? 's' : ''}
              {filter.status && ` · ${filter.status}`}
              {filter.priority && ` · ${filter.priority} priority`}
            </p>
          </div>
          <button
            className={`${ui.btn} ${ui.btnPrimary}`}
            onClick={() => setModal('create')}
          >
            + New Task
          </button>
        </div>

        {/* Admin stats */}
        {user?.role === 'admin' && statCards.length > 0 && (
          <div className={styles.statsRow}>
            {statCards.map(s => (
              <div key={s.label} className={styles.statCard}>
                <div className={styles.statValue} style={{ color: s.color }}>{s.value}</div>
                <div className={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className={styles.filterBar}>
          <div className={styles.filterGroup}>
            {['', 'pending', 'in-progress', 'completed'].map(s => (
              <button
                key={s}
                className={`${styles.filterBtn} ${filter.status === s ? styles.filterActive : ''}`}
                onClick={() => setFilter(f => ({ ...f, status: s }))}
              >
                {s || 'All'}
              </button>
            ))}
          </div>
          <select
            className={`${ui.input} ${styles.prioritySelect}`}
            value={filter.priority}
            onChange={e => setFilter(f => ({ ...f, priority: e.target.value }))}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Task grid */}
        {loading ? (
          <div className={styles.skeletonGrid}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`${ui.skeleton} ${styles.skeletonCard}`} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📭</div>
            <p className={styles.emptyText}>No tasks found</p>
            <p className={styles.emptySub}>Create your first task to get started</p>
            <button
              className={`${ui.btn} ${ui.btnPrimary}`}
              onClick={() => setModal('create')}
              style={{ marginTop: 16 }}
            >
              + New Task
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {tasks.map((task, i) => (
              <div key={task._id} style={{ animationDelay: `${i * 0.04}s` }}>
                <TaskCard
                  task={task}
                  onEdit={setModal}
                  onDelete={handleDelete}
                  isAdmin={user?.role === 'admin'}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Task Modal */}
      {modal !== null && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
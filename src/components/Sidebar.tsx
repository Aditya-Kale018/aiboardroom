import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, Plus, Scale } from 'lucide-react'
import type { CurrentUser } from '../types'

type NavItem = {
  id: 'current' | 'history' | 'settings'
  label: string
  description?: string
  icon: LucideIcon
}

type SidebarProps = {
  navItems: readonly NavItem[]
  activeId: 'current' | 'history' | 'settings' | 'profile'
  onNewSession: () => void
  onSelect: (id: 'current' | 'history' | 'settings') => void
  onProfileClick: () => void
  isProfileActive: boolean
  user: CurrentUser
}

export function Sidebar({
  navItems,
  activeId,
  onNewSession,
  onSelect,
  onProfileClick,
  isProfileActive,
  user,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <span className="brand-mark__badge">
            <Scale size={16} />
          </span>
          <div className="brand-wordmark">
            <span className="brand-name">AI Boardroom</span>
          </div>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section__label">Workspace</span>

        <button type="button" className="sidebar-primary" onClick={onNewSession}>
          <Plus size={15} />
          New Session
        </button>

        <nav className="nav-list" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item${activeId === item.id ? ' active' : ''}`}
                onClick={() => onSelect(item.id)}
              >
                <span className="nav-icon">
                  <Icon size={16} />
                </span>
                <span className="nav-copy">
                  <span className="nav-label">{item.label}</span>
                  {item.description ? <span className="nav-description">{item.description}</span> : null}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      <button
        type="button"
        className={`profile-card${isProfileActive ? ' profile-card--active' : ''}`}
        aria-current={isProfileActive ? 'page' : undefined}
        aria-label={`Open your profile, ${user.name}, ${user.title}`}
        onClick={onProfileClick}
      >
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">{user.initials}</div>
          <span className="profile-status" />
        </div>
        <div className="profile-copy">
          <div className="profile-name-row">
            <div className="profile-name">{user.name}</div>
            <ArrowUpRight size={14} />
          </div>
          <div className="profile-role">{user.title}</div>
        </div>
      </button>
    </aside>
  )
}

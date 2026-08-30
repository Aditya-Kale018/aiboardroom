import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import type { CurrentUser } from '../types'

type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  active: boolean
  description?: string
}

type SidebarProps = {
  navItems: NavItem[]
  activeId: string
  onSelect: (id: string) => void
  onProfileClick: () => void
  isProfileActive: boolean
  user: CurrentUser
}

export function Sidebar({
  navItems,
  activeId,
  onSelect,
  onProfileClick,
  isProfileActive,
  user,
}: SidebarProps) {
  return (
    <aside className="sidebar" data-testid="primary-sidebar">
      <div className="brand">
        <div className="brand-mark">
          <span className="brand-mark__badge">
            <Sparkles size={14} />
          </span>
          <div className="brand-wordmark">
            <span className="brand-kicker">AI</span>
            <span className="brand-name">Boardroom</span>
          </div>
        </div>
        <p className="brand-caption">Structured executive deliberation with live evidence and preserved debate context.</p>
      </div>

      <nav className="nav-list" aria-label="Primary">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item${activeId === item.id ? ' active' : ''}`}
              onClick={() => onSelect(item.id)}
              data-testid={`nav-${item.id}`}
            >
              <Icon size={16} />
              <span className="nav-copy">
                <span className="nav-label">{item.label}</span>
                {item.description ? <span className="nav-description">{item.description}</span> : null}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="health-card">
          <div className="health-dot" />
          <div>
            <div className="health-title">System Healthy</div>
            <p>All services operational</p>
            <p>Updated 2m ago</p>
          </div>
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
            <div className="profile-email">{user.email}</div>
          </div>
        </button>
      </div>
    </aside>
  )
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { AdminLogin } from './AdminLogin';
import { AdminProvider, useAdmin } from './AdminContext';
import { ReminderToast, useReminderAlerts } from './Reminders';

const NAV = [
  { href: '/admin/', label: 'Overview', icon: 'home', perm: 'overview:read' },
  { href: '/admin/leads/', label: 'Leads & CRM', icon: 'users', perm: 'leads:read' },
  { href: '/admin/workforce/', label: 'Workforce leads', icon: 'users', perm: 'leads:read' },
  { href: '/admin/projects/', label: 'Projects', icon: 'briefcase', perm: 'projects:read' },
  { href: '/admin/case-studies/', label: 'Case studies', icon: 'layers', perm: 'content:read' },
  { href: '/admin/content/', label: 'Content', icon: 'file', perm: 'content:read' },
  { href: '/admin/users/', label: 'Users & roles', icon: 'shield', perm: 'users:manage' },
  { href: '/admin/activity/', label: 'Audit log', icon: 'clock', perm: 'audit:read' },
  { href: '/admin/settings/', label: 'Settings', icon: 'settings', perm: 'settings:manage' },
  { href: '/admin/account/', label: 'My account & MFA', icon: 'shield', perm: null },
];

function Shell({ children }: { children: React.ReactNode }) {
  const { user, can, logout } = useAdmin();
  const pathname = usePathname();
  const { summary, toast, dismissToast, enabled } = useReminderAlerts();
  if (!user) return <AdminLogin />;
  const due = summary.overdue + summary.dueSoon;
  const wfDue = summary.workforce.overdue + summary.workforce.dueSoon;
  return (
    <div className="admin-shell">
      <a href="#admin-main" className="skip-link">Skip to content</a>
      <aside className="admin-side on-dark">
        <Link href="/admin/" className="logo" style={{ color: '#fff' }}><span className="logo-mark" aria-hidden="true">G</span><span>Admin</span></Link>
        <nav aria-label="Admin">
          <ul>
            {NAV.filter((n) => !n.perm || can(n.perm)).map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={(n.href === '/admin/' ? pathname === '/admin/' || pathname === '/admin' : pathname.startsWith(n.href)) ? 'page' : undefined}>
                  <Icon name={n.icon} size={18} /> {n.label}
                  {n.href === '/admin/workforce/' && enabled && wfDue > 0 && (
                    <span className="count-badge" style={summary.workforce.overdue ? { background: 'var(--danger)', color: '#fff' } : undefined} aria-label={`${summary.workforce.overdue} overdue, ${summary.workforce.dueSoon} due in the next 24 hours`}>{wfDue}</span>
                  )}
                  {n.href === '/admin/leads/' && enabled && due > 0 && (
                    <span className="count-badge" style={summary.overdue ? { background: 'var(--danger)', color: '#fff' } : undefined} aria-label={`${summary.overdue} overdue, ${summary.dueSoon} due in the next 24 hours`}>{due}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div style={{ marginTop: 'auto', fontSize: '0.85rem' }}>
          <div style={{ color: '#fff', fontWeight: 600 }}>{user.name}</div>
          <div style={{ marginBottom: '0.75rem' }}>{user.role.replace('_', ' ')}</div>
          {!user.mfaEnabled && <Link href="/admin/account/" style={{ color: 'var(--lime)', display: 'block', marginBottom: '0.75rem' }}>⚠ Turn on MFA</Link>}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-ghost btn-sm">View site</Link>
            <button className="btn btn-ghost btn-sm" onClick={logout} type="button"><Icon name="logout" size={16} /> Sign out</button>
          </div>
        </div>
      </aside>
      <main id="admin-main" className="admin-main" tabIndex={-1}>{children}</main>
      <ReminderToast items={toast} onClose={dismissToast} />
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <Shell>{children}</Shell>
    </AdminProvider>
  );
}

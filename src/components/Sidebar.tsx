import {
  BookMarked,
  Compass,
  Heart,
  Info,
  LayoutDashboard,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { NavPage } from '../types/book';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  readCount: number;
  readingCount: number;
  wantCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Home Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Books', icon: Compass },
  { id: 'preferences', label: 'My Preferences', icon: SlidersHorizontal },
  { id: 'recommended', label: 'Recommended Books', icon: Heart },
  { id: 'history', label: 'My Reading History', icon: BookMarked },
  { id: 'about', label: 'About Project', icon: Info },
];

export function Sidebar({
  activePage,
  onNavigate,
  readCount,
  readingCount,
  wantCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-neutral-200">
      <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-100">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className="font-display text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
        >
          FolioMatch
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 text-[#6B7280] hover:bg-neutral-100 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                    active
                      ? 'bg-[#EFF6FF] text-[#1E3A8A]'
                      : 'text-[#4B5563] hover:bg-neutral-100 hover:text-[#111827]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-neutral-100 px-6 py-5">
        <p className="text-xs font-medium text-[#6B7280]">Your Shelf</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-[#4B5563]">Read</dt>
            <dd className="font-mono font-medium text-[#111827] tabular-nums">{readCount}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#4B5563]">Currently Reading</dt>
            <dd className="font-mono font-medium text-[#111827] tabular-nums">{readingCount}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#4B5563]">Want to Read</dt>
            <dd className="font-mono font-medium text-[#111827] tabular-nums">{wantCount}</dd>
          </div>
        </dl>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[252px]">
        {navContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[264px] max-w-[82vw]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

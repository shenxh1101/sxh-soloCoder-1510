import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { cn } from '../lib/utils';

export function Layout() {
  const location = useLocation();
  const isParentQuery = location.pathname === '/parent-query';

  if (isParentQuery) {
    return (
      <div className="min-h-screen bg-warm-50">
        <Outlet />
      </div>
    );
  }

  return (
    <div className={cn('flex min-h-screen bg-warm-50')}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  ClipboardList,
  FileBarChart,
  Search,
  ClipboardCheck,
} from 'lucide-react';
import { cn } from '../lib/utils';

const navItems = [
  { path: '/', label: '首页', icon: LayoutDashboard },
  { path: '/children', label: '孩子管理', icon: Users },
  { path: '/attendance', label: '接送登记', icon: CalendarClock },
  { path: '/daily-record', label: '每日记录', icon: ClipboardList },
  { path: '/weekly-report', label: '周报中心', icon: FileBarChart },
  { path: '/weekly-summary', label: '周末汇总', icon: ClipboardCheck },
  { path: '/parent-query', label: '家长查询', icon: Search },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-warm-100 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-warm-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-2xl shadow-soft">
            🏠
          </div>
          <div>
            <h1 className="text-lg font-bold text-warm-900">小太阳托儿所</h1>
            <p className="text-xs text-warm-500">日常管理系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary-50 text-primary-600 shadow-sm'
                  : 'text-warm-600 hover:bg-warm-50 hover:text-warm-900'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-warm-100">
        <div className="bg-gradient-to-r from-mint-50 to-sky-50 rounded-xl p-4">
          <p className="text-sm font-medium text-warm-700">💡 小提示</p>
          <p className="text-xs text-warm-500 mt-1">
            每天记得及时更新孩子们的记录哦~
          </p>
        </div>
      </div>
    </aside>
  );
}

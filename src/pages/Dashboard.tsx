import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarClock,
  ClipboardList,
  FileBarChart,
  ArrowRight,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { getTodayDateString, formatTime } from '../utils/date';

export function Dashboard() {
  const children = useChildrenStore((state) => state.children);
  const records = useAttendanceStore((state) => state.records);
  const getAttendanceStatus = useAttendanceStore((state) => state.getAttendanceStatus);
  const getTodayRecord = useAttendanceStore((state) => state.getTodayRecord);

  const today = getTodayDateString();

  const stats = useMemo(() => {
    const checkedIn = children.filter(
      (c) => getAttendanceStatus(c.id, today) !== 'not-checked-in'
    ).length;
    const checkedOut = children.filter(
      (c) => getAttendanceStatus(c.id, today) === 'checked-out'
    ).length;
    const onSite = checkedIn - checkedOut;

    return {
      total: children.length,
      checkedIn,
      checkedOut,
      onSite,
    };
  }, [children, records, today, getAttendanceStatus]);

  const todayChildren = useMemo(() => {
    return children.map((child) => ({
      child,
      status: getAttendanceStatus(child.id, today),
      record: getTodayRecord(child.id),
    }));
  }, [children, records, today, getAttendanceStatus, getTodayRecord]);

  const quickActions = [
    { label: '接送登记', icon: CalendarClock, path: '/attendance', color: 'from-primary-400 to-primary-600' },
    { label: '每日记录', icon: ClipboardList, path: '/daily-record', color: 'from-mint-400 to-mint-600' },
    { label: '孩子管理', icon: Users, path: '/children', color: 'from-sky-400 to-sky-600' },
    { label: '周报中心', icon: FileBarChart, path: '/weekly-report', color: 'from-warm-400 to-warm-600' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">早上好！👋</h1>
        <p className="text-warm-500 mt-1">
          今天是 {new Date().toLocaleDateString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-warm-500 text-sm">总人数</p>
              <p className="text-3xl font-bold text-warm-900 mt-1">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-warm-500 text-sm">已入园</p>
              <p className="text-3xl font-bold text-mint-600 mt-1">{stats.checkedIn}</p>
            </div>
            <div className="w-12 h-12 bg-mint-100 rounded-xl flex items-center justify-center">
              <CalendarClock className="w-6 h-6 text-mint-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-warm-500 text-sm">在园人数</p>
              <p className="text-3xl font-bold text-sky-600 mt-1">{stats.onSite}</p>
            </div>
            <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-sky-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-warm-500 text-sm">已离园</p>
              <p className="text-3xl font-bold text-warm-500 mt-1">{stats.checkedOut}</p>
            </div>
            <div className="w-12 h-12 bg-warm-100 rounded-xl flex items-center justify-center">
              <CalendarClock className="w-6 h-6 text-warm-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link
            key={action.path}
            to={action.path}
            className="group bg-white rounded-2xl p-5 shadow-card border border-warm-100 hover:shadow-soft-hover hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center text-white shadow-soft`}>
              <action.icon className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className="font-semibold text-warm-800">{action.label}</span>
              <ArrowRight className="w-5 h-5 text-warm-300 group-hover:text-primary-500 transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden">
        <div className="p-5 border-b border-warm-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-warm-900">今日在园情况</h2>
          <Link
            to="/attendance"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            前往登记 →
          </Link>
        </div>

        {children.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">👶</div>
            <p className="text-warm-500">还没有添加孩子信息</p>
            <Link
              to="/children"
              className="inline-block mt-4 px-6 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
            >
              去添加孩子
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-warm-50">
            {todayChildren.map(({ child, status, record }, index) => (
              <div
                key={child.id}
                className="flex items-center justify-between p-4 hover:bg-warm-50/50 transition-colors animate-slide-up"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-xl">
                    {child.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-warm-900">{child.name}</p>
                    <p className="text-xs text-warm-500">编号: {child.code}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {status === 'not-checked-in' && (
                    <span className="px-3 py-1 bg-warm-100 text-warm-600 rounded-full text-sm font-medium">
                      未入园
                    </span>
                  )}
                  {status === 'checked-in' && (
                    <span className="px-3 py-1 bg-mint-100 text-mint-700 rounded-full text-sm font-medium flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-mint-500 rounded-full animate-pulse" />
                      在园中
                    </span>
                  )}
                  {status === 'checked-out' && (
                    <span className="px-3 py-1 bg-warm-100 text-warm-600 rounded-full text-sm font-medium">
                      已离园
                    </span>
                  )}

                  <div className="text-right text-sm">
                    {record?.checkInTime && (
                      <p className="text-warm-600">入园 {formatTime(record.checkInTime)}</p>
                    )}
                    {record?.checkOutTime && (
                      <p className="text-warm-500">离园 {formatTime(record.checkOutTime)}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

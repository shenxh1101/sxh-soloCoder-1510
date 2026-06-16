import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Clock,
  Utensils,
  Moon,
  Baby,
  Pill,
  MessageSquare,
  ArrowLeft,
  User,
  CalendarDays,
  Sunrise,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import {
  formatTime,
  formatNapDuration,
  getTodayDateString,
  getWeekdayName,
  formatDate,
} from '../utils/date';

export function ParentQuery() {
  const getChildByCode = useChildrenStore((state) => state.getChildByCode);
  const getTodayRecord = useAttendanceStore((state) => state.getTodayRecord);
  const getRecord = useDailyRecordStore((state) => state.getRecord);
  const getRecordsByDateRange = useDailyRecordStore((state) => state.getRecordsByDateRange);
  const getRecordsByChildId = useAttendanceStore((state) => state.getRecordsByChildId);

  const [queryCode, setQueryCode] = useState('');
  const [searchedCode, setSearchedCode] = useState('');
  const [error, setError] = useState('');

  const child = searchedCode ? getChildByCode(searchedCode) : undefined;
  const attendanceRecord = child ? getTodayRecord(child.id) : undefined;
  const dailyRecord = child ? getRecord(child.id, getTodayDateString()) : undefined;

  const weekOverview = useMemo(() => {
    if (!child) return null;

    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 6);

    const startStr = formatDate(sevenDaysAgo);
    const endStr = formatDate(today);

    const dailyRecords = getRecordsByDateRange(child.id, startStr, endStr);
    const attendanceRecords = getRecordsByChildId(child.id);

    const days: Array<{
      date: string;
      weekday: string;
      isToday: boolean;
      checkInTime: string | null;
      checkOutTime: string | null;
      napMinutes: number | null;
      lunch: string | null;
      hasMedication: boolean;
      medication: string | null;
    }> = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = formatDate(d);

      const attendance = attendanceRecords.find((r) => r.date === dateStr);
      const daily = dailyRecords.find((r) => r.date === dateStr);

      days.push({
        date: dateStr,
        weekday: getWeekdayName(dateStr),
        isToday: i === 0,
        checkInTime: attendance?.checkInTime || null,
        checkOutTime: attendance?.checkOutTime || null,
        napMinutes: daily?.napDuration || null,
        lunch: daily?.lunch || null,
        hasMedication: !!daily?.medication,
        medication: daily?.medication || null,
      });
    }

    const attendedDays = days.filter((d) => d.checkInTime).length;

    return { days, attendedDays };
  }, [child, getRecordsByDateRange, getRecordsByChildId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryCode.trim()) {
      setError('请输入孩子编号');
      return;
    }

    const found = getChildByCode(queryCode.trim());
    if (!found) {
      setError('未找到该编号的孩子，请检查编号是否正确');
      setSearchedCode('');
      return;
    }

    setError('');
    setSearchedCode(queryCode.trim());
  };

  const today = getTodayDateString();
  const weekday = getWeekdayName(today);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-mint-50 py-8 px-4 pb-12">
      <div className="max-w-lg mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-warm-500 hover:text-warm-700 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回首页
        </Link>

        <div className="text-center mb-6">
          <div className="text-4xl mb-3">🏠</div>
          <h1 className="text-2xl font-bold text-warm-900 mb-1">小太阳托儿所</h1>
          <p className="text-warm-500 text-sm">宝贝今日记录查询</p>
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-400" />
            <input
              type="text"
              value={queryCode}
              onChange={(e) => {
                setQueryCode(e.target.value);
                if (error) setError('');
              }}
              placeholder="请输入孩子编号查询"
              className="w-full pl-12 pr-24 py-3.5 bg-white border-2 border-warm-200 rounded-2xl text-base focus:outline-none focus:ring-4 focus:ring-primary-200 focus:border-primary-400 transition-all shadow-card"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors text-sm"
            >
              查询
            </button>
          </div>
          {error && (
            <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
          )}
        </form>

        {child && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-5 shadow-soft border border-warm-100">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-2xl">
                  {child.avatar}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-warm-900">{child.name}</h2>
                  <p className="text-warm-500 text-sm">
                    {new Date().toLocaleDateString('zh-CN', {
                      month: 'long',
                      day: 'numeric',
                    })}{' '}
                    {weekday}
                  </p>
                </div>
              </div>
            </div>

            {weekOverview && (
              <div className="bg-white rounded-2xl p-5 shadow-soft border border-warm-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-warm-900 flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-mint-500" />
                    近一周概览
                  </h3>
                  <span className="text-sm text-warm-400">
                    出勤 {weekOverview.attendedDays}/7 天
                  </span>
                </div>

                <div className="space-y-3">
                  {weekOverview.days.map((day) => (
                    <div
                      key={day.date}
                      className={`rounded-xl p-3 transition-all ${
                        day.isToday
                          ? 'bg-primary-50 border-2 border-primary-200'
                          : day.checkInTime
                          ? 'bg-warm-50'
                          : 'bg-warm-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-medium ${
                              day.isToday ? 'text-primary-700' : 'text-warm-600'
                            }`}
                          >
                            {day.weekday}
                          </span>
                          <span className="text-xs text-warm-400">
                            {day.date.slice(5)}
                          </span>
                          {day.isToday && (
                            <span className="px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                              今天
                            </span>
                          )}
                        </div>
                        {day.checkInTime ? (
                          <div className="flex items-center gap-1 text-xs text-mint-600">
                            <Sunrise className="w-3.5 h-3.5" />
                            <span>{formatTime(day.checkInTime)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-warm-300">未入园</span>
                        )}
                      </div>

                      {day.checkInTime && (
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="flex items-center gap-1">
                            <Moon className="w-3.5 h-3.5 text-mint-500 shrink-0" />
                            <span className="text-warm-600 truncate">
                              {day.napMinutes ? formatNapDuration(day.napMinutes) : '-'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Utensils className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                            <span className="text-warm-600 truncate">
                              {day.lunch || '-'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Pill
                              className={`w-3.5 h-3.5 shrink-0 ${
                                day.hasMedication ? 'text-rose-500' : 'text-warm-300'
                              }`}
                            />
                            <span
                              className={`truncate ${
                                day.hasMedication ? 'text-rose-600' : 'text-warm-400'
                              }`}
                            >
                              {day.hasMedication ? '服药' : '无'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-5 shadow-soft border border-warm-100">
              <h3 className="text-base font-semibold text-warm-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary-500" />
                今日接送
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-mint-50 rounded-xl p-4">
                  <p className="text-xs text-mint-600 mb-1">入园时间</p>
                  <p className="text-xl font-bold text-mint-700">
                    {attendanceRecord?.checkInTime
                      ? formatTime(attendanceRecord.checkInTime)
                      : '未入园'}
                  </p>
                </div>
                <div className="bg-primary-50 rounded-xl p-4">
                  <p className="text-xs text-primary-600 mb-1">离园时间</p>
                  <p className="text-xl font-bold text-primary-700">
                    {attendanceRecord?.checkOutTime
                      ? formatTime(attendanceRecord.checkOutTime)
                      : '未离园'}
                  </p>
                </div>
              </div>
              {attendanceRecord?.guardianName && (
                <div className="mt-3 flex items-center gap-2 text-sm text-warm-500">
                  <User className="w-4 h-4" />
                  <span>今日接走：{attendanceRecord.guardianName}</span>
                </div>
              )}
              {attendanceRecord?.pickupNote && (
                <div className="mt-2 flex items-start gap-2 text-sm">
                  <MessageSquare className="w-4 h-4 text-sky-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-sky-600">代接说明：</span>
                    <span className="text-warm-700">{attendanceRecord.pickupNote}</span>
                  </div>
                </div>
              )}
              {attendanceRecord?.checkInNote && (
                <div className="mt-3 flex items-start gap-2 text-sm">
                  <MessageSquare className="w-4 h-4 text-warm-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-warm-500">家长备注：</span>
                    <span className="text-warm-700">{attendanceRecord.checkInNote}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-soft border border-warm-100">
              <h3 className="text-base font-semibold text-warm-900 mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-primary-500" />
                今日吃饭
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-warm-500">🌅 早餐</span>
                  <span className="font-medium text-warm-700">
                    {dailyRecord?.breakfast || '暂无记录'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-warm-500">☀️ 午餐</span>
                  <span className="font-medium text-warm-700">
                    {dailyRecord?.lunch || '暂无记录'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-warm-500">🌙 晚餐/点心</span>
                  <span className="font-medium text-warm-700">
                    {dailyRecord?.dinner || '暂无记录'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 shadow-soft border border-warm-100">
                <div className="flex items-center gap-2 mb-1">
                  <Moon className="w-4 h-4 text-mint-500" />
                  <span className="text-warm-600 font-medium text-sm">今日午睡</span>
                </div>
                <p className="text-xl font-bold text-warm-800">
                  {dailyRecord?.napDuration
                    ? formatNapDuration(dailyRecord.napDuration)
                    : '-'}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-soft border border-warm-100">
                <div className="flex items-center gap-2 mb-1">
                  <Baby className="w-4 h-4 text-sky-500" />
                  <span className="text-warm-600 font-medium text-sm">换尿布</span>
                </div>
                <p className="text-xl font-bold text-warm-800">
                  {dailyRecord ? `${dailyRecord.diaperCount} 次` : '-'}
                </p>
              </div>
            </div>

            {dailyRecord?.medication && (
              <div className="bg-rose-50 rounded-2xl p-4 border border-rose-100">
                <div className="flex items-center gap-2 mb-1">
                  <Pill className="w-4 h-4 text-rose-500" />
                  <span className="text-rose-700 font-medium text-sm">今日服药</span>
                </div>
                <p className="text-rose-800 text-sm">{dailyRecord.medication}</p>
              </div>
            )}

            {dailyRecord?.notes && (
              <div className="bg-warm-50 rounded-2xl p-4 border border-warm-100">
                <div className="flex items-center gap-2 mb-1">
                  <MessageSquare className="w-4 h-4 text-warm-500" />
                  <span className="text-warm-700 font-medium text-sm">老师备注</span>
                </div>
                <p className="text-warm-800 text-sm">{dailyRecord.notes}</p>
              </div>
            )}

            <div className="text-center text-xs text-warm-400 pt-2">
              — 小太阳托儿所 · 用心呵护每一个宝贝 —
            </div>
          </div>
        )}

        {!child && !error && searchedCode && (
          <div className="text-center py-12">
            <p className="text-warm-500">未找到该编号的孩子</p>
          </div>
        )}
      </div>
    </div>
  );
}

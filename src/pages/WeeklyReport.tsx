import { useState, useMemo, useRef } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Printer,
  FileText,
  Utensils,
  Moon,
  Baby,
  Pill,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import {
  formatDate,
  formatTime,
  formatNapDuration,
  getWeekDates,
  getWeekdayName,
} from '../utils/date';
import { Child } from '../types';

export function WeeklyReport() {
  const children = useChildrenStore((state) => state.children);
  const getRecordsByChildId = useAttendanceStore((state) => state.getRecordsByChildId);
  const getRecordsByDateRange = useDailyRecordStore((state) => state.getRecordsByDateRange);

  const [selectedChild, setSelectedChild] = useState<Child | null>(
    children.length > 0 ? children[0] : null
  );
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const printRef = useRef<HTMLDivElement>(null);

  const { start, end, dates } = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + currentWeekOffset * 7);
    return getWeekDates(baseDate);
  }, [currentWeekOffset]);

  const weekStartStr = formatDate(start);
  const weekEndStr = formatDate(end);

  const weeklyData = useMemo(() => {
    if (!selectedChild) return null;

    const attendanceRecords = getRecordsByChildId(selectedChild.id);
    const dailyRecords = getRecordsByDateRange(selectedChild.id, weekStartStr, weekEndStr);

    const weekDays = dates.map((date) => {
      const dateStr = formatDate(date);
      const attendance = attendanceRecords.find((r) => r.date === dateStr);
      const daily = dailyRecords.find((r) => r.date === dateStr);
      return {
        date: dateStr,
        weekday: getWeekdayName(date),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        attendance,
        daily,
      };
    });

    const attendanceDays = weekDays.filter(
      (d) => d.attendance?.checkInTime
    ).length;

    const validDays = weekDays.filter(
      (d) => d.daily && d.attendance?.checkInTime
    );

    const totalNapDuration = validDays.reduce(
      (sum, d) => sum + (d.daily?.napDuration || 0),
      0
    );
    const avgNapDuration = validDays.length > 0 ? totalNapDuration / validDays.length : 0;

    const totalDiaperCount = validDays.reduce(
      (sum, d) => sum + (d.daily?.diaperCount || 0),
      0
    );
    const avgDiaperCount = validDays.length > 0 ? totalDiaperCount / validDays.length : 0;

    const medicationDays = weekDays.filter(
      (d) => d.daily?.medication
    ).length;

    return {
      weekDays,
      attendanceDays,
      totalDays: 5,
      avgNapDuration,
      totalDiaperCount,
      avgDiaperCount,
      medicationDays,
    };
  }, [selectedChild, weekStartStr, weekEndStr, dates, getRecordsByChildId, getRecordsByDateRange]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">周报中心</h1>
          <p className="text-warm-500 mt-1">每周记录汇总，可打印给家长</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft"
        >
          <Printer className="w-5 h-5" />
          打印周报
        </button>
      </div>

      <div className="flex items-center gap-4">
        <select
          value={selectedChild?.id || ''}
          onChange={(e) => {
            const child = children.find((c) => c.id === e.target.value);
            setSelectedChild(child || null);
          }}
          className="px-4 py-2.5 bg-white border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 shadow-card min-w-48"
        >
          {children.map((child) => (
            <option key={child.id} value={child.id}>
              {child.avatar} {child.name}
            </option>
          ))}
        </select>

        <div className="bg-white rounded-xl border border-warm-200 flex items-center shadow-card">
          <button
            onClick={() => setCurrentWeekOffset((o) => o - 1)}
            className="p-2.5 text-warm-500 hover:text-warm-700 hover:bg-warm-50 rounded-l-xl transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-4 py-2.5 border-x border-warm-100">
            <Calendar className="w-5 h-5 text-primary-500" />
            <span className="font-medium text-warm-800">
              {start.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} - {end.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <button
            onClick={() => setCurrentWeekOffset((o) => o + 1)}
            disabled={currentWeekOffset >= 0}
            className="p-2.5 text-warm-500 hover:text-warm-700 hover:bg-warm-50 rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {!selectedChild || !weeklyData ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-warm-500">请先添加孩子信息</p>
        </div>
      ) : (
        <div ref={printRef} className="print-container">
          <div className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-primary-50 to-mint-50 border-b border-warm-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                    {selectedChild.avatar}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-warm-900">
                      {selectedChild.name} 的周报
                    </h2>
                    <p className="text-warm-500">
                      {weekStartStr} 至 {weekEndStr}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-warm-500">小太阳托儿所</div>
                  <div className="text-sm text-warm-400">每周报告</div>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-mint-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-mint-600 mb-1">出勤天数</p>
                  <p className="text-3xl font-bold text-mint-700">
                    {weeklyData.attendanceDays}
                    <span className="text-base font-normal text-mint-500">/5天</span>
                  </p>
                </div>
                <div className="bg-sky-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-sky-600 mb-1">平均午睡</p>
                  <p className="text-3xl font-bold text-sky-700">
                    {formatNapDuration(weeklyData.avgNapDuration)}
                  </p>
                </div>
                <div className="bg-primary-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-primary-600 mb-1">换尿布总计</p>
                  <p className="text-3xl font-bold text-primary-700">
                    {weeklyData.totalDiaperCount}
                    <span className="text-base font-normal text-primary-400">次</span>
                  </p>
                </div>
                <div className="bg-rose-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-rose-600 mb-1">服药天数</p>
                  <p className="text-3xl font-bold text-rose-700">
                    {weeklyData.medicationDays}
                    <span className="text-base font-normal text-rose-400">天</span>
                  </p>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-warm-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-500" />
                每日详情
              </h3>

              <div className="border border-warm-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-warm-50">
                      <th className="px-4 py-3 text-left font-medium text-warm-600">日期</th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">入园</th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">离园</th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">
                        <Utensils className="w-4 h-4 inline mr-1" />
                        吃饭
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">
                        <Moon className="w-4 h-4 inline mr-1" />
                        午睡
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">
                        <Baby className="w-4 h-4 inline mr-1" />
                        尿布
                      </th>
                      <th className="px-4 py-3 text-center font-medium text-warm-600">
                        <Pill className="w-4 h-4 inline mr-1" />
                        服药
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-50">
                    {weeklyData.weekDays.slice(1, 6).map((day, index) => (
                      <tr key={day.date} className={day.isWeekend ? 'bg-warm-50/50' : ''}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-warm-800">{day.weekday}</div>
                          <div className="text-xs text-warm-400">{day.date.slice(5)}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {day.attendance?.checkInTime ? (
                            <span className="text-mint-600 font-medium">
                              {formatTime(day.attendance.checkInTime)}
                            </span>
                          ) : (
                            <span className="text-warm-300">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {day.attendance?.checkOutTime ? (
                            <span className="text-primary-600 font-medium">
                              {formatTime(day.attendance.checkOutTime)}
                            </span>
                          ) : (
                            <span className="text-warm-300">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center text-warm-600">
                          {day.daily?.lunch || '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-warm-600">
                          {day.daily?.napDuration
                            ? formatNapDuration(day.daily.napDuration)
                            : '-'}
                        </td>
                        <td className="px-4 py-3 text-center text-warm-600">
                          {day.daily ? `${day.daily.diaperCount}次` : '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {day.daily?.medication ? (
                            <span className="text-rose-600">有</span>
                          ) : (
                            <span className="text-warm-300">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex items-center justify-between text-sm text-warm-500">
                <span>老师签字：____________</span>
                <span>家长签字：____________</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print-container {
            margin: 0;
            padding: 0;
          }
          .print-container .shadow-card,
          .print-container .shadow-soft {
            box-shadow: none !important;
          }
          .print-container .rounded-2xl,
          .print-container .rounded-xl {
            border-radius: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

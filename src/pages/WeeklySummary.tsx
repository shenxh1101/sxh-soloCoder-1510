import { useState, useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Printer,
  AlertTriangle,
  Heart,
  ClipboardCheck,
  MessageSquare,
  Filter,
  Users,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import { useWeeklyCommentStore } from '../store/weeklyCommentStore';
import {
  formatDate,
  getWeekDates,
  getWeekdayName,
} from '../utils/date';
import { Child } from '../types';

type DayStatus = 'complete' | 'incomplete' | 'absent';

interface ChildSummary {
  child: Child;
  attendanceDays: number;
  totalDays: number;
  missingRecords: string[];
  hasHealthAlert: boolean;
  healthDetails: string[];
  hasHandoverWarning: boolean;
  handoverDetails: string[];
  hasComment: boolean;
  dayStatuses: DayStatus[];
}

export function WeeklySummary() {
  const children = useChildrenStore((state) => state.children);
  const getRecordsByChildId = useAttendanceStore((state) => state.getRecordsByChildId);
  const getRecordsByDateRange = useDailyRecordStore((state) => state.getRecordsByDateRange);
  const getComment = useWeeklyCommentStore((state) => state.getComment);

  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [filterMode, setFilterMode] = useState<'all' | 'issues'>('all');

  const { start, end, dates } = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + currentWeekOffset * 7);
    return getWeekDates(baseDate);
  }, [currentWeekOffset]);

  const weekStartStr = formatDate(start);
  const weekEndStr = formatDate(end);

  const workWeekDates = useMemo(() => {
    return dates.filter((d) => d.getDay() >= 1 && d.getDay() <= 5);
  }, [dates]);

  const weekDayLabels = useMemo(() => {
    return workWeekDates.map((d) => ({
      date: formatDate(d),
      weekday: getWeekdayName(d),
    }));
  }, [workWeekDates]);

  const summaries = useMemo<ChildSummary[]>(() => {
    return children.map((child) => {
      const attendanceRecords = getRecordsByChildId(child.id);
      const dailyRecords = getRecordsByDateRange(child.id, weekStartStr, weekEndStr);

      let attendanceDays = 0;
      const missingRecords: string[] = [];
      const dayStatuses: DayStatus[] = [];

      workWeekDates.forEach((date) => {
        const dateStr = formatDate(date);
        const weekday = getWeekdayName(date);
        const attendance = attendanceRecords.find((r) => r.date === dateStr);
        const daily = dailyRecords.find((r) => r.date === dateStr);

        if (!attendance?.checkInTime) {
          dayStatuses.push('absent');
          return;
        }

        attendanceDays++;
        const missing: string[] = [];
        if (!daily?.breakfast) missing.push('早餐');
        if (!daily?.lunch) missing.push('午餐');
        if (!daily?.dinner) missing.push('晚餐');
        if (!daily?.napDuration) missing.push('午睡');
        if (daily?.diaperCount === undefined || daily?.diaperCount === null) missing.push('尿布');
        if (daily?.medicationStatus === 'pending') missing.push('用药待确认');

        if (missing.length > 0) {
          missingRecords.push(`${weekday}${missing.join('、')}`);
          dayStatuses.push('incomplete');
        } else {
          dayStatuses.push('complete');
        }
      });

      const healthDetails: string[] = [];
      if (child.allergies) healthDetails.push(`过敏：${child.allergies}`);
      if (child.medicationInfo) healthDetails.push(`用药：${child.medicationInfo}`);
      if (child.healthNotes) healthDetails.push(`健康：${child.healthNotes}`);
      if (child.emergencyNotes) healthDetails.push(`注意：${child.emergencyNotes}`);
      const hasHealthAlert = healthDetails.length > 0;

      const handoverDetails: string[] = [];
      const pendingMedDays = workWeekDates.filter((date) => {
        const dateStr = formatDate(date);
        const daily = dailyRecords.find((r) => r.date === dateStr);
        const attendance = attendanceRecords.find((r) => r.date === dateStr);
        return attendance?.checkInTime && daily?.medicationStatus === 'pending';
      });
      if (pendingMedDays.length > 0) {
        handoverDetails.push(
          `待确认用药：${pendingMedDays.map((d) => getWeekdayName(d)).join('、')}`
        );
      }

      if (hasHealthAlert) {
        const unconfirmedDays = workWeekDates.filter((date) => {
          const dateStr = formatDate(date);
          const attendance = attendanceRecords.find((r) => r.date === dateStr);
          return attendance?.checkInTime && !attendance.handoverConfirmed;
        });
        if (unconfirmedDays.length > 0) {
          handoverDetails.push(
            `健康信息未交接：${unconfirmedDays.map((d) => getWeekdayName(d)).join('、')}`
          );
        }
      }
      const hasHandoverWarning = handoverDetails.length > 0;

      const comment = getComment(child.id, weekStartStr, weekEndStr);
      const hasComment = !!comment?.comment;

      return {
        child,
        attendanceDays,
        totalDays: 5,
        missingRecords,
        hasHealthAlert,
        healthDetails,
        hasHandoverWarning,
        handoverDetails,
        hasComment,
        dayStatuses,
      };
    });
  }, [children, workWeekDates, weekStartStr, weekEndStr, getRecordsByChildId, getRecordsByDateRange, getComment]);

  const filteredSummaries = useMemo(() => {
    if (filterMode === 'all') return summaries;
    return summaries.filter(
      (s) => s.missingRecords.length > 0 || s.hasHealthAlert || s.hasHandoverWarning || !s.hasComment
    );
  }, [summaries, filterMode]);

  const totalChildren = children.length;
  const totalAttendanceSlots = totalChildren * 5;
  const totalAttended = summaries.reduce((sum, s) => sum + s.attendanceDays, 0);
  const attendanceRate = totalAttendanceSlots > 0
    ? Math.round((totalAttended / totalAttendanceSlots) * 100)
    : 0;

  const totalRecordSlots = summaries.reduce((sum, s) => {
    return sum + s.attendanceDays * 4;
  }, 0);
  const missingCount = summaries.reduce((sum, s) => {
    return sum + s.missingRecords.length;
  }, 0);
  const completionRate = totalRecordSlots > 0
    ? Math.round(((totalRecordSlots - missingCount) / totalRecordSlots) * 100)
    : 100;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">周末前汇总</h1>
          <p className="text-warm-500 mt-1">班级周汇总，离园前检查确认</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft no-print"
        >
          <Printer className="w-5 h-5" />
          打印汇总
        </button>
      </div>

      <div className="flex items-center justify-between no-print">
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
            <span className="text-sm text-warm-400 ml-1">（周一至周五）</span>
          </div>
          <button
            onClick={() => setCurrentWeekOffset((o) => o + 1)}
            disabled={currentWeekOffset >= 0}
            className="p-2.5 text-warm-500 hover:text-warm-700 hover:bg-warm-50 rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => setFilterMode((m) => (m === 'all' ? 'issues' : 'all'))}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
            filterMode === 'issues'
              ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-300'
              : 'bg-warm-100 text-warm-700 hover:bg-warm-200'
          }`}
        >
          <Filter className="w-4 h-4" />
          {filterMode === 'all' ? '全部孩子' : '仅看问题'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Users className="w-5 h-5 text-primary-500" />
            <span className="text-sm text-warm-500">班级人数</span>
          </div>
          <p className="text-3xl font-bold text-primary-700">{totalChildren}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-mint-500" />
            <span className="text-sm text-warm-500">出勤率</span>
          </div>
          <p className="text-3xl font-bold text-mint-700">{attendanceRate}%</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ClipboardCheck className="w-5 h-5 text-sky-500" />
            <span className="text-sm text-warm-500">记录完成率</span>
          </div>
          <p className="text-3xl font-bold text-sky-700">{completionRate}%</p>
        </div>
      </div>

      {filteredSummaries.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100">
          <div className="text-5xl mb-4">
            {filterMode === 'issues' ? '✅' : '📋'}
          </div>
          <p className="text-warm-500">
            {filterMode === 'issues' ? '本周所有记录完好，无遗漏！' : '暂无孩子数据'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSummaries.map((summary, index) => (
            <ChildSummaryCard
              key={summary.child.id}
              summary={summary}
              weekDayLabels={weekDayLabels}
              index={index}
            />
          ))}
        </div>
      )}

      <style>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .grid-cols-1 {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </div>
  );
}

function ChildSummaryCard({
  summary,
  weekDayLabels,
  index,
}: {
  summary: ChildSummary;
  weekDayLabels: { date: string; weekday: string }[];
  index: number;
}) {
  const { child, attendanceDays, totalDays, missingRecords, hasHealthAlert, healthDetails, hasHandoverWarning, handoverDetails, hasComment, dayStatuses } = summary;

  return (
    <div
      className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden animate-slide-up"
      style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
    >
      <div className="p-4 bg-gradient-to-r from-primary-50 to-white border-b border-warm-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-2xl shadow-sm">
              {child.avatar}
            </div>
            <div>
              <h3 className="font-bold text-warm-900">{child.name}</h3>
              <p className="text-xs text-warm-500">
                出勤 <span className="font-semibold text-primary-600">{attendanceDays}</span>/{totalDays} 天
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {hasHealthAlert && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-xs font-medium">
                <Heart className="w-3 h-3" />
                健康
              </span>
            )}
            {hasHandoverWarning && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                <AlertTriangle className="w-3 h-3" />
                交接
              </span>
            )}
            {hasComment ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-mint-100 text-mint-700 rounded-full text-xs font-medium">
                <MessageSquare className="w-3 h-3" />
                评语
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-warm-100 text-warm-500 rounded-full text-xs font-medium">
                <MessageSquare className="w-3 h-3" />
                缺评语
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3">
          {weekDayLabels.map((day, i) => (
            <div
              key={day.date}
              className={`flex-1 text-center py-1 rounded-lg text-xs font-medium ${
                dayStatuses[i] === 'complete'
                  ? 'bg-mint-100 text-mint-700'
                  : dayStatuses[i] === 'incomplete'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-warm-100 text-warm-400'
              }`}
              title={`${day.weekday} ${day.date}`}
            >
              {day.weekday.replace('周', '')}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {missingRecords.length > 0 && (
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <XCircle className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-700">缺记录</span>
            </div>
            <div className="space-y-1">
              {missingRecords.map((record, i) => (
                <p key={i} className="text-xs text-amber-700 ml-[22px]">
                  缺：{record}
                </p>
              ))}
            </div>
          </div>
        )}

        {hasHealthAlert && (
          <div className="bg-rose-50 rounded-xl p-3 border border-rose-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Heart className="w-4 h-4 text-rose-500" />
              <span className="text-sm font-medium text-rose-700">健康提醒</span>
            </div>
            <div className="space-y-1">
              {healthDetails.map((detail, i) => (
                <p key={i} className="text-xs text-rose-700 ml-[22px]">
                  {detail}
                </p>
              ))}
            </div>
          </div>
        )}

        {hasHandoverWarning && (
          <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-medium text-orange-700">交接事项</span>
            </div>
            <div className="space-y-1">
              {handoverDetails.map((detail, i) => (
                <p key={i} className="text-xs text-orange-700 ml-[22px]">
                  {detail}
                </p>
              ))}
            </div>
          </div>
        )}

        {missingRecords.length === 0 && !hasHealthAlert && !hasHandoverWarning && (
          <div className="flex items-center gap-2 py-2 text-sm text-mint-600">
            <CheckCircle2 className="w-4 h-4" />
            <span>本周记录完整，无异常</span>
          </div>
        )}
      </div>
    </div>
  );
}

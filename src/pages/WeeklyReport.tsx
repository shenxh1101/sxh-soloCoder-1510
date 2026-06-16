import { useState, useMemo, useRef, useEffect } from 'react';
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
  CheckSquare,
  Square,
  Edit3,
  Save,
  Copy,
  Sun,
  Sunset,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import { useWeeklyCommentStore } from '../store/weeklyCommentStore';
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
  const saveComment = useWeeklyCommentStore((state) => state.saveComment);
  const getComment = useWeeklyCommentStore((state) => state.getComment);

  const [selectedChildIds, setSelectedChildIds] = useState<string[]>([]);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [editingCommentChildId, setEditingCommentChildId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (children.length > 0 && selectedChildIds.length === 0) {
      setSelectedChildIds(children.slice(0, 1).map((c) => c.id));
    }
  }, [children, selectedChildIds.length]);

  const { start, end, dates } = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + currentWeekOffset * 7);
    return getWeekDates(baseDate);
  }, [currentWeekOffset]);

  const { start: prevStart, end: prevEnd } = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + (currentWeekOffset - 1) * 7);
    return getWeekDates(baseDate);
  }, [currentWeekOffset]);

  const workWeekDates = useMemo(() => {
    return dates.filter((d) => d.getDay() >= 1 && d.getDay() <= 5);
  }, [dates]);

  const weekStartStr = formatDate(start);
  const weekEndStr = formatDate(end);
  const workWeekEndStr = workWeekDates.length > 0 ? formatDate(workWeekDates[workWeekDates.length - 1]) : weekEndStr;
  const prevWeekStartStr = formatDate(prevStart);
  const prevWeekEndStr = formatDate(prevEnd);

  const selectedChildren = useMemo(() => {
    return children.filter((c) => selectedChildIds.includes(c.id));
  }, [children, selectedChildIds]);

  const toggleChild = (childId: string) => {
    setSelectedChildIds((prev) =>
      prev.includes(childId)
        ? prev.filter((id) => id !== childId)
        : [...prev, childId]
    );
  };

  const selectAll = () => {
    setSelectedChildIds(children.map((c) => c.id));
  };

  const clearAll = () => {
    setSelectedChildIds([]);
  };

  const getWeeklyData = (child: Child) => {
    const attendanceRecords = getRecordsByChildId(child.id);
    const dailyRecords = getRecordsByDateRange(child.id, weekStartStr, weekEndStr);

    const weekDays = workWeekDates.map((date) => {
      const dateStr = formatDate(date);
      const attendance = attendanceRecords.find((r) => r.date === dateStr);
      const daily = dailyRecords.find((r) => r.date === dateStr);
      return {
        date: dateStr,
        weekday: getWeekdayName(date),
        isWeekend: false,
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

    const comment = getComment(child.id, weekStartStr, workWeekEndStr);
    const prevComment = getComment(child.id, prevWeekStartStr, prevWeekEndStr);

    return {
      weekDays,
      attendanceDays,
      totalDays: 5,
      avgNapDuration,
      totalDiaperCount,
      avgDiaperCount,
      medicationDays,
      comment: comment?.comment || '',
      commentId: comment?.id,
      prevComment: prevComment?.comment || '',
    };
  };

  const handlePrint = () => {
    window.print();
  };

  const startEditComment = (childId: string, currentComment: string) => {
    setEditingCommentChildId(childId);
    setCommentText(currentComment);
  };

  const handleSaveComment = (childId: string, commentId?: string) => {
    saveComment({
      id: commentId,
      childId,
      weekStart: weekStartStr,
      weekEnd: workWeekEndStr,
      comment: commentText,
    });
    setEditingCommentChildId(null);
    setCommentText('');
  };

  const handleCopyPrevComment = (prevComment: string) => {
    if (prevComment) {
      setCommentText(prevComment);
    }
  };

  const hasAnyHealthInfo = (child: Child) => {
    return child.healthNotes || child.allergies || child.medicationInfo || child.emergencyNotes;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">周报中心</h1>
          <p className="text-warm-500 mt-1">选择孩子生成周报，支持批量打印</p>
        </div>
        <button
          onClick={handlePrint}
          disabled={selectedChildIds.length === 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Printer className="w-5 h-5" />
          打印周报 ({selectedChildIds.length})
        </button>
      </div>

      <div className="flex items-center gap-4 no-print">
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
              {start.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} - {workWeekDates[workWeekDates.length - 1].toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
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

        <div className="flex items-center gap-2">
          <button
            onClick={selectAll}
            className="px-3 py-1.5 text-sm bg-warm-100 text-warm-700 rounded-lg hover:bg-warm-200 transition-colors"
          >
            全选
          </button>
          <button
            onClick={clearAll}
            className="px-3 py-1.5 text-sm bg-warm-100 text-warm-700 rounded-lg hover:bg-warm-200 transition-colors"
          >
            清空
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-card border border-warm-100 no-print">
        <p className="text-sm text-warm-600 mb-3 font-medium">选择要生成周报的孩子：</p>
        <div className="flex flex-wrap gap-2">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => toggleChild(child.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                selectedChildIds.includes(child.id)
                  ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-400'
                  : 'bg-warm-50 text-warm-700 hover:bg-warm-100'
              }`}
            >
              {selectedChildIds.includes(child.id) ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              <span className="text-lg">{child.avatar}</span>
              <span className="font-medium">{child.name}</span>
            </button>
          ))}
        </div>
      </div>

      {selectedChildren.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100 no-print">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-warm-500">请选择要查看周报的孩子</p>
        </div>
      ) : (
        <div ref={printRef} className="print-container space-y-8">
          {selectedChildren.map((child, index) => {
            const data = getWeeklyData(child);
            const isEditing = editingCommentChildId === child.id;
            return (
              <div
                key={child.id}
                className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden print-page"
                style={{ pageBreakAfter: index < selectedChildren.length - 1 ? 'always' : 'auto' }}
              >
                <div className="p-6 bg-gradient-to-r from-primary-50 to-mint-50 border-b border-warm-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">
                        {child.avatar}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-warm-900">
                          {child.name} 的周报
                        </h2>
                        <p className="text-warm-500">
                          {weekStartStr} 至 {workWeekEndStr}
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
                        {data.attendanceDays}
                        <span className="text-base font-normal text-mint-500">/5天</span>
                      </p>
                    </div>
                    <div className="bg-sky-50 rounded-xl p-4 text-center">
                      <p className="text-sm text-sky-600 mb-1">平均午睡</p>
                      <p className="text-3xl font-bold text-sky-700">
                        {formatNapDuration(data.avgNapDuration)}
                      </p>
                    </div>
                    <div className="bg-primary-50 rounded-xl p-4 text-center">
                      <p className="text-sm text-primary-600 mb-1">换尿布总计</p>
                      <p className="text-3xl font-bold text-primary-700">
                        {data.totalDiaperCount}
                        <span className="text-base font-normal text-primary-400">次</span>
                      </p>
                    </div>
                    <div className="bg-rose-50 rounded-xl p-4 text-center">
                      <p className="text-sm text-rose-600 mb-1">服药天数</p>
                      <p className="text-3xl font-bold text-rose-700">
                        {data.medicationDays}
                        <span className="text-base font-normal text-rose-400">天</span>
                      </p>
                    </div>
                  </div>

                  {hasAnyHealthInfo(child) && (
                    <div className="bg-rose-50 rounded-xl p-4 border border-rose-100 mb-6">
                      <h3 className="text-sm font-semibold text-rose-700 mb-2 flex items-center gap-1">
                        🏥 健康信息（{child.name}）
                      </h3>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-rose-700">
                        {child.allergies && (
                          <div><span className="font-medium">过敏：</span>{child.allergies}</div>
                        )}
                        {child.medicationInfo && (
                          <div><span className="font-medium">常用药：</span>{child.medicationInfo}</div>
                        )}
                        {child.healthNotes && (
                          <div><span className="font-medium">健康：</span>{child.healthNotes}</div>
                        )}
                        {child.emergencyNotes && (
                          <div><span className="font-medium">注意：</span>{child.emergencyNotes}</div>
                        )}
                      </div>
                    </div>
                  )}

                  <h3 className="text-lg font-semibold text-warm-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary-500" />
                    每日详情
                  </h3>

                  <div className="border border-warm-100 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-warm-50">
                          <th className="px-3 py-2.5 text-left font-medium text-warm-600" style={{ width: '8%' }}>日期</th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '7%' }}>入园</th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '7%' }}>离园</th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '10%' }}>
                            <Sun className="w-3.5 h-3.5 inline mr-1 text-orange-400" />
                            早餐
                          </th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '10%' }}>
                            <Utensils className="w-3.5 h-3.5 inline mr-1 text-primary-400" />
                            午餐
                          </th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '10%' }}>
                            <Sunset className="w-3.5 h-3.5 inline mr-1 text-purple-400" />
                            晚/点心
                          </th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '10%' }}>
                            <Moon className="w-3.5 h-3.5 inline mr-1 text-mint-400" />
                            午睡
                          </th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '8%' }}>
                            <Baby className="w-3.5 h-3.5 inline mr-1 text-sky-400" />
                            尿布
                          </th>
                          <th className="px-2 py-2.5 text-center font-medium text-warm-600" style={{ width: '8%' }}>
                            <Pill className="w-3.5 h-3.5 inline mr-1 text-rose-400" />
                            服药
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-warm-50">
                        {data.weekDays.map((day) => (
                          <tr key={day.date} className="hover:bg-warm-50/50">
                            <td className="px-3 py-2.5">
                              <div className="font-medium text-warm-800">{day.weekday}</div>
                              <div className="text-xs text-warm-400">{day.date.slice(5)}</div>
                            </td>
                            <td className="px-2 py-2.5 text-center">
                              {day.attendance?.checkInTime ? (
                                <span className="text-mint-600 font-medium text-xs">
                                  {formatTime(day.attendance.checkInTime)}
                                </span>
                              ) : (
                                <span className="text-warm-300">-</span>
                              )}
                            </td>
                            <td className="px-2 py-2.5 text-center">
                              {day.attendance?.checkOutTime ? (
                                <span className="text-primary-600 font-medium text-xs">
                                  {formatTime(day.attendance.checkOutTime)}
                                </span>
                              ) : (
                                <span className="text-warm-300">-</span>
                              )}
                            </td>
                            <td className="px-2 py-2.5 text-center text-warm-600 text-xs">
                              {day.daily?.breakfast ? (
                                <span className="inline-block max-w-full truncate" title={day.daily.breakfast}>
                                  {day.daily.breakfast.replace('吃了', '')}
                                </span>
                              ) : '-'}
                            </td>
                            <td className="px-2 py-2.5 text-center text-warm-600 text-xs">
                              {day.daily?.lunch ? (
                                <span className="inline-block max-w-full truncate" title={day.daily.lunch}>
                                  {day.daily.lunch.replace('吃了', '')}
                                </span>
                              ) : '-'}
                            </td>
                            <td className="px-2 py-2.5 text-center text-warm-600 text-xs">
                              {day.daily?.dinner ? (
                                <span className="inline-block max-w-full truncate" title={day.daily.dinner}>
                                  {day.daily.dinner.replace('吃了', '')}
                                </span>
                              ) : '-'}
                            </td>
                            <td className="px-2 py-2.5 text-center text-warm-600 text-xs">
                              {day.daily?.napDuration
                                ? formatNapDuration(day.daily.napDuration).replace('小时', 'h').replace('分钟', 'm')
                                : '-'}
                            </td>
                            <td className="px-2 py-2.5 text-center text-warm-600 text-xs">
                              {day.daily ? `${day.daily.diaperCount}次` : '-'}
                            </td>
                            <td className="px-2 py-2.5 text-center text-xs">
                              {day.daily?.medication ? (
                                <span className="text-rose-600 font-medium">有</span>
                              ) : (
                                <span className="text-warm-300">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-warm-900 flex items-center gap-2">
                        ✏️ 老师评语
                      </h3>
                      {!isEditing && (
                        <button
                          onClick={() => startEditComment(child.id, data.comment)}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors no-print"
                        >
                          <Edit3 className="w-4 h-4" />
                          编辑
                        </button>
                      )}
                    </div>
                    {isEditing ? (
                      <div className="space-y-3 no-print">
                        <textarea
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="写下本周孩子的表现、进步、需要家长配合的地方..."
                          rows={4}
                          className="w-full px-4 py-3 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all resize-none"
                        />
                        <div className="flex items-center justify-between">
                          {data.prevComment ? (
                            <button
                              onClick={() => handleCopyPrevComment(data.prevComment)}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm text-mint-600 hover:bg-mint-50 rounded-lg transition-colors"
                            >
                              <Copy className="w-4 h-4" />
                              复制上周评语
                            </button>
                          ) : (
                            <span className="text-xs text-warm-400">上周暂无评语</span>
                          )}
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingCommentChildId(null);
                                setCommentText('');
                              }}
                              className="px-4 py-2 text-warm-600 hover:bg-warm-100 rounded-lg transition-colors"
                            >
                              取消
                            </button>
                            <button
                              onClick={() => handleSaveComment(child.id, data.commentId)}
                              className="flex items-center gap-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                            >
                              <Save className="w-4 h-4" />
                              保存
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-warm-50 rounded-xl p-4 min-h-[80px]">
                        {data.comment ? (
                          <p className="text-warm-700 whitespace-pre-wrap leading-relaxed">{data.comment}</p>
                        ) : (
                          <p className="text-warm-400 italic">暂无评语</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between text-sm text-warm-500">
                    <span>老师签字：____________</span>
                    <span>家长签字：____________</span>
                  </div>
                </div>
              </div>
            );
          })}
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
          .print-page {
            box-shadow: none !important;
            border: 1px solid #e5e5e5 !important;
            margin: 0 !important;
          }
          .print-container {
            gap: 0 !important;
          }
          @page {
            margin: 15mm;
          }
        }
      `}</style>
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Utensils,
  Moon,
  Baby,
  Pill,
  ChevronLeft,
  ChevronRight,
  Save,
  StickyNote,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import { formatDate, formatNapDuration, getTodayDateString } from '../utils/date';
import type { Child, DailyRecord as DailyRecordType } from '../types';

export function DailyRecord() {
  const children = useChildrenStore((state) => state.children);
  const getRecord = useDailyRecordStore((state) => state.getRecord);
  const saveRecord = useDailyRecordStore((state) => state.saveRecord);

  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [healthExpanded, setHealthExpanded] = useState(false);
  const [showOverview, setShowOverview] = useState(true);

  useEffect(() => {
    if (children.length > 0 && !selectedChild) {
      setSelectedChild(children[0]);
    }
  }, [children, selectedChild]);

  const record = selectedChild
    ? getRecord(selectedChild.id, selectedDate)
    : undefined;

  const [formData, setFormData] = useState({
    breakfast: record?.breakfast || '',
    lunch: record?.lunch || '',
    dinner: record?.dinner || '',
    napDuration: record?.napDuration || 0,
    diaperCount: record?.diaperCount || 0,
    medication: record?.medication || '',
    medicationStatus: record?.medicationStatus || 'none' as 'none' | 'taken' | 'pending',
    notes: record?.notes || '',
  });

  useEffect(() => {
    if (selectedChild) {
      const r = getRecord(selectedChild.id, selectedDate);
      setFormData({
        breakfast: r?.breakfast || '',
        lunch: r?.lunch || '',
        dinner: r?.dinner || '',
        napDuration: r?.napDuration || 0,
        diaperCount: r?.diaperCount || 0,
        medication: r?.medication || '',
        medicationStatus: r?.medicationStatus || 'none',
        notes: r?.notes || '',
      });
      setHealthExpanded(false);
    }
  }, [selectedChild?.id, selectedDate, getRecord]);

  const overviewData = useMemo(() => {
    return children.map((child) => {
      const r = getRecord(child.id, selectedDate);
      const missingMeals = [];
      if (!r?.breakfast) missingMeals.push('早餐');
      if (!r?.lunch) missingMeals.push('午餐');
      if (!r?.dinner) missingMeals.push('晚/点心');
      const missingNap = !r || r.napDuration === 0;
      const missingDiaper = !r || r.diaperCount === 0;
      const missingMedication = r?.medicationStatus === 'pending';
      const allComplete =
        r?.breakfast &&
        r?.lunch &&
        r?.dinner &&
        r?.napDuration > 0 &&
        r?.diaperCount > 0 &&
        r?.medicationStatus !== 'pending';
      return {
        child,
        record: r,
        missingMeals,
        missingNap,
        missingDiaper,
        missingMedication,
        allComplete,
      };
    });
  }, [children, selectedDate, getRecord]);

  const completeCount = overviewData.filter((d) => d.allComplete).length;
  const incompleteCount = children.length - completeCount;

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(formatDate(date));
  };

  const handleSave = () => {
    if (!selectedChild) return;

    saveRecord({
      childId: selectedChild.id,
      date: selectedDate,
      ...formData,
    });

    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const mealOptions = ['吃光了', '吃了大半', '吃了一半', '吃了一点', '没怎么吃'];

  const napOptions = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];

  const diaperOptions = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  const isToday = selectedDate === getTodayDateString();

  const hasHealthInfo = selectedChild && (
    selectedChild.allergies ||
    selectedChild.medicationInfo ||
    selectedChild.emergencyNotes ||
    selectedChild.healthNotes
  );

  const hasLongHealthInfo = selectedChild && (
    (selectedChild.healthNotes?.length || 0) > 20 ||
    (selectedChild.allergies?.length || 0) > 20 ||
    (selectedChild.medicationInfo?.length || 0) > 20 ||
    (selectedChild.emergencyNotes?.length || 0) > 20
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">每日记录</h1>
          <p className="text-warm-500 mt-1">记录孩子们每天的生活情况</p>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="bg-white rounded-xl border border-warm-200 flex items-center shadow-card">
          <button
            onClick={() => changeDate(-1)}
            className="p-2.5 text-warm-500 hover:text-warm-700 hover:bg-warm-50 rounded-l-xl transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 px-4 py-2.5 border-x border-warm-100">
            <Calendar className="w-5 h-5 text-primary-500" />
            <span className="font-medium text-warm-800">
              {new Date(selectedDate).toLocaleDateString('zh-CN', {
                month: 'long',
                day: 'numeric',
                weekday: 'long',
              })}
            </span>
            {isToday && (
              <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full font-medium">
                今天
              </span>
            )}
          </div>
          <button
            onClick={() => changeDate(1)}
            disabled={isToday}
            className="p-2.5 text-warm-500 hover:text-warm-700 hover:bg-warm-50 rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <select
            value={selectedChild?.id || ''}
            onChange={(e) => {
              const child = children.find((c) => c.id === e.target.value);
              setSelectedChild(child || null);
            }}
            className="w-full max-w-xs px-4 py-2.5 bg-white border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 shadow-card"
          >
            {children.map((child) => (
              <option key={child.id} value={child.id}>
                {child.avatar} {child.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowOverview(!showOverview)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors shadow-card border ${
            showOverview
              ? 'bg-sky-500 text-white border-sky-500'
              : 'bg-white text-sky-600 border-warm-200 hover:bg-sky-50'
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          班级总览
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${
            showOverview ? 'bg-white/20' : 'bg-warm-100'
          }`}>
            {incompleteCount > 0 ? `${incompleteCount}待填` : '全完成'}
          </span>
        </button>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft"
        >
          <Save className="w-5 h-5" />
          保存记录
        </button>
      </div>

      {showOverview && children.length > 0 && (
        <div className="bg-white rounded-2xl shadow-card border border-warm-100 p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-warm-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-sky-500" />
              班级记录总览
              <span className="text-sm font-normal text-warm-500 ml-2">
                {selectedDate}
              </span>
            </h3>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-mint-600">
                <CheckCircle2 className="w-4 h-4" />
                已完成 {completeCount}
              </span>
              <span className="flex items-center gap-1.5 text-primary-500">
                <AlertCircle className="w-4 h-4" />
                待补 {incompleteCount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {overviewData.map(({ child, allComplete, missingMeals, missingNap, missingDiaper, missingMedication }) => {
              const selected = selectedChild?.id === child.id;
              return (
                <button
                  key={child.id}
                  onClick={() => setSelectedChild(child)}
                  className={`text-left p-3 rounded-xl transition-all border-2 ${
                    selected
                      ? 'ring-2 ring-primary-300 border-primary-200 bg-primary-50'
                      : allComplete
                      ? 'border-mint-100 bg-mint-50/50 hover:border-mint-200'
                      : 'border-warm-100 bg-warm-50 hover:border-primary-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center text-lg shadow-sm">
                      {child.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-warm-900 truncate">{child.name}</p>
                      <p className="text-xs text-warm-400">编号 {child.code}</p>
                    </div>
                    {allComplete ? (
                      <CheckCircle2 className="w-5 h-5 text-mint-500 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-primary-400 shrink-0" />
                    )}
                  </div>

                  {allComplete ? (
                    <p className="text-xs text-mint-600 font-medium">✓ 全部已填</p>
                  ) : (
                    <div className="space-y-1 text-xs">
                      {missingMeals.length > 0 && (
                        <p className="text-primary-500">
                          <Utensils className="w-3 h-3 inline mr-1" />
                          缺：{missingMeals.join('、')}
                        </p>
                      )}
                      {missingNap && (
                        <p className="text-mint-600">
                          <Moon className="w-3 h-3 inline mr-1" />
                          缺：午睡
                        </p>
                      )}
                      {missingDiaper && (
                        <p className="text-sky-600">
                          <Baby className="w-3 h-3 inline mr-1" />
                          缺：尿布
                        </p>
                      )}
                      {missingMedication && (
                        <p className="text-amber-500">
                          <AlertCircle className="w-3 h-3 inline mr-1" />
                          缺：服药待补
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!selectedChild ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100">
          <div className="text-5xl mb-4">👶</div>
          <p className="text-warm-500">请先添加孩子信息</p>
        </div>
      ) : (
        <div className="space-y-4">
          {hasHealthInfo && (
            <div className="bg-rose-50 rounded-2xl border border-rose-100 shadow-card overflow-hidden">
              <button
                onClick={() => setHealthExpanded(!healthExpanded)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <h3 className="flex items-center gap-2 text-base font-semibold text-rose-700">
                  <AlertTriangle className="w-5 h-5" />
                  健康提醒 · {selectedChild.name}
                </h3>
                {hasLongHealthInfo && (
                  <span className="flex items-center gap-1 text-xs text-rose-500">
                    {healthExpanded ? (
                      <><ChevronUp className="w-4 h-4" /> 收起</>
                    ) : (
                      <><ChevronDown className="w-4 h-4" /> 展开</>
                    )}
                  </span>
                )}
              </button>
              <div
                className={`px-4 pb-4 ${
                  !healthExpanded && hasLongHealthInfo ? 'max-h-24 overflow-hidden relative' : ''
                }`}
              >
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  {selectedChild.allergies && (
                    <div className="flex gap-2">
                      <span className="text-rose-500 font-medium shrink-0">过敏源：</span>
                      <span className="text-rose-700">{selectedChild.allergies}</span>
                    </div>
                  )}
                  {selectedChild.medicationInfo && (
                    <div className="flex gap-2">
                      <span className="text-rose-500 font-medium shrink-0">常用药：</span>
                      <span className="text-rose-700">{selectedChild.medicationInfo}</span>
                    </div>
                  )}
                  {selectedChild.healthNotes && (
                    <div className="flex gap-2">
                      <span className="text-rose-500 font-medium shrink-0">健康状况：</span>
                      <span className="text-rose-700">{selectedChild.healthNotes}</span>
                    </div>
                  )}
                  {selectedChild.emergencyNotes && (
                    <div className="flex gap-2">
                      <span className="text-rose-500 font-medium shrink-0">注意事项：</span>
                      <span className="text-rose-700">{selectedChild.emergencyNotes}</span>
                    </div>
                  )}
                </div>
                {!healthExpanded && hasLongHealthInfo && (
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-rose-50 to-transparent pointer-events-none" />
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Utensils className="w-5 h-5 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-warm-900">吃饭情况</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-warm-600 mb-2">
                      🌅 早餐
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mealOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() =>
                            setFormData({ ...formData, breakfast: option })
                          }
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                            formData.breakfast === option
                              ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-300'
                              : 'bg-warm-50 text-warm-600 hover:bg-warm-100'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-warm-600 mb-2">
                      ☀️ 午餐
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mealOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() =>
                            setFormData({ ...formData, lunch: option })
                          }
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                            formData.lunch === option
                              ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-300'
                              : 'bg-warm-50 text-warm-600 hover:bg-warm-100'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-warm-600 mb-2">
                      🌙 晚餐/点心
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {mealOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() =>
                            setFormData({ ...formData, dinner: option })
                          }
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                            formData.dinner === option
                              ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-300'
                              : 'bg-warm-50 text-warm-600 hover:bg-warm-100'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-mint-100 rounded-xl flex items-center justify-center">
                    <Moon className="w-5 h-5 text-mint-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-warm-900">午睡</h3>
                    <p className="text-sm text-warm-500">
                      {formData.napDuration > 0
                        ? formatNapDuration(formData.napDuration)
                        : '未设置'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {napOptions.map((hours) => (
                    <button
                      key={hours}
                      onClick={() =>
                        setFormData({ ...formData, napDuration: hours })
                      }
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        formData.napDuration === hours
                          ? 'bg-mint-500 text-white shadow-soft'
                          : 'bg-warm-50 text-warm-600 hover:bg-mint-50 hover:text-mint-700'
                      }`}
                    >
                      {hours === 0 ? '不睡' : formatNapDuration(hours)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                    <Baby className="w-5 h-5 text-sky-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-warm-900">尿布</h3>
                    <p className="text-sm text-warm-500">
                      今天更换了 {formData.diaperCount} 次
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {diaperOptions.map((count) => (
                    <button
                      key={count}
                      onClick={() =>
                        setFormData({ ...formData, diaperCount: count })
                      }
                      className={`w-12 h-12 rounded-xl text-lg font-bold transition-all ${
                        formData.diaperCount === count
                          ? 'bg-sky-500 text-white shadow-soft'
                          : 'bg-warm-50 text-warm-600 hover:bg-sky-50 hover:text-sky-700'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
                    <Pill className="w-5 h-5 text-rose-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-warm-900">服药情况</h3>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {([
                    { value: 'none' as const, label: '无服药' },
                    { value: 'taken' as const, label: '已服药' },
                    { value: 'pending' as const, label: '待补记录' },
                  ]).map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() =>
                        setFormData({ ...formData, medicationStatus: opt.value })
                      }
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        formData.medicationStatus === opt.value
                          ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-300'
                          : 'bg-warm-50 text-warm-600 hover:bg-warm-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {formData.medicationStatus === 'taken' && (
                  <input
                    type="text"
                    value={formData.medication}
                    onChange={(e) =>
                      setFormData({ ...formData, medication: e.target.value })
                    }
                    placeholder="例如：退烧药 10ml，上午10点服用"
                    className="w-full px-4 py-2.5 bg-warm-50 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400 focus:bg-white transition-all text-sm"
                  />
                )}
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-card border border-warm-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-warm-100 rounded-xl flex items-center justify-center">
                    <StickyNote className="w-5 h-5 text-warm-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-warm-900">其他备注</h3>
                </div>

                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="其他需要记录的内容..."
                  rows={3}
                  className="w-full px-4 py-3 bg-warm-50 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 focus:bg-white transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {showSaveSuccess && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 animate-bounce-soft">
          <div className="px-6 py-3 bg-mint-500 text-white rounded-xl font-medium shadow-lg flex items-center gap-2">
            <span className="text-xl">✓</span>
            记录保存成功！
          </div>
        </div>
      )}
    </div>
  );
}

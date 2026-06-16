import { useState, useEffect } from 'react';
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
        notes: r?.notes || '',
      });
    }
  }, [selectedChild?.id, selectedDate, getRecord]);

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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">每日记录</h1>
          <p className="text-warm-500 mt-1">记录孩子们每天的生活情况</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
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

        <div className="flex-1">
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
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft"
        >
          <Save className="w-5 h-5" />
          保存记录
        </button>
      </div>

      {!selectedChild ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100">
          <div className="text-5xl mb-4">👶</div>
          <p className="text-warm-500">请先添加孩子信息</p>
        </div>
      ) : (
        <div className="space-y-4">
          {hasHealthInfo && (
            <div className="bg-rose-50 rounded-2xl p-5 border border-rose-100 shadow-card">
              <h3 className="flex items-center gap-2 text-base font-semibold text-rose-700 mb-3">
                <AlertTriangle className="w-5 h-5" />
                健康提醒 · {selectedChild.name}
              </h3>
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

                <textarea
                  value={formData.medication}
                  onChange={(e) =>
                    setFormData({ ...formData, medication: e.target.value })
                  }
                  placeholder="例如：退烧药 10ml，上午10点服用"
                  rows={3}
                  className="w-full px-4 py-3 bg-warm-50 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 focus:bg-white transition-all resize-none"
                />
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

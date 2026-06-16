import { useState, useMemo } from 'react';
import {
  Search,
  ArrowRightCircle,
  LogIn,
  LogOut,
  Clock,
  User,
  MessageSquare,
  Phone,
  FileText,
  Heart,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
} from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { useAttendanceStore } from '../store/attendanceStore';
import { useDailyRecordStore } from '../store/dailyRecordStore';
import { formatTime, getTodayDateString } from '../utils/date';
import { Child, AttendanceStatus } from '../types';

type TabType = 'check-in' | 'check-out';

export function Attendance() {
  const children = useChildrenStore((state) => state.children);
  const guardians = useChildrenStore((state) => state.guardians);
  const getGuardiansByChildId = useChildrenStore((state) => state.getGuardiansByChildId);
  const checkIn = useAttendanceStore((state) => state.checkIn);
  const checkOut = useAttendanceStore((state) => state.checkOut);
  const getAttendanceStatus = useAttendanceStore((state) => state.getAttendanceStatus);
  const getTodayRecord = useAttendanceStore((state) => state.getTodayRecord);
  const confirmHandover = useAttendanceStore((state) => state.confirmHandover);
  const getRecord = useDailyRecordStore((state) => state.getRecord);

  const [activeTab, setActiveTab] = useState<TabType>('check-in');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [checkInNote, setCheckInNote] = useState('');
  const [selectedGuardianId, setSelectedGuardianId] = useState<string | null>(null);
  const [selectedGuardianName, setSelectedGuardianName] = useState<string | null>(null);
  const [pickupNote, setPickupNote] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [healthExpanded, setHealthExpanded] = useState(false);
  const [handoverConfirmed, setHandoverConfirmed] = useState(false);

  const today = getTodayDateString();

  const filteredChildren = useMemo(() => {
    let list = children;

    if (searchQuery) {
      list = children.filter(
        (c) =>
          c.name.includes(searchQuery) ||
          c.code.includes(searchQuery)
      );
    }

    if (activeTab === 'check-in') {
      list = list.filter(
        (c) => getAttendanceStatus(c.id, today) === 'not-checked-in'
      );
    } else if (activeTab === 'check-out') {
      list = list.filter(
        (c) => getAttendanceStatus(c.id, today) === 'checked-in'
      );
    }

    return list;
  }, [children, searchQuery, activeTab, today, getAttendanceStatus]);

  const childGuardians = selectedChild ? getGuardiansByChildId(selectedChild.id) : [];

  const handleCheckIn = () => {
    if (!selectedChild) return;
    checkIn(selectedChild.id, checkInNote);
    showSuccessMessage(`${selectedChild.name} 入园登记成功！`);
    resetForm();
  };

  const handleCheckOut = () => {
    if (!selectedChild) return;
    checkOut(selectedChild.id, selectedGuardianId, selectedGuardianName, pickupNote);
    if (handoverConfirmed) {
      confirmHandover(selectedChild.id);
    }
    showSuccessMessage(`${selectedChild.name} 离园登记成功！`);
    resetForm();
  };

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const resetForm = () => {
    setSelectedChild(null);
    setCheckInNote('');
    setSelectedGuardianId(null);
    setSelectedGuardianName(null);
    setPickupNote('');
    setHandoverConfirmed(false);
  };

  const selectChild = (child: Child) => {
    setSelectedChild(child);
    setCheckInNote('');
    setPickupNote('');
    setHealthExpanded(false);
    setHandoverConfirmed(false);
    if (activeTab === 'check-out') {
      const childGuardians = getGuardiansByChildId(child.id);
      if (childGuardians.length > 0) {
        setSelectedGuardianId(childGuardians[0].id);
        setSelectedGuardianName(childGuardians[0].name);
      } else {
        setSelectedGuardianId(null);
        setSelectedGuardianName(null);
      }
    }
  };

  const hasHealthInfo = (child: Child) => {
    return !!(child.healthNotes || child.allergies || child.medicationInfo || child.emergencyNotes);
  };

  const hasLongHealthInfo = (child: Child) => {
    return (
      (child.healthNotes?.length || 0) > 20 ||
      (child.allergies?.length || 0) > 20 ||
      (child.medicationInfo?.length || 0) > 20 ||
      (child.emergencyNotes?.length || 0) > 20
    );
  };

  const getHandoverReminders = (child: Child): string[] => {
    const reminders: string[] = [];
    const dailyRecord = getRecord(child.id, today);
    if (dailyRecord?.medicationStatus === 'pending') {
      reminders.push('⚠️ 今日有待补服药记录');
    }
    if (child.healthNotes || child.allergies || child.medicationInfo || child.emergencyNotes) {
      reminders.push('📋 有健康注意事项需交接');
    }
    return reminders;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">接送登记</h1>
        <p className="text-warm-500 mt-1">
          今天是 {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </p>
      </div>

      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-warm-100 shadow-card w-fit">
        <button
          onClick={() => {
            setActiveTab('check-in');
            resetForm();
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
            activeTab === 'check-in'
              ? 'bg-mint-500 text-white shadow-soft'
              : 'text-warm-600 hover:bg-warm-50'
          }`}
        >
          <LogIn className="w-5 h-5" />
          入园登记
        </button>
        <button
          onClick={() => {
            setActiveTab('check-out');
            resetForm();
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
            activeTab === 'check-out'
              ? 'bg-primary-500 text-white shadow-soft'
              : 'text-warm-600 hover:bg-warm-50'
          }`}
        >
          <LogOut className="w-5 h-5" />
          离园登记
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-warm-100">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-400" />
              <input
                type="text"
                placeholder={activeTab === 'check-in' ? '搜索孩子姓名或编号...' : '输入孩子姓名查找...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-warm-50 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-96">
            {filteredChildren.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl mb-3">
                  {activeTab === 'check-in' ? '✅' : '🏠'}
                </div>
                <p className="text-warm-500">
                  {activeTab === 'check-in'
                    ? '所有孩子都已入园'
                    : '没有孩子在园'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-warm-50">
                {filteredChildren.map((child, index) => {
                  const status = getAttendanceStatus(child.id, today);
                  const record = getTodayRecord(child.id);
                  return (
                    <button
                      key={child.id}
                      onClick={() => selectChild(child)}
                      className={`w-full flex items-center justify-between p-4 text-left hover:bg-warm-50/80 transition-all animate-slide-up ${
                        selectedChild?.id === child.id
                          ? 'bg-primary-50 ring-2 ring-primary-300'
                          : ''
                      }`}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 bg-primary-100 rounded-xl flex items-center justify-center text-xl">
                          {child.avatar}
                        </div>
                        <div>
                          <p className="font-medium text-warm-900">{child.name}</p>
                          <p className="text-sm text-warm-500">编号: {child.code}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        {status === 'checked-in' && record?.checkInTime && (
                          <p className="text-sm text-mint-600 font-medium">
                            入园 {formatTime(record.checkInTime)}
                          </p>
                        )}
                        <ArrowRightCircle className="w-5 h-5 text-warm-300 ml-auto mt-1" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card border border-warm-100 p-6">
          {!selectedChild ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="text-5xl mb-4">👆</div>
              <p className="text-warm-500">
                请从左侧选择孩子
                <br />
                进行{activeTab === 'check-in' ? '入园' : '离园'}登记
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-warm-100">
                <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center text-3xl">
                  {selectedChild.avatar}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-warm-900">
                    {selectedChild.name}
                  </h3>
                  <p className="text-warm-500">
                    {selectedChild.gender} · {selectedChild.age}岁
                  </p>
                </div>
              </div>

              {hasHealthInfo(selectedChild) && (
                <div className="bg-rose-50 rounded-xl border border-rose-100 overflow-hidden">
                  <button
                    onClick={() => setHealthExpanded(!healthExpanded)}
                    className="w-full flex items-center justify-between p-3 text-left"
                  >
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                      <AlertTriangle className="w-4 h-4" />
                      健康提醒（{selectedChild.name}）
                    </h4>
                    {hasLongHealthInfo(selectedChild) && (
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
                    className={`px-3 pb-3 ${
                      !healthExpanded && hasLongHealthInfo(selectedChild) ? 'max-h-24 overflow-hidden relative' : ''
                    }`}
                  >
                    <div className="space-y-1.5 text-sm">
                      {selectedChild.allergies && (
                        <div className="flex gap-2">
                          <span className="text-rose-500 font-medium shrink-0 w-16">过敏源：</span>
                          <span className="text-rose-700">{selectedChild.allergies}</span>
                        </div>
                      )}
                      {selectedChild.medicationInfo && (
                        <div className="flex gap-2">
                          <span className="text-rose-500 font-medium shrink-0 w-16">常用药：</span>
                          <span className="text-rose-700">{selectedChild.medicationInfo}</span>
                        </div>
                      )}
                      {selectedChild.healthNotes && (
                        <div className="flex gap-2">
                          <span className="text-rose-500 font-medium shrink-0 w-16">健康：</span>
                          <span className="text-rose-700">{selectedChild.healthNotes}</span>
                        </div>
                      )}
                      {selectedChild.emergencyNotes && (
                        <div className="flex gap-2">
                          <span className="text-rose-500 font-medium shrink-0 w-16">注意：</span>
                          <span className="text-rose-700">{selectedChild.emergencyNotes}</span>
                        </div>
                      )}
                    </div>
                    {!healthExpanded && hasLongHealthInfo(selectedChild) && (
                      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-rose-50 to-transparent pointer-events-none" />
                    )}
                  </div>
                </div>
              )}

              {getHandoverReminders(selectedChild).length > 0 && (
                <div className="bg-amber-50 rounded-xl border border-amber-100 p-3">
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-2">
                    <ClipboardCheck className="w-4 h-4" />
                    交接提醒
                  </h4>
                  <div className="space-y-1">
                    {getHandoverReminders(selectedChild).map((reminder, i) => (
                      <p key={i} className="text-sm text-amber-700">{reminder}</p>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'check-in' && (
                <>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-warm-700 mb-2">
                      <Clock className="w-4 h-4" />
                      入园时间
                    </label>
                    <div className="px-4 py-3 bg-mint-50 text-mint-700 rounded-xl font-medium">
                      {formatTime(new Date())}
                      <span className="text-sm text-mint-500 ml-2">（当前时间）</span>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-warm-700 mb-2">
                      <MessageSquare className="w-4 h-4" />
                      家长备注
                    </label>
                    <textarea
                      value={checkInNote}
                      onChange={(e) => setCheckInNote(e.target.value)}
                      placeholder="例如：今天有点咳嗽，麻烦多留意..."
                      rows={3}
                      className="w-full px-4 py-3 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all resize-none"
                    />
                  </div>

                  <button
                    onClick={handleCheckIn}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mint-500 to-mint-600 text-white rounded-xl font-semibold text-lg hover:from-mint-600 hover:to-mint-700 transition-all shadow-soft hover:shadow-soft-hover active:scale-[0.98]"
                  >
                    <LogIn className="w-6 h-6" />
                    确认入园
                  </button>
                </>
              )}

              {activeTab === 'check-out' && (
                <>
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-warm-700 mb-2">
                      <Clock className="w-4 h-4" />
                      离园时间
                    </label>
                    <div className="px-4 py-3 bg-primary-50 text-primary-700 rounded-xl font-medium">
                      {formatTime(new Date())}
                      <span className="text-sm text-primary-400 ml-2">（当前时间）</span>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-warm-700 mb-3">
                      <User className="w-4 h-4" />
                      接送人
                    </label>
                    {childGuardians.length === 0 ? (
                      <div className="p-4 bg-warm-50 rounded-xl text-center">
                        <p className="text-sm text-warm-500">
                          还没有添加接送人
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {childGuardians.map((guardian) => (
                          <button
                            key={guardian.id}
                            onClick={() => {
                              setSelectedGuardianId(guardian.id);
                              setSelectedGuardianName(guardian.name);
                            }}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                              selectedGuardianId === guardian.id
                                ? 'bg-primary-100 ring-2 ring-primary-400 text-primary-800'
                                : 'bg-warm-50 hover:bg-warm-100 text-warm-700'
                            }`}
                          >
                            <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-sm">
                              <User className="w-5 h-5 text-warm-400" />
                            </div>
                            <div className="text-left flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold">{guardian.name}</p>
                                <span className="px-2 py-0.5 bg-white/60 text-xs rounded-full">
                                  {guardian.relation}
                                </span>
                              </div>
                              {guardian.phone && (
                                <p className="text-sm opacity-80 flex items-center gap-1 mt-0.5">
                                  <Phone className="w-3.5 h-3.5" />
                                  {guardian.phone}
                                </p>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-warm-700 mb-2">
                      <FileText className="w-4 h-4" />
                      代接说明
                    </label>
                    <textarea
                      value={pickupNote}
                      onChange={(e) => setPickupNote(e.target.value)}
                      placeholder="如有代接情况，请记录代接人信息..."
                      rows={2}
                      className="w-full px-4 py-3 bg-warm-50 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 focus:bg-white transition-all resize-none text-sm"
                    />
                  </div>

                  {getHandoverReminders(selectedChild).length > 0 && (
                    <div className="bg-amber-50 rounded-xl border border-amber-100 p-3">
                      <div className="space-y-1 mb-3">
                        {getHandoverReminders(selectedChild).map((reminder, i) => (
                          <p key={i} className="text-sm text-amber-700">{reminder}</p>
                        ))}
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={handoverConfirmed}
                          onChange={(e) => setHandoverConfirmed(e.target.checked)}
                          className="w-4 h-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="text-sm font-medium text-amber-700">已告知接送人</span>
                      </label>
                    </div>
                  )}

                  <button
                    onClick={handleCheckOut}
                    disabled={!selectedGuardianId}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold text-lg hover:from-primary-600 hover:to-primary-700 transition-all shadow-soft hover:shadow-soft-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <LogOut className="w-6 h-6" />
                    确认离园
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {showSuccess && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 animate-bounce-soft">
          <div className="px-6 py-3 bg-mint-500 text-white rounded-xl font-medium shadow-lg flex items-center gap-2">
            <span className="text-xl">✓</span>
            {successMessage}
          </div>
        </div>
      )}
    </div>
  );
}

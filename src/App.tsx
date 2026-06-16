import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Children } from './pages/Children';
import { ChildDetail } from './pages/ChildDetail';
import { Attendance } from './pages/Attendance';
import { DailyRecord } from './pages/DailyRecord';
import { ParentQuery } from './pages/ParentQuery';
import { WeeklyReport } from './pages/WeeklyReport';
import { WeeklySummary } from './pages/WeeklySummary';
import { useChildrenStore } from './store/childrenStore';
import { useAttendanceStore } from './store/attendanceStore';
import { useDailyRecordStore } from './store/dailyRecordStore';
import { formatDate } from './utils/date';

function App() {
  const addChild = useChildrenStore((state) => state.addChild);
  const addGuardian = useChildrenStore((state) => state.addGuardian);
  const children = useChildrenStore((state) => state.children);
  const checkIn = useAttendanceStore((state) => state.checkIn);
  const checkOut = useAttendanceStore((state) => state.checkOut);
  const records = useAttendanceStore((state) => state.records);
  const saveRecord = useDailyRecordStore((state) => state.saveRecord);
  const dailyRecords = useDailyRecordStore((state) => state.records);

  useEffect(() => {
    if (children.length === 0) {
      const today = new Date();

      const child1 = { name: '小明', code: '001', age: 3, gender: '男' as const, avatar: '🐻', healthNotes: '轻微哮喘，运动后需注意', allergies: '花生、海鲜', medicationInfo: '沙丁胺醇气雾剂', emergencyNotes: '发作时使用气雾剂，严重时拨打120' };
      const child2 = { name: '小红', code: '002', age: 4, gender: '女' as const, avatar: '🐰', healthNotes: '', allergies: '', medicationInfo: '', emergencyNotes: '' };
      const child3 = { name: '小刚', code: '003', age: 2, gender: '男' as const, avatar: '🐶', healthNotes: '牛奶蛋白过敏', allergies: '牛奶、奶制品', medicationInfo: '', emergencyNotes: '不能吃任何含牛奶的食物' };
      const child4 = { name: '小美', code: '004', age: 5, gender: '女' as const, avatar: '🦊', healthNotes: '', allergies: '芒果', medicationInfo: '', emergencyNotes: '' };

      addChild(child1);
      addChild(child2);
      addChild(child3);
      addChild(child4);

      setTimeout(() => {
        const currentChildren = useChildrenStore.getState().children;
        
        const c1 = currentChildren.find((c) => c.code === '001');
        const c2 = currentChildren.find((c) => c.code === '002');
        const c3 = currentChildren.find((c) => c.code === '003');
        const c4 = currentChildren.find((c) => c.code === '004');

        if (c1) {
          addGuardian({ childId: c1.id, name: '张爸爸', relation: '爸爸', phone: '13800138001' });
          addGuardian({ childId: c1.id, name: '王妈妈', relation: '妈妈', phone: '13800138002' });
        }
        if (c2) {
          addGuardian({ childId: c2.id, name: '李妈妈', relation: '妈妈', phone: '13800138003' });
          addGuardian({ childId: c2.id, name: '李奶奶', relation: '奶奶', phone: '13800138004' });
        }
        if (c3) {
          addGuardian({ childId: c3.id, name: '赵爸爸', relation: '爸爸', phone: '13800138005' });
        }
        if (c4) {
          addGuardian({ childId: c4.id, name: '陈妈妈', relation: '妈妈', phone: '13800138006' });
          addGuardian({ childId: c4.id, name: '陈爷爷', relation: '爷爷', phone: '13800138007' });
        }

        const todayStr = formatDate(today);

        if (c1) {
          const checkInTime = new Date(today);
          checkInTime.setHours(8, 15, 0);
          checkIn(c1.id, '今天有点轻微咳嗽，麻烦多留意', checkInTime.toISOString());
        }
        if (c2) {
          const checkInTime = new Date(today);
          checkInTime.setHours(7, 50, 0);
          checkIn(c2.id, '', checkInTime.toISOString());
          
          const checkOutTime = new Date(today);
          checkOutTime.setHours(17, 30, 0);
          checkOut(c2.id, null, '李奶奶', '', checkOutTime.toISOString());
        }
        if (c3) {
          const checkInTime = new Date(today);
          checkInTime.setHours(8, 30, 0);
          checkIn(c3.id, '', checkInTime.toISOString());
        }

        if (c1) {
          saveRecord({
            childId: c1.id,
            date: todayStr,
            breakfast: '吃了大半',
            lunch: '吃光了',
            dinner: '',
            napDuration: 2,
            diaperCount: 3,
            medication: '止咳糖浆 5ml，上午10点服用',
            medicationStatus: 'taken',
            notes: '今天精神还不错，咳嗽稍微好点了',
          });
        }
        if (c2) {
          saveRecord({
            childId: c2.id,
            date: todayStr,
            breakfast: '吃光了',
            lunch: '吃光了',
            dinner: '吃了大半',
            napDuration: 2.5,
            diaperCount: 2,
            medication: '',
            medicationStatus: 'none',
            notes: '今天表现很好，午觉睡得很香',
          });
        }
        if (c3) {
          saveRecord({
            childId: c3.id,
            date: todayStr,
            breakfast: '吃了一半',
            lunch: '吃了大半',
            dinner: '',
            napDuration: 1.5,
            diaperCount: 4,
            medication: '',
            medicationStatus: 'pending',
            notes: '',
          });
        }
      }, 100);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/parent-query" element={<ParentQuery />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/children" element={<Children />} />
          <Route path="/children/:id" element={<ChildDetail />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/daily-record" element={<DailyRecord />} />
          <Route path="/weekly-report" element={<WeeklyReport />} />
          <Route path="/weekly-summary" element={<WeeklySummary />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

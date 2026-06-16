export interface Child {
  id: string;
  name: string;
  code: string;
  age: number;
  gender: '男' | '女';
  avatar: string;
  createdAt: string;
  healthNotes: string;
  allergies: string;
  medicationInfo: string;
  emergencyNotes: string;
}

export interface Guardian {
  id: string;
  childId: string;
  name: string;
  relation: string;
  phone: string;
}

export interface AttendanceRecord {
  id: string;
  childId: string;
  date: string;
  checkInTime: string | null;
  checkInNote: string;
  checkOutTime: string | null;
  guardianId: string | null;
  guardianName: string | null;
  pickupNote: string;
  handoverConfirmed: boolean;
}

export interface DailyRecord {
  id: string;
  childId: string;
  date: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  napDuration: number;
  diaperCount: number;
  medication: string;
  medicationStatus: 'none' | 'taken' | 'pending';
  notes: string;
}

export type AttendanceStatus = 'not-checked-in' | 'checked-in' | 'checked-out';

export interface WeeklyReportData {
  child: Child;
  weekStart: string;
  weekEnd: string;
  attendanceDays: number;
  totalDays: number;
  avgNapDuration: number;
  totalDiaperCount: number;
  avgDiaperCount: number;
  medicationCount: number;
  dailyRecords: (DailyRecord & { attendance: AttendanceRecord })[];
}

export interface WeeklyComment {
  id: string;
  childId: string;
  weekStart: string;
  weekEnd: string;
  comment: string;
}

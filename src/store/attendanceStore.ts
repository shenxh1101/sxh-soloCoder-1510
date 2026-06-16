import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AttendanceRecord, AttendanceStatus } from '../types';
import { generateId, getTodayDateString } from '../utils/date';

interface AttendanceState {
  records: AttendanceRecord[];
  checkIn: (childId: string, note?: string, time?: string) => void;
  checkOut: (childId: string, guardianId: string | null, guardianName: string | null, pickupNote?: string, time?: string) => void;
  confirmHandover: (childId: string, date?: string) => void;
  getTodayRecord: (childId: string) => AttendanceRecord | undefined;
  getRecordsByDate: (date: string) => AttendanceRecord[];
  getRecordsByChildId: (childId: string) => AttendanceRecord[];
  getAttendanceStatus: (childId: string, date?: string) => AttendanceStatus;
  updateRecord: (id: string, record: Partial<AttendanceRecord>) => void;
}

export const useAttendanceStore = create<AttendanceState>()(
  persist(
    (set, get) => ({
      records: [],

      checkIn: (childId, note = '', time) => {
        const date = getTodayDateString();
        const existing = get().records.find(
          (r) => r.childId === childId && r.date === date
        );

        if (existing) {
          set((state) => ({
            records: state.records.map((r) =>
              r.id === existing.id
                ? { ...r, checkInTime: time || new Date().toISOString(), checkInNote: note }
                : r
            ),
          }));
        } else {
          const newRecord: AttendanceRecord = {
            id: generateId(),
            childId,
            date,
            checkInTime: time || new Date().toISOString(),
            checkInNote: note,
            checkOutTime: null,
            guardianId: null,
            guardianName: null,
            pickupNote: '',
            handoverConfirmed: false,
          };
          set((state) => ({ records: [...state.records, newRecord] }));
        }
      },

      checkOut: (childId, guardianId, guardianName, pickupNote = '', time) => {
        const date = getTodayDateString();
        const existing = get().records.find(
          (r) => r.childId === childId && r.date === date
        );

        if (existing) {
          set((state) => ({
            records: state.records.map((r) =>
              r.id === existing.id
                ? {
                    ...r,
                    checkOutTime: time || new Date().toISOString(),
                    guardianId,
                    guardianName,
                    pickupNote,
                  }
                : r
            ),
          }));
        }
      },

      getTodayRecord: (childId) => {
        const date = getTodayDateString();
        return get().records.find(
          (r) => r.childId === childId && r.date === date
        );
      },

      getRecordsByDate: (date) => {
        return get().records.filter((r) => r.date === date);
      },

      getRecordsByChildId: (childId) => {
        return get().records.filter((r) => r.childId === childId);
      },

      getAttendanceStatus: (childId, date) => {
        const d = date || getTodayDateString();
        const record = get().records.find(
          (r) => r.childId === childId && r.date === d
        );

        if (!record || !record.checkInTime) return 'not-checked-in';
        if (!record.checkOutTime) return 'checked-in';
        return 'checked-out';
      },

      updateRecord: (id, record) => {
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...record } : r
          ),
        }));
      },

      confirmHandover: (childId, date) => {
        const d = date || getTodayDateString();
        const existing = get().records.find(
          (r) => r.childId === childId && r.date === d
        );
        if (existing) {
          set((state) => ({
            records: state.records.map((r) =>
              r.id === existing.id ? { ...r, handoverConfirmed: true } : r
            ),
          }));
        }
      },
    }),
    {
      name: 'nursery-attendance-storage',
    }
  )
);

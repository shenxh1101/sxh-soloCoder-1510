import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DailyRecord } from '../types';
import { generateId, getTodayDateString } from '../utils/date';

interface DailyRecordState {
  records: DailyRecord[];
  saveRecord: (record: Omit<DailyRecord, 'id'> & { id?: string }) => void;
  getRecord: (childId: string, date?: string) => DailyRecord | undefined;
  getRecordsByChildId: (childId: string) => DailyRecord[];
  getRecordsByDate: (date: string) => DailyRecord[];
  getRecordsByDateRange: (childId: string, startDate: string, endDate: string) => DailyRecord[];
}

export const useDailyRecordStore = create<DailyRecordState>()(
  persist(
    (set, get) => ({
      records: [],

      saveRecord: (record) => {
        const date = record.date || getTodayDateString();
        const existing = record.id
          ? get().records.find((r) => r.id === record.id)
          : get().records.find((r) => r.childId === record.childId && r.date === date);

        if (existing) {
          set((state) => ({
            records: state.records.map((r) =>
              r.id === existing.id ? { ...r, ...record, id: existing.id } : r
            ),
          }));
        } else {
          const newRecord: DailyRecord = {
            id: record.id || generateId(),
            childId: record.childId,
            date,
            breakfast: record.breakfast || '',
            lunch: record.lunch || '',
            dinner: record.dinner || '',
            napDuration: record.napDuration || 0,
            diaperCount: record.diaperCount || 0,
            medication: record.medication || '',
            medicationStatus: record.medicationStatus || 'none',
            notes: record.notes || '',
          };
          set((state) => ({ records: [...state.records, newRecord] }));
        }
      },

      getRecord: (childId, date) => {
        const d = date || getTodayDateString();
        return get().records.find(
          (r) => r.childId === childId && r.date === d
        );
      },

      getRecordsByChildId: (childId) => {
        return get().records.filter((r) => r.childId === childId);
      },

      getRecordsByDate: (date) => {
        return get().records.filter((r) => r.date === date);
      },

      getRecordsByDateRange: (childId, startDate, endDate) => {
        return get().records.filter(
          (r) => r.childId === childId && r.date >= startDate && r.date <= endDate
        );
      },
    }),
    {
      name: 'nursery-daily-record-storage',
    }
  )
);

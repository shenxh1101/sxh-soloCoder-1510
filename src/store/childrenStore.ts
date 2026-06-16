import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Child, Guardian } from '../types';
import { generateId } from '../utils/date';

interface ChildrenState {
  children: Child[];
  guardians: Guardian[];
  addChild: (child: Omit<Child, 'id' | 'createdAt'>) => boolean;
  updateChild: (id: string, child: Partial<Child>) => boolean;
  deleteChild: (id: string) => void;
  getChildById: (id: string) => Child | undefined;
  getChildByCode: (code: string) => Child | undefined;
  isCodeAvailable: (code: string, excludeId?: string) => boolean;
  addGuardian: (guardian: Omit<Guardian, 'id'>) => void;
  updateGuardian: (id: string, guardian: Partial<Guardian>) => void;
  deleteGuardian: (id: string) => void;
  getGuardiansByChildId: (childId: string) => Guardian[];
}

export const useChildrenStore = create<ChildrenState>()(
  persist(
    (set, get) => ({
      children: [],
      guardians: [],

      addChild: (child) => {
        if (!get().isCodeAvailable(child.code)) {
          return false;
        }
        const newChild: Child = {
          ...child,
          id: generateId(),
          createdAt: new Date().toISOString(),
          healthNotes: child.healthNotes || '',
          allergies: child.allergies || '',
          medicationInfo: child.medicationInfo || '',
          emergencyNotes: child.emergencyNotes || '',
        };
        set((state) => ({ children: [...state.children, newChild] }));
        return true;
      },

      updateChild: (id, child) => {
        if (child.code && !get().isCodeAvailable(child.code, id)) {
          return false;
        }
        set((state) => ({
          children: state.children.map((c) =>
            c.id === id ? { ...c, ...child } : c
          ),
        }));
        return true;
      },

      deleteChild: (id) => {
        set((state) => ({
          children: state.children.filter((c) => c.id !== id),
          guardians: state.guardians.filter((g) => g.childId !== id),
        }));
      },

      getChildById: (id) => {
        return get().children.find((c) => c.id === id);
      },

      getChildByCode: (code) => {
        return get().children.find((c) => c.code === code);
      },

      isCodeAvailable: (code, excludeId) => {
        const existing = get().children.find((c) => c.code === code);
        if (!existing) return true;
        if (excludeId && existing.id === excludeId) return true;
        return false;
      },

      addGuardian: (guardian) => {
        const newGuardian: Guardian = {
          ...guardian,
          id: generateId(),
        };
        set((state) => ({ guardians: [...state.guardians, newGuardian] }));
      },

      updateGuardian: (id, guardian) => {
        set((state) => ({
          guardians: state.guardians.map((g) =>
            g.id === id ? { ...g, ...guardian } : g
          ),
        }));
      },

      deleteGuardian: (id) => {
        set((state) => ({
          guardians: state.guardians.filter((g) => g.id !== id),
        }));
      },

      getGuardiansByChildId: (childId) => {
        return get().guardians.filter((g) => g.childId === childId);
      },
    }),
    {
      name: 'nursery-children-storage',
    }
  )
);

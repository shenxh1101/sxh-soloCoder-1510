import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WeeklyComment } from '../types';
import { generateId } from '../utils/date';

interface WeeklyCommentState {
  comments: WeeklyComment[];
  saveComment: (comment: Omit<WeeklyComment, 'id'> & { id?: string }) => void;
  getComment: (childId: string, weekStart: string, weekEnd: string) => WeeklyComment | undefined;
  getCommentsByChildId: (childId: string) => WeeklyComment[];
}

export const useWeeklyCommentStore = create<WeeklyCommentState>()(
  persist(
    (set, get) => ({
      comments: [],

      saveComment: (comment) => {
        const existing = comment.id
          ? get().comments.find((c) => c.id === comment.id)
          : get().comments.find(
              (c) =>
                c.childId === comment.childId &&
                c.weekStart === comment.weekStart &&
                c.weekEnd === comment.weekEnd
            );

        if (existing) {
          set((state) => ({
            comments: state.comments.map((c) =>
              c.id === existing.id ? { ...c, ...comment, id: existing.id } : c
            ),
          }));
        } else {
          const newComment: WeeklyComment = {
            id: comment.id || generateId(),
            childId: comment.childId,
            weekStart: comment.weekStart,
            weekEnd: comment.weekEnd,
            comment: comment.comment || '',
          };
          set((state) => ({ comments: [...state.comments, newComment] }));
        }
      },

      getComment: (childId, weekStart, weekEnd) => {
        return get().comments.find(
          (c) =>
            c.childId === childId && c.weekStart === weekStart && c.weekEnd === weekEnd
        );
      },

      getCommentsByChildId: (childId) => {
        return get().comments.filter((c) => c.childId === childId);
      },
    }),
    {
      name: 'nursery-weekly-comment-storage',
    }
  )
);

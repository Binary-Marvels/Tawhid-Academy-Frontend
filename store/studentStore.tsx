import { create } from 'zustand';
import dayjs from 'dayjs';
import { StudentStoreActions, StudentStoreState } from './studentStore.interface';

const useStudentStore = create<StudentStoreState & StudentStoreActions>((set) => ({
  // Selected Student ID
  selectedStudentId: null,
  setSelectedStudentId: (value: number | null | undefined) => set({ selectedStudentId: value }),
  // Selected Student Points
  studentPoints: null,
  setStudentPoints: (value: number | null | undefined) => set({ studentPoints: value }),
  // Selected Student Stats
  studentStats: null,
  setStudentStats: (value: any) => set({ studentStats: value }),
  // Selected Student Stats Start Date
  studentStatStartDate: dayjs().startOf('month').startOf('day'),
  setStudentStatStartDate: (value: any) => set({ studentStatStartDate: value }),
  // Selected Student Stats End Date
  studentStatEndDate: dayjs().endOf('month').endOf('day'),
  setStudentStatEndDate: (value: any) => set({ studentStatEndDate: value }),
  // Selected Student Name
  selectedStudentName: '',
  setSelectedStudentName: (value: string) => set({ selectedStudentName: value }),
  reset: () => set({
      selectedStudentId: null,
      selectedStudentName: '',
    }),
  // Stats Refetch
  studentStatsRefetch: null,
  setStudentStatsRefetch: (fn:any) => set({ studentStatsRefetch: fn }),
  // Stats Refetch
  studentSessionsRefetch: null,
  setStudentSessionsRefetch: (fn:any) => set({ studentSessionsRefetch: fn }),
  // Stats Refetch
  studentProgressRefetch: null,
  setStudentProgressRefetch: (fn:any) => set({ studentProgressRefetch: fn }),
  // Reports Refetch
  studentReportsRefetch: null,
  setStudentReportsRefetch: (fn:any) => set({ studentReportsRefetch: fn }),
  // Reports Refetch
  studentActivityStatus: 'ALL',
  setStudentActivityStatus: (fn:any) => set({ studentActivityStatus: fn }),
}));

export default useStudentStore;

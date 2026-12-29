import { create } from 'zustand';
import {
 DayjsType, TabsTypes, TeacherStoreActions, TeacherStoreState,
} from './teacherStore.interface';

const useTeacherStore = create<TeacherStoreState & TeacherStoreActions>((set) => ({
  // Selected Teacher ID
  selectedTeacherId: null,
  setSelectedTeacherId: (value: number | null | undefined) => set({ selectedTeacherId: value }),
  // Selected Teacher Name
  selectedTeacherName: '',
  setSelectedTeacherName: (value: string) => set({ selectedTeacherName: value }),
  // Selected Start Date
  startDate: null,
  setStartDate: (value: DayjsType) => set({ startDate: value }),
  // Selected End Date
  endDate: null,
  setEndDate: (value: DayjsType) => set({ endDate: value }),
  // Selected Active Tab
  activeTab: 'STUDENT_NO_SHOW',
  setActiveTab: (value: TabsTypes) => set({ activeTab: value }),
   reset: () => set({
    selectedTeacherId: null,
    selectedTeacherName: '',
    startDate: null,
    endDate: null,
    activeTab: 'STUDENT_NO_SHOW',
  }),
  // Selected Active Tab
  teacherStats: null,
  setTeacherStats: (value: any) => set({ teacherStats: value }),
}));

export default useTeacherStore;

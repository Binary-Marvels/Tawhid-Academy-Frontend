import dayjs from 'dayjs';

export type TabsTypes =
  | 'STUDENT_NO_SHOW'
  | 'TEACHER_NO_SHOW'
  | 'COMPLETE'
  | 'DEMO'
  | 'DEMO_CONVERTED';
export type DayjsType = ReturnType<typeof dayjs>;

export interface TeacherStoreState {
  selectedTeacherId: number | null | undefined;
  selectedTeacherName: string;
  startDate: DayjsType;
  endDate: DayjsType;
  activeTab: TabsTypes;
  teacherStats: any;
}

export interface TeacherStoreActions {
  setSelectedTeacherId: (value: number | null | undefined) => void;
  setSelectedTeacherName: (value: string) => void;
  setStartDate: (value: DayjsType) => void;
  setEndDate: (value: DayjsType) => void;
  setActiveTab: (value: TabsTypes) => void;
  setTeacherStats: (value: any) => void;
}

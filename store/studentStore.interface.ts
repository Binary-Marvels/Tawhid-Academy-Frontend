export interface StudentStoreState {
  selectedStudentId: number | null | undefined;
  studentPoints: number | null | undefined;
  studentStats: any;
  studentStatStartDate: any;
  studentStatEndDate: any;
  selectedStudentName: string;
  studentStatsRefetch: any;
  studentSessionsRefetch: any;
  studentProgressRefetch: any;
  studentReportsRefetch: any;
  studentActivityStatus: any;
}

export interface StudentStoreActions {
  setSelectedStudentId: (value: number | null | undefined) => void;
  setStudentPoints: (value: number | null | undefined) => void;
  setStudentStats: (value: any) => void;
  setStudentStatStartDate: (value: any) => void;
  setStudentStatEndDate: (value: any) => void;
  setSelectedStudentName: (value: string) => void;
  setStudentStatsRefetch: (value: any) => void;
  setStudentSessionsRefetch: (value: any) => void;
  setStudentProgressRefetch: (value: any) => void;
  setStudentReportsRefetch: (value: any) => void;
  setStudentActivityStatus: (value: any) => void;
}

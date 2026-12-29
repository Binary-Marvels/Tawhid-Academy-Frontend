export type ClassType = 'COVER_UP' | 'DEMO' | 'REGULAR' | 'STUDENT_ON_LEAVE';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'PENDING' | 'RESHEDULED';

export interface AttendanceRow {
  key: number | string;
  date: string;
  day: string;
  time: string;
  topic: string;
  classType: ClassType | string;
  teacherName: string;
  status: AttendanceStatus | string;
  remark: string;
  original?: unknown;
}

export interface AttendanceStats {
  total: number;
  attended: number;
  absent: number;
  late: number;
}

export interface EventType {
  allDay: boolean;
  title: string;
  start: string;
  end: string;
  id: string;
  backgroundColor: string;
  borderColor: string;
  extendedProps: ExtendedProps;
  startStr?: any;
  endStr?: any;
  lateMinutes?: any;
}

export interface ExtendedProps {
  users: User[];
  Course: Courses;
  lesson: { id: number; title: string } | null;
  unit: { id: number; title: string } | null;
  courses: { id: number; title: string };
  demoCourse: { id: number; title: string };
  mushafCourse?: { id: number; title: string };
  CompleteLesson: any[];
  LessonAttempt: any[];
  Unit: { id: number; title: string; map: any };
  Lesson: { id: number; title: string; map: any };
  addDate: string;
  timezone: string;
  SkipKey?: string;
  slotType: string;
  status: string;
  notes?: string;
  lateMinutes?: any;
  reason: string;
  repeat: string;
  slotStartTime: string;
  slotEndTime: string;
  id?: number;
  parentSlotId?: number;
  teacherId?: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  startSession?: string;
}

export interface Courses {
  id: number;
  title: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  map: any;
}

export interface User {
  name: string;
  id: number;
  role: string;
  firstName: string;
  lastName: string;
  converted?: string;
}

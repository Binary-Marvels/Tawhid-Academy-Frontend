export interface Courses {
  demoCourseId?: number;
  mushafId?: number;
  courseId?: number;
  id?: number;
  title: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  _count: any;
  CourseSequence?: { id: number; sequence: number };
}

export interface User {
  id: string;
  username: string;
  role: string;
  [key: string]: any;
}

export interface UserData {
  users: User[];
}

export interface AvailableUsers {
  id: number;
  username: string;
  email: string;
  password: string;
  role: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  Student: Student;
  Teacher: Teacher;
}

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
}
export interface Student {
  id: number;
  firstName: string;
  lastName: string;
}

export interface TotalCountsUsersAvailable {
  count: number;
  role: string;
  find: any; // This is the find function we use in sharedTreeSelector component
}

export interface MergedDataByRoleInterface {
  value: string;
  title: string;
  selectable: boolean;
  children: Child[];
  forEach?: any;
}

export interface Child {
  value: number;
  key: string;
  title: string;
}

export interface MergedDataMap {
  [key: string]: {
    value: string;
    children: any[];
  };
}

export interface TransformedDataInterface {
  allCounts: CountItem[];
  users: any;
}

interface CountItem {
  count: number;
  role: string;
}

export interface TramsformedStudent {
  id: number;
  firstName: string;
  lastName: string;
}

export interface TramsformedTeacher {
  id: number;
  firstName: string;
  lastName: string;
  availableTimeStart: number;
  availableTimeEnd: number;
}

export enum Role {
  Student = 'STUDENT',
  Teacher = 'TEACHER',
}

export interface TransformedItem {
  role: SingleRole;
  data: Datum[];
  username: string;
}

export interface Datum {
  id: number;
  username: string;
  email: null | string;
  password: string;
  role: Role;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  Slot: Slot[];
  Student: TramsformedStudent | null;
  Teacher: TramsformedTeacher | null;
}

export interface Slot {
  id: number;
  backgroundColor: string;
  borderColor: string;
  title: string;
  addDate: string;
  isParent: boolean;
  addTimeStart: string;
  addTimeEnd: string;
  timeStartInMin: number;
  timeEndInMin: number;
  timezone: string;
  status: string;
  slotType: string;
  courseId: number;
  repeat: string;
  duration: string;
  notes?: string;
  parentId: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum SingleRole {
  Student = 'STUDENT',
}

export interface ChildItems {
  id: number;
  username: string;
  email: string | null;
  [key: string]: any;
}

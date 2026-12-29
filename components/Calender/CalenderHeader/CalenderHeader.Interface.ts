export interface TeacherInterface {
  id: number;
  username: string;
  email: null | string;
  password: string;
  role: string;
  deleted: boolean;
  Teacher: Teacher;
  createdAt: Date;
  lastName: string;
  timezone: string;
  updatedAt: Date;
  file: string;
  Student: Student;
  File: any;
}

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  timezone: string;
}

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  timezone: string;
}

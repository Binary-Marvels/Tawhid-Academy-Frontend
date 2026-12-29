export interface StudentFormInterface {
  id: number;
  role: string;
  username: string;
  email: string;
  File: InitialValuesInterfaceFile;
  Student: Student;
}

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  fatherName: string;
  age?: string;
  gender?: string;
  dateOfBirth?: any;
  phone: string;
  Teacher: Teacher;
  alternatePhone: string;
  hiringDate: string;
  qualification: string;
  skills: string;
  shiftTimeStart: string;
  shiftTimeEnd: string;
  additionalNotes: string;
  salary: string;
  guardianName: string;
  country: string;
  zoomId: string;
  userId: number;
  timezone: string;
  currency: string;
  price: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  File: FileElement[];
  alternateEmail: string;
  CourseEnrollment: any;
  ReferredStudent: { id: number, StudentName: string } | null;
}

export interface FileElement {
  id: number;
  url: string;
  mimeType: string;
  userId: null;
  teacherId: null;
  schedulerId: null;
  agentId: number;
  hrId: null;
  mainSchedulerId: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Teacher {
  id: number;
  map(arg0: (item: any) => any): any;
}
export interface InitialValuesInterfaceFile {
  url: string;
}

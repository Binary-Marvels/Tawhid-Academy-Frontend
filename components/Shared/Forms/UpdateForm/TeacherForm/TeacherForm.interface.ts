export interface TeacherFormInterface {
  id: number;
  role: string;
  username: string;
  email: string;
  File: InitialValuesInterfaceFile;
  Teacher: Teacher;
}

export interface Teacher {
  id: number;
  firstName: string;
  lastName: string;
  fatherName: string;
  age?: string;
  phone: string;
  alternatePhone: string;
  hiringDate: string;
  qualification: string;
  skills: string;
  availableTimeStart: string;
  availableTimeEnd: string;
  availableTimeEndw: string;
  availableTimeStartw: string;
  additionalNotes: string;
  salary: string;
  PayType: string;
  guardianName: string;
  country: string;
  wageRate: string;
  zoomId: string;
  timezone: string;
  userId: number;
  deleted: boolean;
  isFeatured: boolean;
  mushafId?: number;
  createdAt: string;
  updatedAt: string;
  Scheduler: Scheduler;
  File: FileElement[];
  Course: Course;
  DemoCourse: DemoCourse;
  alternateEmail: string;
  BankDetail?: BankDetail;
  bio?: string;
  aboutMe?: string;
  experience?: string;
  languages?: string[] | string;
  subjects?: string[] | string;
  dateOfBirth?: string;
}
export interface BankDetail {
  accountTitle: string;
  bankName: string;
  iban: string;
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

export interface InitialValuesInterfaceFile {
  url: string;
}

export interface Scheduler {
  id: number;
  lable: string;
  value: string;
  firstName: string;
  lastName: string;
}

export interface Course {
  id: number;
  title: string;
}
export interface DemoCourse {
  id: number;
  title: string;
}

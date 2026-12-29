import { BankDetail } from '../TeacherForm/TeacherForm.interface';

export interface SchedularFormInterface {
  id: number;
  role: string;
  username: string;
  email: string;
  File: InitialValuesInterfaceFile;
  Scheduler: SchedulerInterface;
}

export interface SchedulerInterface {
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
  shiftTimeStart: string;
  shiftTimeEnd: string;
  additionalNotes: string;
  salary: string;
  guardianName: string;
  country: string;
  wageRates: string;
  zoomId: string;
  userId: number;
  timezone: string;
  deleted: boolean;
  MainScheduler: MainScheduler;
  createdAt: string;
  updatedAt: string;
  File: FileElement[];
  alternateEmail: string;
  BankDetail?: BankDetail;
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

export interface MainScheduler {
  id: number;
  firstName: string;
  lastName: string;
}

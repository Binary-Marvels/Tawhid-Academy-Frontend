import { BankDetail } from '../TeacherForm/TeacherForm.interface';

export interface MainSchedularFormInterface {
  id: number;
  role: string;
  username: string;
  email: string;
  File: InitialValuesInterfaceFile;
  MainScheduler: MainSchedularInterface;
}

export interface MainSchedularInterface {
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
  timezone: string;
  guardianName: string;
  country: string;
  wageRates: string;
  scheduler: Scheduler[];
  zoomId: string;
  userId: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  File: FileElement[];
  alternateEmail: string;
  BankDetail?: BankDetail;
}

export interface Scheduler {
  id: number;
  name: string;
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

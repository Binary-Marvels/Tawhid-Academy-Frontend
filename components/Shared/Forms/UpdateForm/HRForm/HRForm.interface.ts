import { BankDetail } from '../TeacherForm/TeacherForm.interface';

export interface HRFormInterface {
  id: number;
  role: string;
  email: string;
  username: string;
  File: HRFormInterfaceFile;
  Hr: Hr;
}

export interface HRFormInterfaceFile {
  url: string;
}

export interface Hr {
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
  timezone: string;
  additionalNotes: string;
  zoomId: string;
  salary?: string;
  userId: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  alternateEmail: string;
  File: FileElement[];
  BankDetail?: BankDetail;
}

export interface FileElement {
  id: number;
  url: string;
  mimeType: string;
  userId: null;
  teacherId: null;
  schedulerId: null;
  agentId: null;
  hrId: number;
  mainSchedulerId: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

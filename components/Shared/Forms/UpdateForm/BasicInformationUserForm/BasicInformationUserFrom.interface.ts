import { BankDetail } from '../TeacherForm/TeacherForm.interface';

export interface InitialValuesInterface {
  id: number;
  role: string;
  username: string;
  email: string;
  File: InitialValuesInterfaceFile;
  Agent: Agent;
  zoomPassword?: string;
  Student?: Student;
}

export interface Student {
  zoomPassword?: string;
}
export interface Agent {
  id: number;
  firstName: string;
  lastName: string;
  fatherName: string;
  age: string;
  phone: string;
  alternatePhone: string;
  hiringDate: string;
  qualification: string;
  skills: string;
  shiftTimeStart: string;
  shiftTimeEnd: string;
  timezone: string;
  additionalNotes: string;
  salary?: string;
  zoomId: string;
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

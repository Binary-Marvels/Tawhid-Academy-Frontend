export interface EditUserInterface {
  firstName?: string;
  lastName?: string;
  fatherName?: string;
  guardianName?: string;
  age?: string;
  gender?: string;
  dateOfBirth?: any;
  role?: string;
  phone?: string;
  alternatePhone?: string;
  hiringDate?: string;
  qualification?: string;
  map?: Record<string, any>;
  skills?: string;
  teacherId?: number;
  shiftTimeStart?: string;
  shiftTimeEnd?: string;
  country?: string;
  availableTimeStart?: string;
  startTime?: string;
  endTime?: string;
  availableTimeEnd?: string;
  schedulerId?: number;
  scheduler?: string;
  mainSchedulerId?: number;
  salary?: string;
  wageRate?: string;
  wageRates?: string;
  availableTime?: string;
  timezone: string;
  isFeatured: boolean;
  zoomId?: string;
  shiftTime?: string;
  additionalNotes?: string;
  teacher: any;
  course: any;
  demoCourse: any;
  mushaf?: number;
  email: string;
  currency: string;
  price: string;
  alternateEmail: string;
  payType?: string;
  accountTitle?: string;
  bankName?: string;
  iban?: string;
  zoomPassword?: string;
  bio: string;
  aboutMe: string;
  experience: string;
  languages: string[];
  subjects: string[];
  referedStudentId?: number;
}

export interface EditFile {
  id: number;
  url: string;
  mimeType: string;
  userId: null | number;
  teacherId: null | number;
  schedulerId: null | number;
  agentId: number;
  hrId: null;
  mainSchedulerId: null | number;
  deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetUserByIdInterface {
  user: User;
}

export interface User {
  id: number;
  role: string;
  email: string;
  username: string;
  File: any;
  Admin: any;
  LmsManager: any;
  Agent: any;
  Scheduler: any;
  MainScheduler: any;
  Hr: any;
  Teacher: any;
  Student: any;
  archived: boolean;
}

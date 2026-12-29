export interface FileInterface {
  id: number;
  url: string;
  mimeType: string;
  userId: number;
  teacherId: null;
  schedulerId: null;
  agentId: null;
  hrId: null;
  mainSchedulerId: null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAllData {
  key: number;
  id: number;
  username: string;
  archived: boolean;
  role: string;
  email: string;
  avatar: Avatar;
  data: Data;
  name?: string;
  File: File;
  item: string;
  Student?: Student;
  Teacher?: Teacher;
  Scheduler?: any;
  MainScheduler?: any;
}

export interface Student {
  CourseEnrollment: any;
  map: any;
  length?: any;
  Teacher?: Teacher;
  age?: any;
  User?: any;
}

export interface Teacher {
  CourseEnrollment: any;
  id: number;
  firstName: string;
  lastName: string;
  map: any;
  Student?: Student;
  length?: any;
  availableTimeStart?: string;
  availableTimeEnd?: string;
}
export interface Avatar {
  id: number;
  url: string;
  mimeType: string;
  userId: number;
  teacherId: null | undefined;
  schedulerId: null | undefined;
  agentId: null | undefined;
  hrId: null | undefined;
  mainSchedulerId: null | undefined;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Data {
  id: number;
  username: string;
  email: string;
  password: string;
  role: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
  File: File;
  Agent: Agent;
  MainScheduler: null;
  Scheduler: null;
  Teacher: null;
  Student: null;
  Hr: null;
}

export interface Agent {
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
  zoomId: string;
  userId: number;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface File {
  id: number;
  url: string;
  mimeType: string;
  userId: number;
  teacherId: null | undefined;
  schedulerId: null | undefined;
  agentId: null | undefined;
  hrId: null | undefined;
  mainSchedulerId: null | undefined;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TabInterface {
  value: string;
  label: string;
}

export interface User {
  id: number;
  role: string;
  email: string;
}

export interface ErrorResponse {
  message: string;
  name: string;
  stack: string;
  config: Config;
  code: string;
  status: number;
  response: Response;
}

export interface Response {
  status: number;
  statusText: string;
  headers: ResponseHeaders;
  config: Config;
  request: Request;
  data: {
    message: string;
  };
}

export interface Request {}

export interface ConfigHeaders {
  'auth-token': string;
}

export interface Transitional {
  silentJSONParsing: boolean;
  forcedJSONParsing: boolean;
  clarifyTimeoutError: boolean;
}

export interface ResponseHeaders {
  'content-length': string;
  'content-type': string;
}

export interface Config {
  transitional: Transitional;
  adapter: string[];
  transformRequest: null[];
  transformResponse: null[];
  timeout: number;
  xsrfCookieName: string;
  xsrfHeaderName: string;
  maxContentLength: number;
  maxBodyLength: number;
  env: Env;
  headers: Headers;
  baseURL: string;
  method: string;
  url: string;
}

export interface Env {}

export interface Headers {
  'auth-token': string;
}

export interface SuccessResponse {
  message: string;
}

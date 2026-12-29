export interface LayoutInterface {
  id: number;
  username: string;
  email: string | null;
  role: string;
  deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  Hr: Hr;
  MainScheduler: MainScheduler;
  Scheduler: Scheduler;
  Student: Student;
  Agent: Agent;
  Teacher: Teacher;
  File: File;
}

export interface File {
  id: number;
  url: string;
}

export interface Hr {
  firstName: string;
  lastName: string;
}

export interface MainScheduler {
  firstName: string;
  lastName: string;
}

export interface Teacher {
  firstName: string;
  lastName: string;
}

export interface Agent {
  firstName: string;
  lastName: string;
}
export interface Student {
  firstName: string;
  lastName: string;
}

export interface Scheduler {
  firstName: string;
  lastName: string;
}

export interface Roles {
  STUDENT: string;
  AGENT: string;
  TEACHER: string;
  HR: string;
  SCHEDULER: string;
  MAIN_SCHEDULER: string;
  [key: string]: string; // Index signature
}

export interface LayoutSidebarProps {
  // desktopToggle?: any;
  isDrawer: boolean;
  isSidebarOpen: boolean;
  data: any;
  toggleNotifications: () => void;
  setIsSidebarOpen: any;
  loggedInUserRole: string;
}

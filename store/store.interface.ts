import { TimeZoneOption } from '../utils/calenderDropdownOptions.utils';

export interface FileListDocStore {
  fileListDoc: FileDocInterface[];
  setFileListDoc: (set: any) => { fileListDoc: never[] };
}

export interface FileDocInterface {
  id: number;
  url: string;
  mimeType: string;
  userId: null | number;
  teacherId: null | number;
  schedulerId: null | number;
  agentId: null;
  hrId: null | number;
  mainSchedulerId: number | null;
  deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Offset {
  skip?: number;
  take?: number;
  role?: string;
}

export interface FilterTotalStats {
  id: number;
  title: string;
  machingTag: string;
  sameKey: string;
  mainTitle?: string;
  number: number;
  color: string;
  type: string;
  isDashboard: boolean;
}

export interface RowType {
  time: any;
  date: any;
  users: string;
}
type NextSessionApiData = {
  slotId: number;
  addDate: string;
  addTimeStart: string;
  addTimeEnd: string;
  users: {
    id: number;
    role: string;
  }[];
  slotType: string;
  slotStatus: string;
  timezone: string;
  lessonId: number;
  courseId: number;
};

export interface NextSlotUser {
  id: number;
  firstname: string;
  lastname: string;
  role: 'STUDENT' | 'TEACHER' | string;
}

export interface NextSlotCourse {
  id: number;
  title: string;
}

export interface NextSlotDate {
  addDate: string;
  addTimeStart: string;
  addTimeEnd: string;
  teacherId: number | null;
}

export interface NextSlotsData {
  students: NextSlotUser[];
  teachers: NextSlotUser[];
  course: NextSlotCourse | null;
  dates: NextSlotDate[];
  slotType: string;
  timezone: string;
}

export interface StoreState {
  nextSlotsData: NextSlotsData | null;
  treeData: any;
  editFileListDoc: any[];
  timezone: string;
  hasNextSession: boolean;
  nextSessionApiData: NextSessionApiData | null;
  selectedTimezone: string;
  offset: Offset | null;
  userData: any;
  stats: any;
  filterTotalStats: FilterTotalStats[];
  mtrToServer: any;
  slotTypes: string[] | null;
  statuses: string[] | null;
  slots: any;
  responseTeachers: any;
  summaryDateRange: any;
  newSummaryDateRange: any;
  isFormComplete: boolean;
  isFormCompleteBasicInfo: boolean;
  desktopToggle: any;
  calendarRef: any;
  multipleTimeRows: any[];
  selectedStudent: any[];
  selectedAgent: any[];
  selectedUserCalendar: any;
  selectedUserLayout: any;
  rows: RowType[];
  isUserAvailable: boolean;
  skipTeachers: number;
  skipSlotOperation: any;
  courseData: any[];
  takeSlotOperation: number;
  takeTeachersSummary: number;
  currentSummaryPage: number;
  allFilterSummary: any;
  refetchCount: any;
  isWorkingHours: boolean;
  selectedStudentProfile: any;
  ignoreSummaryArcUsers: boolean;
  isRefetching: boolean;
  monthWeekBtn: null | string;
  userRole: null | string;
  onlineSummary: any;
  invalidSlots: any[];
  skippedCourses: any[];
}

export interface StoreActions {
  setNextSlotsData: (slots: any[]) => void;
  clearNextSlotsData: () => void;
  setTreeData: (newTreeData: TimeZoneOption[]) => void;
  setTimezone: (tz: string) => void;
  setSelectedTimezone: (tz: string) => void;
  setHasNextSession: (value: boolean) => void;
  setNextSessionApiData: (data: NextSessionApiData | null) => void;
  setOffset: (offset: Offset) => void;
  setUserData: (userData: any) => void;
  setStats: (stats: any) => void;
  setFilterTotalStats: (filterStats: FilterTotalStats[]) => void;
  setEditFileListDoc: (value: any) => void;
  setMtrToServer: (value: any) => void;
  setSlotTypes: (value: string[]) => void;
  setStatuses: (value: string[]) => void;
  setCourseData: (data: any[]) => void;
  setSkippedCourses: (data: any[]) => void;
  // setSlots: (value: any) => void;
  setSlots: (key: string, data: any[]) => void;
  clearSlots: (data: any[]) => void;
  setResponseTeachers: (value: any) => void;
  setSummaryDateRange: (value: any) => void;
  setNewSummaryDateRange: (value: any) => void;
  setIsFormComplete: (value: boolean) => void;
  setIsFormCompleteBasicInfo: (value: boolean) => void;
  setDesktopToggle: (prevState: any) => void;
  setMultipleTimeRows: (value: any) => void;
  setCalendarRef: (value: any) => void;
  setSelectedStudent: (value: any[]) => void;
  setSelectedAgent: (value: any[]) => void;
  setSelectedUserCalendar: (value: any) => void;
  setSelectedUserLayout: (value: any) => void;
  setRows: (value: any) => void;
  setIsUserAvailable: (value: boolean) => void;
  setSkipTeachers: (value: number) => void;
  setSkipSlotOperation: (value: any) => void;
  setTakeSlotOperation: (value: number) => void;
  setCurrentSummaryPage: (value: number) => void;
  setRefetchCount: (value: any) => void;
  setTakeTeachersSummary: (value: number) => void;
  setAllFilterSummary: (value: any) => void;
  setIsWorkingHours: (value: boolean) => void;
  setselectedStudentProfile: (value: any) => void;
  setIgnoreSummaryArcUsers: (value: boolean) => void;
  setIsRefetching: (value: boolean) => void;
  setMonthWeekBtn: (value: string) => void;
  setOnlineSummary: (value: any) => void;
  setUserRole: (value: any) => void;
  setInvalidSlots: (data: any[]) => void;
}

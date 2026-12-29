import { create } from 'zustand';
import {
 FileListDocStore, Offset, StoreActions, StoreState,
} from './store.interface';
import { stats, initialFilterStats } from './stats/stats.utils';
import transformData from '../utils/store.utils';
import { TimeZoneOption } from '../utils/calenderDropdownOptions.utils';

const useFileListDocStore = create<FileListDocStore>((set: any) => ({
  fileListDoc: [],
  setFileListDoc: (fileListDoc: any) => set({ fileListDoc }),
}));

const currentComputerTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const storedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('toheeda-academy') || '{}') : null;
const initialUserRole = storedUser?.User?.role ?? null;

const useStore = create<StoreState & StoreActions>((set) => ({
  nextSlotsData: null,
  setNextSlotsData: (slots: any[]) => {
    if (!slots || slots.length === 0) {
      set({ nextSlotsData: null });
      return;
    }

    // Extract users
    const teachers = slots[0]?.users
        ?.filter((u: any) => u?.role === 'TEACHER')
        ?.map((u: any) => ({
          id: u?.id,
          firstname: u?.Teacher?.firstName ?? '',
          lastname: u?.Teacher?.lastName ?? '',
          role: u?.role,
        })) ?? [];

    const students = slots[0]?.users
        ?.filter((u: any) => u?.role === 'STUDENT')
        .map((u: any) => ({
          id: u?.id,
          firstname: u?.Student?.firstName ?? '',
          lastname: u?.Student?.lastName ?? '',
          role: u?.role,
        })) ?? [];

    // Extract course
    const course = slots[0]?.course
      ? { id: slots[0]?.course?.id, title: slots[0]?.course?.title }
      : null;
    const timezone = slots[0]?.timezone;
    const slotType = slots[0]?.slotType;
    // Extract dates (all slots)
    const dates = slots?.map((s: any) => ({
      addDate: s?.addDate,
      addTimeStart: s?.addTimeStart,
      addTimeEnd: s?.AddTimeEnd,
      teacherId: s?.users?.filter((u: any) => u?.role === 'TEACHER')[0]?.id ?? null,
    }));

    set({
      nextSlotsData: {
        teachers,
        students,
        course,
        dates,
        timezone,
        slotType,
      },
    });
  },
  clearNextSlotsData: () => set({ nextSlotsData: null }),

  currentComputerTimezone,
  timezone: '',
  setTimezone: (tz: string) => set({ timezone: tz }),
  selectedTimezone: '',
  setSelectedTimezone: (tz: string) => set({ selectedTimezone: tz }),
  treeData: null,
  setTreeData: (newTreeData: TimeZoneOption[]) => set({ treeData: newTreeData }),
  offset: {},
  editFileListDoc: [],
  setEditFileListDoc: (editFileListDoc: any) => set({ editFileListDoc }),
  setOffset: (newOffset: Offset) => set({ offset: newOffset }),
  userData: {},
  setUserData: (newUserData: any) => {
    set({ userData: newUserData });
    set({ treeData: transformData(newUserData) });
  },
  userRole: initialUserRole,
  setUserRole: (role: any) => set({ userRole: role }),
  stats,
  setStats: (newStats: any) => {
    set({ stats: newStats });
  },
  filterTotalStats: initialFilterStats,
  setFilterTotalStats: (newStats: any) => {
    set({ filterTotalStats: newStats });
  },
  mtrToServer: [],
  setMtrToServer: (newRows: any) => {
    set({ mtrToServer: newRows });
  },
  multipleTimeRows: [
    {
      day: undefined,
      time: [undefined],
    },
  ],
  //  Summary filter all filter apply button click
  allFilterSummary: {},
  setAllFilterSummary: (filter: any) => {
    set({ allFilterSummary: filter });
  },
  //   end
  setMultipleTimeRows: (newRows: any) => {
    set({ multipleTimeRows: newRows });
  },
  slotTypes: [],
  setSlotTypes: (newSlotTypes: any) => {
    set({ slotTypes: newSlotTypes });
  },
  statuses: [],
  setStatuses: (newStatuses: any) => {
    set({ statuses: newStatuses });
  },
  hasNextSession: false,
  setHasNextSession: (value: boolean) => set({ hasNextSession: value }),
  nextSessionApiData: null,
  setNextSessionApiData: (data) => set({ nextSessionApiData: data }),
  slots: null,
  // setSlots: (key, data) => set((state: any) => ({
  //   slots: {
  //     ...state.slots,
  //     [key]: data || undefined, // Reversing as per your logic
  //   },
  // })),
  setSlots: (key, data) => set((state) => {
      const newSlots = { ...state.slots }; // Copy current state
      delete newSlots[key]; // Remove the key
      if (data) {
        newSlots[key] = data; // Replace with new data
      }
      return { slots: newSlots };
    }),
  clearSlots: () => set({ slots: [] }),
  // setSlots: (newSlots: any) => {
  //   set({ slots: newSlots });
  // },
  responseTeachers: null,
  setResponseTeachers: (newTeachers: any) => {
    set({ responseTeachers: newTeachers });
  },
  summaryDateRange: null,
  setSummaryDateRange: (dateRange: any) => {
    set({ summaryDateRange: dateRange });
  },
  newSummaryDateRange: null,
  setNewSummaryDateRange: (dateRange: any) => {
    set({ newSummaryDateRange: dateRange });
  },
  isFormComplete: false,
  setIsFormComplete: (complete: boolean) => {
    set({ isFormComplete: complete });
  },
  isFormCompleteBasicInfo: false,
  setIsFormCompleteBasicInfo: (complete: boolean) => {
    set({ isFormCompleteBasicInfo: complete });
  },
  desktopToggle: false,
  setDesktopToggle: (prevState: boolean) => set({ desktopToggle: prevState }),
  calendarRef: null,
  setCalendarRef: (calendarRef: any) => {
    set({ calendarRef });
  },
  selectedStudent: [],
  setSelectedStudent: (student: any) => {
    set({ selectedStudent: student });
  },
  selectedAgent: [],
  setSelectedAgent: (agent: any) => {
    set({ selectedAgent: agent });
  },
  selectedUserCalendar: null,
  setSelectedUserCalendar: (user: any) => {
    set({ selectedUserCalendar: user });
  },
  selectedUserLayout: null,
  setSelectedUserLayout: (user: any) => {
    set({ selectedUserLayout: user });
  },
  rows: [
    {
      time: '',
      date: '',
      users: '',
    },
  ],
  setRows: (rows: any) => {
    set({ rows });
  },
  isUserAvailable: true,
  setIsUserAvailable: (isUserAvailable: boolean) => {
    set({ isUserAvailable });
  },
  skipTeachers: 0,
  setSkipTeachers: (teachers: number) => {
    set({ skipTeachers: teachers });
  },
  takeTeachersSummary: 5,
  setTakeTeachersSummary: (teachers: number) => {
    set({ takeTeachersSummary: teachers });
  },
  // when any operation applied on the slot the this skip and take will be used for query
  skipSlotOperation: undefined,
  setSkipSlotOperation: (teachers: any) => {
    set({ skipSlotOperation: teachers });
  },
  takeSlotOperation: 0,
  setTakeSlotOperation: (teachers: number) => {
    set({ takeSlotOperation: teachers });
  },

  currentSummaryPage: 1,
  setCurrentSummaryPage: (page: number) => {
    set({ currentSummaryPage: page });
  },
  refetchCount: false,
  setRefetchCount: (refetch: any) => {
    set({ refetchCount: refetch });
  },
  isWorkingHours: false,
  setIsWorkingHours: (isWorkingHours: boolean) => {
    set({ isWorkingHours });
  },
  selectedStudentProfile: {},
  setselectedStudentProfile: (studentProfiledata: any) => {
    set({ selectedStudentProfile: studentProfiledata });
  },
  ignoreSummaryArcUsers: true,
  setIgnoreSummaryArcUsers: (value: boolean) => {
    set({ ignoreSummaryArcUsers: value });
  },
  isRefetching: false,
  setIsRefetching: (value: boolean) => set({ isRefetching: value }),
  monthWeekBtn: null,
  setMonthWeekBtn: (value: string) => set({ monthWeekBtn: value }),
  onlineSummary: {
    STUDENT: { online: 0, total: 0 },
    TEACHER: { online: 0, total: 0 },
    OTHERS: { online: 0, total: 0 },
    Total: { online: 0, offline: 0 },
  },
  setOnlineSummary: (value: any) => set({ onlineSummary: value }),
  courseData: [],
  setCourseData: (dataOrUpdater: any) => set((state) => ({
      courseData:
        typeof dataOrUpdater === 'function' ? dataOrUpdater(state?.courseData) : dataOrUpdater,
    })),
  skippedCourses: [],
  setSkippedCourses: (dataOrUpdater: any) => set((state) => ({
      skippedCourses:
        typeof dataOrUpdater === 'function' ? dataOrUpdater(state?.skippedCourses) : dataOrUpdater,
    })),
  invalidSlots: [],
  setInvalidSlots: (slots: any) => set((state) => ({
      invalidSlots: typeof slots === 'function' ? slots(state?.invalidSlots) : slots,
    })),
}));

export { useFileListDocStore, useStore };

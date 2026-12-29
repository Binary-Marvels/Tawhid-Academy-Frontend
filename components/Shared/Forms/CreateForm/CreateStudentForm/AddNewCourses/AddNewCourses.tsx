/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable array-callback-return */
/* eslint-disable max-len */
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import {
  Button,
  Modal,
  Form,
  Select,
  message,
  Divider,
  Checkbox,
  Tag,
  Typography,
  Input,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from 'react-query';
import useDebounce from '../../../../../../utils/debounce';
import { teachers } from '../../../../../../services/viewProfile';
import {
  getCourses,
  getEnrolledCourseUnitsAndLessons,
  getFlowiseCourses,
} from '../../../../../../services/courses';
import { Courses } from '../../../../../Calender/AddEventForm/AddEventInterface';
import { useStore } from '../../../../../../store/store';
import { getDemoCourses } from '../../../../../../services/demoCourse';
import { getMushaf } from '../../../../../../services/mushaf';

const { Text } = Typography;

function AddNewCourses({
  type,
  studentId,
}: {
  type: 'CREATE' | 'EDIT';
  studentId?: number | undefined;
}) {
  const courseData = useStore((state: any) => state.courseData);
  const setCourseData = useStore((state: any) => state.setCourseData);
  const setSkippedCourses = useStore((state: any) => state.setSkippedCourses);
  const [teacherSearchString, setTeacherSearchString] = useState<string>('');
  const debouncedSearchTeacherTerm = useDebounce(teacherSearchString, 300);
  const [flowiseCourseId, setFlowiseCourseId] = useState<number | null>(null);
  const [search, setSearch] = useState<string>('');
  const [flowiseSkipReason, setFlowiseSkipReason] = useState<string>('');
  const [skipReasons, setSkipReasons] = useState<Record<number, string>>({});
  const [searchDemoCourse, setSearchDemoCourse] = useState<string>('');
  const debouncedSearchCourseTerm = useDebounce(search, 300);
  const debouncedSearchDemoCourseTerm = useDebounce(searchDemoCourse, 300);
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<boolean>(false);
  const [form] = Form.useForm();

  // store teachers per course row
  const [teacherOptionsMap, setTeacherOptionsMap] = useState<Record<number, any[]>>({});
  const [loadingTeachers, setLoadingTeachers] = useState<Record<number, boolean>>({});

  // Flowise prerequisite modal state
  const [flowiseModalOpen, setFlowiseModalOpen] = useState<boolean>(false);
  const [pendingFlowiseCheck, setPendingFlowiseCheck] = useState<boolean>(false);
  const [pendingFlowiseCourseIndex, setPendingFlowiseCourseIndex] = useState<number | null>(null);
  const [pendingFlowiseCourses, setPendingFlowiseCourses] = useState<any[]>([]);
  const [selectedFlowiseSkips, setSelectedFlowiseSkips] = useState<number[]>([]);
  const [currentCourseIndex, setCurrentCourseIndex] = useState<number | null>(null);

  // Units & Lessons per selected course row
  const [courseUnitsMap, setCourseUnitsMap] = useState<Record<number, any[]>>({});
  const [courseUnitsLoading, setCourseUnitsLoading] = useState<Record<number, boolean>>({});
  // Key format: `${courseIndex}_${unitId}` — lessons stored per unit per course row
  const [unitLessonsMap, setUnitLessonsMap] = useState<Record<string, any[]>>({});

  // ✅ Removed: unitLessonsLoading — lessons are loaded together with units, no lazy loading needed

  // Selected units/lessons to skip per course row
  const [selectedSkipUnits, setSelectedSkipUnits] = useState<Record<number, number[]>>({});
  // Store as set of `${unitId}_${lessonId}` strings per courseIndex to scope lessons to their unit
  const [selectedSkipLessons, setSelectedSkipLessons] = useState<Record<number, string[]>>({});

  const handleCancel = () => {
    setOpen(false);
    form.resetFields();
    setTeacherOptionsMap({});
    setLoadingTeachers({});
    setCourseUnitsMap({});
    setUnitLessonsMap({});
    setSelectedSkipUnits({});
    setSelectedSkipLessons({});
    setExpandedUnits({});
    setFlowiseSkipReason('');
    setSkipReasons({});
    setSearch('');
    setSearchDemoCourse('');
    setTeacherSearchString('');
    setFlowiseCourseId(null);
    setPendingFlowiseCheck(false);
    setPendingFlowiseCourseIndex(null);
    setPendingFlowiseCourses([]);
    setSelectedFlowiseSkips([]);
    setCurrentCourseIndex(null);
  };

  // ================= COURSES QUERY =================
  const {
    data: coursesData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
        skip: pageParam,
        take: 10,
        search: debouncedSearchCourseTerm,
      }),
    {
      enabled: open,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCourseData = coursesData?.pages?.flatMap((page) => page?.courses) || [];

  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) fetchNextPageCourse();
  };

  const courseOptions = [
    ...flattedCourseData.map((item: Courses) => ({
      key: item?.id,
      label: (
        <div className="flex justify-between items-center w-full">
          <span className="font-medium text-gray-800 truncate overflow-hidden whitespace-nowrap max-w-[60%]">
            {item?.title}
          </span>
          <span className="text-gray-500 text-xs whitespace-nowrap ml-2">
            Lesson:
            {' '}
            {item?._count?.Lesson}
            , Unit:
            {' '}
            {item?._count?.Unit}
          </span>
        </div>
      ),
      value: item?.id,
    })),
    ...(hasNextPageCourse
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreCourses} className="w-full">
                  {courseLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  // ================= DEMO COURSES QUERY =================
  const {
    data: demoCoursesData,
    isLoading: demoCourseLoading,
    fetchNextPage: fetchNextPageDemoCourse,
    hasNextPage: hasNextPageDemoCourse,
  } = useInfiniteQuery(
    ['demoCourses', debouncedSearchDemoCourseTerm],
    ({ pageParam = 0 }) => getDemoCourses({
        skip: pageParam,
        take: 10,
        search: debouncedSearchDemoCourseTerm,
      }),
    {
      enabled: open,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedDemoCourseData = demoCoursesData?.pages?.flatMap((page) => page?.demoCourses) || [];

  const handleLoadMoreDemoCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageDemoCourse) fetchNextPageDemoCourse();
  };

  const demoCourseOptions = [
    ...flattedDemoCourseData.map((item: Courses) => ({
      key: item?.id,
      label: (
        <div className="flex justify-between items-center w-full">
          <span className="font-medium text-gray-800 truncate overflow-hidden whitespace-nowrap max-w-[60%]">
            {item?.title}
          </span>
        </div>
      ),
      value: item?.id,
    })),
    ...(hasNextPageDemoCourse
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreDemoCourses} className="w-full">
                  {demoCourseLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  // ================= MUSHAF COURSES =================
  const { data: mushafData, isLoading: mushafLoading } = useQuery(['getMushaf'], () => getMushaf(), {
    enabled: open,
    refetchOnWindowFocus: false,
  });

  const mushafOptions: { key: number; label: string; value: number }[] = mushafData?.mushaf?.map((item: any) => ({
    key: item?.id,
    label: item?.title,
    value: item?.id,
  })) || [];

  // ================= FLOWISE COURSES =================
  const { data: flowiseCoursesData } = useInfiniteQuery(
    ['getflowise-courses', flowiseCourseId, studentId],
    () => getFlowiseCourses({ courseId: flowiseCourseId, ...(type === 'EDIT' && { studentId }) }),
    {
      enabled: flowiseCourseId !== null,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage: any) => lastPage?.nextFrom,
    },
  );

  const flattedFlowiseCoursesData = flowiseCoursesData?.pages?.flatMap((page: any) => page?.courses) || [];

  useEffect(() => {
    if (!pendingFlowiseCheck) return;
    if (!flattedFlowiseCoursesData.length) return;

    const selectedCourse = flattedCourseData.find((c: any) => c?.id === flowiseCourseId);
    if (!selectedCourse) return;

    const prereqs = flattedFlowiseCoursesData.filter((fc: any) => fc?.level < selectedCourse.level);

    if (prereqs.length > 0) {
      setPendingFlowiseCourses(prereqs);
      setSelectedFlowiseSkips([]);
      setCurrentCourseIndex(pendingFlowiseCourseIndex);
      setFlowiseModalOpen(true);
    }

    setPendingFlowiseCheck(false);
    setPendingFlowiseCourseIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flattedFlowiseCoursesData, pendingFlowiseCheck]);

  // ================= FETCH UNITS & LESSONS FOR A COURSE ROW (single call) =================
  const fetchUnitsForCourse = async (courseId: string, index: number) => {
    try {
      setCourseUnitsLoading((prev) => ({ ...prev, [index]: true }));

      const res = await getEnrolledCourseUnitsAndLessons({
        courseId: Number(courseId),
        ...(studentId != null && { studentId }),
      });

      const rawUnits: any[] = res?.data || [];

      const units = rawUnits.map((unit: any) => ({
        ...unit,
        id: unit.unitId,
        Lesson: (unit.lessons || []).map((lesson: any) => ({
          ...lesson,
          id: lesson.lessonId,
        })),
        _count: { Lesson: unit.lessons?.length ?? 0 },
      }));

      setCourseUnitsMap((prev) => ({ ...prev, [index]: units }));

      const newLessonsMap: Record<string, any[]> = {};
      units.forEach((unit: any) => {
        const key = `${index}_${unit.id}`;
        newLessonsMap[key] = unit.Lesson || [];
      });
      setUnitLessonsMap((prev) => ({ ...prev, ...newLessonsMap }));

      // ✅ Pre-check units and lessons that are already skipped or completed — lock them in
      const preCheckedUnits: number[] = [];
      const preCheckedLessonKeys: string[] = [];

      units.forEach((unit: any) => {
        if (unit.isSkipped) {
          // Only fully pre-check unit if it's explicitly skipped
          preCheckedUnits.push(unit.id);
          (unit.Lesson || []).forEach((lesson: any) => {
            preCheckedLessonKeys.push(`${unit.id}_${lesson.id}`);
          });
        } else {
          // Unit completed or neither — check individual lessons by their own flags
          (unit.Lesson || []).forEach((lesson: any) => {
            if (lesson.isSkipped || lesson.isCompleted) {
              preCheckedLessonKeys.push(`${unit.id}_${lesson.id}`);
            }
          });
        }
      });

      if (preCheckedUnits.length > 0) {
        setSelectedSkipUnits((prev) => ({ ...prev, [index]: preCheckedUnits }));
      }
      if (preCheckedLessonKeys.length > 0) {
        setSelectedSkipLessons((prev) => ({ ...prev, [index]: preCheckedLessonKeys }));
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to load units & lessons');
    } finally {
      setCourseUnitsLoading((prev) => ({ ...prev, [index]: false }));
    }
  };

  // ================= FETCH TEACHERS BY COURSE =================
  const fetchTeachersByCourse = async ({
    courseId,
    index,
    demoCourseId,
    mushafId,
  }: {
    courseId?: string;
    demoCourseId?: string;
    mushafId?: string;
    index: number;
  }) => {
    try {
      setLoadingTeachers((prev) => ({ ...prev, [index]: true }));
      const res = await teachers({
        search: debouncedSearchTeacherTerm,
        ...(courseId && { courseId: Number(courseId) }),
        ...(demoCourseId && { demoCourseId: Number(demoCourseId) }),
        ...(mushafId && { mushafId: Number(mushafId) }),
        skip: 0,
        take: 20,
        isFeatured: false,
      });
      const opts = res?.data?.map((item: any) => ({
          label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}`,
          value: item?.Teacher?.id,
        })) || [];
      setTeacherOptionsMap((prev) => ({ ...prev, [index]: opts }));
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to load teachers');
    } finally {
      setLoadingTeachers((prev) => ({ ...prev, [index]: false }));
    }
  };

  useEffect(() => {
    const courses = form.getFieldValue('courses') || [];
    courses.forEach((c: any, index: number) => {
      if (c?.courseId) fetchTeachersByCourse({ courseId: c?.courseId, index });
      else if (c?.demoCourseId) fetchTeachersByCourse({ demoCourseId: c?.demoCourseId, index });
      else if (c?.mushafId) fetchTeachersByCourse({ mushafId: c?.mushafId, index });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTeacherTerm]);

  // ================= AUTO-SELECT PREREQUISITE COURSES IN MAIN FORM =================
  const handleFlowiseModalClose = () => {
    setFlowiseModalOpen(false);

    if (currentCourseIndex === null) return;

    const currentCourses = form.getFieldValue('courses') || [];
    const mustAddCourses = pendingFlowiseCourses.filter(
      (fc: any) => !selectedFlowiseSkips.includes(fc?.id),
    );

    if (mustAddCourses?.length === 0) return;

    const [firstMustAdd] = mustAddCourses;

    const updatedCourses = currentCourses?.map((c: any, i: number) => {
      if (i === currentCourseIndex) return { courseId: firstMustAdd?.id };
      return c;
    });

    form.setFieldsValue({ courses: updatedCourses });

    setCourseUnitsMap((prev) => ({ ...prev, [currentCourseIndex]: [] }));
    setUnitLessonsMap((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${currentCourseIndex}_`)) delete next[k];
      });
      return next;
    });
    setSelectedSkipUnits((prev) => ({ ...prev, [currentCourseIndex]: [] }));
    setSelectedSkipLessons((prev) => ({ ...prev, [currentCourseIndex]: [] }));
    setTeacherOptionsMap((prev) => ({ ...prev, [currentCourseIndex]: [] }));

    fetchTeachersByCourse({ courseId: String(firstMustAdd?.id), index: currentCourseIndex });
    fetchUnitsForCourse(String(firstMustAdd?.id), currentCourseIndex);
  };

  // ================= HANDLE UNIT TOGGLE (skip) =================
  const handleUnitSkipToggle = (
    courseIndex: number,
    unitId: number,
    unitLessonIds: number[],
    isLocked: boolean, // ✅ new param
  ) => {
    if (isLocked) return; // locked units cannot be unchecked

    setSelectedSkipUnits((prev) => {
      const current = prev[courseIndex] || [];
      const isSelected = current.includes(unitId);
      const updated = isSelected ? current.filter((id) => id !== unitId) : [...current, unitId];

      setSelectedSkipLessons((lessonPrev) => {
        const currentLessons = lessonPrev[courseIndex] || [];
        const scopedIds = unitLessonIds.map((lid) => `${unitId}_${lid}`);
        if (!isSelected) {
          const merged = Array.from(new Set([...currentLessons, ...scopedIds]));
          return { ...lessonPrev, [courseIndex]: merged };
        }
        return {
          ...lessonPrev,
          [courseIndex]: currentLessons.filter((key) => !scopedIds.includes(key)),
        };
      });

      return { ...prev, [courseIndex]: updated };
    });
  };

  // Lesson toggle uses scoped key `${unitId}_${lessonId}`
  const handleLessonSkipToggle = (
    courseIndex: number,
    unitId: number,
    lessonId: number,
    isLocked: boolean, // ✅ new param
  ) => {
    if (isLocked) return; // locked lessons cannot be unchecked

    const scopedKey = `${unitId}_${lessonId}`;
    setSelectedSkipLessons((prev) => {
      const current = prev[courseIndex] || [];
      const updated = current.includes(scopedKey)
        ? current.filter((k) => k !== scopedKey)
        : [...current, scopedKey];
      return { ...prev, [courseIndex]: updated };
    });
  };

  // ================= HANDLE SAVE =================
  const handleOk = () => {
    form.validateFields().then((values) => {
      const enrichedCourses = (values?.courses || []).map((c: any, i: number) => {
        const courseObj = courseOptions?.find((opt) => opt?.value === c?.courseId);
        const democourseObj = demoCourseOptions?.find((opt) => opt?.value === c?.demoCourseId);
        const mushafObj = mushafOptions?.find((opt) => opt?.value === c?.mushafId);
        const teacherObj = (teacherOptionsMap[i] || []).find((opt) => opt?.value === c?.teacherId);

        const coursePayload: any = {
          ...c,
          courseName: courseObj?.label || democourseObj?.label || mushafObj?.label,
          teacherName: teacherObj?.label || '',
        };

        if (selectedFlowiseSkips.length > 0) {
          coursePayload.skipFlowiseCourseIds = selectedFlowiseSkips;
        }

        return coursePayload;
      });

      const skippedCourses = [
        ...(values?.courses || [])
          .map((c: any, i: number) => {
            const courseId = c?.courseId || c?.demoCourseId;
            const units = courseUnitsMap[i] || [];
            const skippedUnitIds = selectedSkipUnits[i] || [];
            const skippedLessonKeys = selectedSkipLessons[i] || [];
            const reason = skipReasons[i] || '';

            if (!units.length) return null;

            const unitEntries = units
              .map((unit: any) => {
                const isUnitNewlySkipped = skippedUnitIds.includes(unit.id);
                // ✅ Unit is only "locked" (fully pre-checked) when isSkipped is true
                const isUnitLocked = unit.isSkipped;
                // ✅ Unit has API data (isCompleted or isSkipped came from backend)
                const isUnitFromApi = unit.isSkipped || unit.isCompleted;

                const unitKey = `${i}_${unit.id}`;
                const lessons = unitLessonsMap[unitKey] || [];

                const lessonEntries = lessons
                  .map((lesson: any) => {
                    const isLessonNewlySkipped = skippedLessonKeys.includes(
                      `${unit.id}_${lesson.id}`,
                    );
                    // ✅ Lesson locked only by its OWN flags, not inherited from unit
                    const isLessonLocked = lesson.isSkipped || lesson.isCompleted;
                    const isLessonFromApi = lesson.isSkipped != null || lesson.isCompleted != null;

                    // Exclude lessons with no API flags AND not newly checked
                    if (!isLessonFromApi && !isLessonNewlySkipped) return null;

                    return {
                      id: lesson.id,
                      isSkipped: isLessonLocked ? (lesson.isSkipped ?? false) : true,
                      isCompleted: isLessonLocked ? (lesson.isCompleted ?? false) : true,
                      ...(lesson.Teacher?.id && { teacherId: lesson.Teacher.id }),
                      ...(isLessonLocked
                        ? lesson.reason && { reason: lesson.reason }
                        : isLessonNewlySkipped && reason && { reason }),
                    };
                  })
                  .filter(Boolean);

                // Exclude units with no API data, not newly skipped, and no relevant lessons
                if (!isUnitFromApi && !isUnitNewlySkipped && lessonEntries.length === 0) return null;

                return {
                  id: unit.id,
                  ...(isUnitNewlySkipped || isUnitLocked ? { skipped: 'full' } : {}),
                  ...(unit.Teacher?.id && { teacherId: unit.Teacher.id }),
                  ...(!isUnitLocked && isUnitNewlySkipped && reason && { reason }),
                  // ✅ Send lessons when not manually skipped by user (locked from API or has lesson entries)
                  ...(!isUnitNewlySkipped && lessonEntries.length > 0
                    ? { lesson: lessonEntries }
                    : {}),
                };
              })
              .filter(Boolean);

            if (!unitEntries.length) return null;

            return { courseId, unit: unitEntries };
          })
          .filter(Boolean),

        ...selectedFlowiseSkips.map((courseId) => ({
          courseId,
          skipped: 'full' as const,
          ...(flowiseSkipReason && { reason: flowiseSkipReason }),
        })),
      ];

      setCourseData((prev: any[]) => {
        const merged = [...prev, ...enrichedCourses];
        return merged.filter(
          (item, index, self) => index
            === self.findIndex((t) => {
              if (item?.courseId && t?.courseId) {
                return t.courseId === item.courseId && t.teacherId === item.teacherId;
              }
              if (item?.demoCourseId && t?.demoCourseId) {
                return t.demoCourseId === item.demoCourseId && t.teacherId === item.teacherId;
              }
              if (item?.mushafId && t?.mushafId) {
                return t.mushafId === item.mushafId && t.teacherId === item.teacherId;
              }
              return false;
            }),
        );
      });

      setSkippedCourses(skippedCourses);
      setOpen(false);
      form.resetFields();
      setTeacherOptionsMap({});
      setLoadingTeachers({});
      setCourseUnitsMap({});
      setUnitLessonsMap({});
      setSelectedSkipUnits({});
      setSelectedSkipLessons({});
      setExpandedUnits({});
      setFlowiseSkipReason('');
      setSkipReasons({});
      setSearch('');
      setSearchDemoCourse('');
      setTeacherSearchString('');
      setFlowiseCourseId(null);
      setPendingFlowiseCheck(false);
      setPendingFlowiseCourseIndex(null);
      setPendingFlowiseCourses([]);
      setSelectedFlowiseSkips([]);
      setCurrentCourseIndex(null);
    });
  };

  const toggleUnitExpand = (courseIndex: number, unitId: number) => {
    const key = `${courseIndex}_${unitId}`;
    setExpandedUnits((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ================= RENDER UNITS & LESSONS PANEL =================
  const renderUnitsAndLessons = (courseIndex: number) => {
    const units = courseUnitsMap[courseIndex] || [];
    const isLoadingUnits = courseUnitsLoading[courseIndex];

    if (isLoadingUnits) return <div className="text-gray-400 text-sm py-2">Loading units...</div>;
    if (!units.length) return null;

    return (
      <div className="mt-3 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-3 py-2 border-b">
          <Text strong className="text-sm text-gray-700">
            Select Units & Lessons to Skip
          </Text>
          <Text type="secondary" className="text-xs block mt-0.5">
            Checked items will be skipped for this student
          </Text>
        </div>
        <div className="p-2">
          {units.map((unit: any) => {
            const unitKey = `${courseIndex}_${unit.id}`;
            const lessons = unitLessonsMap[unitKey] || [];
            const unitLessonIds = lessons.map((l: any) => l.id);
            const isUnitChecked = (selectedSkipUnits[courseIndex] || []).includes(unit.id);
            const isExpanded = !!expandedUnits[unitKey];

            // ✅ Unit is locked if it was already skipped or completed in the API response
            const isUnitLocked = unit.isSkipped || unit.isCompleted;

            return (
              <div key={unit.id} className="mb-2 border rounded-md overflow-hidden">
                {/* Unit Row */}
                <div
                  className="flex items-center justify-between px-3 py-2 bg-blue-50 cursor-pointer select-none"
                  onClick={() => toggleUnitExpand(courseIndex, unit.id)}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={isUnitChecked}
                      disabled={isUnitLocked} // ✅ locked = can't uncheck
                      onChange={() => handleUnitSkipToggle(courseIndex, unit.id, unitLessonIds, isUnitLocked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <span
                      className={`font-medium text-sm ${isUnitLocked ? 'text-gray-400' : 'text-gray-800'}`}
                    >
                      {unit?.UnitSequence?.[0]?.sequence
                        ? `${unit.UnitSequence[0].sequence}. `
                        : ''}
                      {unit.title}
                    </span>
                    <Tag className="text-xs" color="blue">
                      {unit._count?.Lesson || lessons.length || 0}
                      {' '}
                      Lessons
                    </Tag>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* ✅ Show Completed tag if completed, Skip tag if only skipped */}
                    {unit.isSkipped ? (
                      <Tag color="orange" className="text-xs">
                        Skip
                      </Tag>
                    ) : unit.isCompleted ? (
                      <Tag color="green" className="text-xs">
                        Completed
                      </Tag>
                    ) : isUnitChecked ? (
                      <Tag color="orange" className="text-xs">
                        Skip
                      </Tag>
                    ) : null}
                    <span
                      className="text-gray-400 text-xs transition-transform duration-200"
                      style={{
                        display: 'inline-block',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    >
                      ▼
                    </span>
                  </div>
                </div>

                {/* Lessons — only rendered when expanded */}
                {isExpanded && lessons.length > 0 && (
                  <div className="px-4 py-2 space-y-1 bg-white">
                    {lessons.map((lesson: any) => {
                      const scopedKey = `${unit.id}_${lesson.id}`;
                      const isLessonChecked = (selectedSkipLessons[courseIndex] || []).includes(
                        scopedKey,
                      );
                      // ✅ Lesson is locked if it or its parent unit is already skipped/completed
                      const isLessonLocked = isUnitLocked || lesson.isSkipped || lesson.isCompleted;

                      return (
                        <div
                          key={scopedKey}
                          className="flex items-center justify-between py-1 px-2 rounded hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={isLessonChecked}
                              disabled={isLessonLocked} // ✅ locked = can't uncheck
                              onChange={() => handleLessonSkipToggle(
                                  courseIndex,
                                  unit.id,
                                  lesson.id,
                                  isLessonLocked,
                                )}
                            />
                            <span
                              className={`text-sm ${isLessonLocked ? 'text-gray-400' : 'text-gray-700'}`}
                            >
                              {lesson.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {lesson.timeDuration && (
                              <Tag className="text-xs">{lesson.timeDuration}</Tag>
                            )}
                            {/* ✅ Completed takes priority over Skip */}
                            {lesson.isSkipped ? (
                              <Tag color="orange" className="text-xs">
                                Skip
                              </Tag>
                            ) : lesson.isCompleted ? (
                              <Tag color="green" className="text-xs">
                                Completed
                              </Tag>
                            ) : isLessonChecked ? (
                              <Tag color="orange" className="text-xs">
                                Skip
                              </Tag>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {isExpanded && lessons.length === 0 && (
                  <div className="px-4 py-2 text-gray-400 text-xs bg-white">
                    No lessons available
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-end w-full my-5">
        <Button
          onClick={() => setOpen(true)}
          className="flex justify-center items-center text-[14px] font-[500] !text-white !bg-primary_color py-[20px] px-[20px]"
        >
          <PlusOutlined />
          {' '}
          Add New Course
        </Button>
      </div>

      {/* ===== FLOWISE PREREQUISITE MODAL ===== */}
      <Modal
        title="Prerequisite Courses Required"
        open={flowiseModalOpen}
        onCancel={handleFlowiseModalClose}
        footer={[
          <Button
            key="close"
            type="primary"
            disabled={
              // ✅ Must provide reason if any course is being skipped
              pendingFlowiseCourses.some((fc) => selectedFlowiseSkips.includes(fc.id))
              && !flowiseSkipReason.trim()
            }
            onClick={handleFlowiseModalClose}
          >
            Done
          </Button>,
        ]}
        width={550}
        zIndex={1100}
      >
        <div className="py-2">
          <Text type="secondary" className="block mb-4 text-sm">
            The selected course requires the following prerequisite courses. Check any you want to
            {' '}
            <strong>skip</strong>
            {' '}
            — unchecked courses will be automatically added to the
            student&apos;s course list.
          </Text>
          <div className="space-y-3">
            {pendingFlowiseCourses.map((fc: any) => {
              const isSkipped = selectedFlowiseSkips.includes(fc.id);
              return (
                <div
                  key={fc.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all ${isSkipped ? 'border-orange-300 bg-orange-50' : 'border-red-200 bg-red-50'}`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={isSkipped}
                      onChange={() => {
                        setSelectedFlowiseSkips((prev) => (prev.includes(fc.id)
                            ? prev.filter((id) => id !== fc.id)
                            : [...prev, fc.id]));
                      }}
                    />
                    <div>
                      <div className="font-medium text-sm text-gray-800">{fc.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Level
                        {' '}
                        {fc.level}
                        {' '}
                        ·
                        {' '}
                        {fc.duration}
                        {' '}
                        ·
                        {' '}
                        {fc.difficulty}
                      </div>
                    </div>
                  </div>
                  <Tag color={isSkipped ? 'orange' : 'red'} className="text-xs">
                    {isSkipped ? 'Skip' : 'Will Be Added'}
                  </Tag>
                </div>
              );
            })}
          </div>
          {pendingFlowiseCourses.some((fc) => !selectedFlowiseSkips.includes(fc.id)) && (
            <div className="mt-4 p-3 bg-red-50 border border-red-300 rounded-lg">
              <Text className="text-xs text-red-700 font-medium">
                ⛔ The unchecked courses above will be automatically added to this student&apos;s
                course list — they must complete them before reaching the selected course.
              </Text>
            </div>
          )}
          {pendingFlowiseCourses.some((fc) => selectedFlowiseSkips.includes(fc.id)) && (
            <div className="pt-4">
              <Input.TextArea
                placeholder="Reason for Skipping Course..."
                value={flowiseSkipReason}
                onChange={(e) => setFlowiseSkipReason(e.target.value)}
              />
            </div>
          )}
        </div>
      </Modal>

      {/* ===== MAIN MODAL ===== */}
      {open && (
        <Modal
          title="Add New Course"
          open={open}
          onOk={handleOk}
          onCancel={() => {
            Modal.confirm({
              title: 'Are you sure you want to discard changes?',
              content: 'Your unsaved data will be lost.',
              okText: 'Yes',
              cancelText: 'No',
              onOk: () => handleCancel(),
            });
          }}
          okText="Save"
          cancelText="Cancel"
          width={700}
          zIndex={900}
        >
          <Form
            form={form}
            layout="vertical"
            name="addCourseForm"
            className="w-full py-4"
            initialValues={{ courses: [{}] }}
          >
            <Form.List name="courses">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }, index) => (
                    <div key={key} className="w-full flex justify-center items-start gap-x-2 mb-4">
                      <div className="w-full">
                        {/* Course Field */}
                        <Form.Item {...restField} name={[name, 'courseId']} label="Course">
                          <Select
                            placeholder="Select Course"
                            showSearch
                            allowClear
                            disabled={
                              !!form.getFieldValue(['courses', index, 'demoCourseId'])
                              || !!form.getFieldValue(['courses', index, 'mushafId'])
                            }
                            filterOption={false}
                            onSearch={(val) => setSearch(val)}
                            options={
                              type === 'EDIT'
                                ? courseOptions
                                : courseOptions?.filter((opt) => {
                                    if (opt?.value === 'load_more') return true;
                                    const courses = form.getFieldValue('courses') || [];
                                    const selected = courses
                                      .map((c: any) => c?.courseId)
                                      .filter(Boolean);
                                    const saved = courseData?.map((c: any) => c?.courseId) || [];
                                    return (
                                      (!selected.includes(opt.value)
                                        && !saved.includes(opt.value))
                                      || opt.value === courses[index]?.courseId
                                    );
                                  })
                            }
                            onChange={(courseId) => {
                              setSearch('');
                              form.setFieldsValue({
                                courses: form
                                  .getFieldValue('courses')
                                  .map((c: any, i: number) => (i === index ? { ...c, teacherId: undefined } : c)),
                              });

                              setCourseUnitsMap((prev) => ({ ...prev, [index]: [] }));
                              setUnitLessonsMap((prev) => {
                                const next = { ...prev };
                                Object.keys(next).forEach((k) => {
                                  if (k.startsWith(`${index}_`)) delete next[k];
                                });
                                return next;
                              });
                              setSelectedSkipUnits((prev) => ({ ...prev, [index]: [] }));
                              setSelectedSkipLessons((prev) => ({ ...prev, [index]: [] }));

                              if (courseId && courseId !== 'load_more') {
                                fetchTeachersByCourse({ courseId, index });
                                // ✅ Single call fetches both units and lessons
                                fetchUnitsForCourse(String(courseId), index);

                                const selectedCourse = flattedCourseData.find(
                                  (c: any) => c?.id === courseId,
                                );
                                if (
                                  selectedCourse?.Subject?.type === 'FLOWISE'
                                  && selectedCourse?.level
                                  && selectedCourse.level > 1
                                ) {
                                  setFlowiseCourseId(Number(courseId));
                                  setPendingFlowiseCourseIndex(index);
                                  setPendingFlowiseCheck(true);
                                } else {
                                  setFlowiseCourseId(null);
                                }
                              } else {
                                setFlowiseCourseId(null);
                                setTeacherOptionsMap((prev) => ({ ...prev, [index]: [] }));
                              }
                              form.validateFields([['courses', index, 'mushafId']]).catch(() => {});
                            }}
                          />
                        </Form.Item>

                        <Form.Item
                          {...restField}
                          name={[name, 'demoCourseId']}
                          label="Demo Course"
                          className="mt-2"
                        >
                          <Select
                            placeholder="Select Demo Course"
                            showSearch
                            allowClear
                            filterOption={false}
                            onSearch={(val) => setSearchDemoCourse(val)}
                            disabled={
                              !!form.getFieldValue(['courses', index, 'courseId'])
                              || !!form.getFieldValue(['courses', index, 'mushafId'])
                            }
                            options={demoCourseOptions?.filter((opt) => {
                              if (opt?.value === 'load_more') return true;
                              const courses = form.getFieldValue('courses') || [];
                              const selected = courses
                                .map((c: any) => c?.demoCourseId)
                                .filter(Boolean);
                              const saved = courseData?.map((c: any) => c?.demoCourseId) || [];
                              return (
                                (!selected.includes(opt.value) && !saved.includes(opt.value))
                                || opt.value === courses[index]?.demoCourseId
                              );
                            })}
                            onChange={(demoCourseId) => {
                              setSearchDemoCourse('');
                              form.setFieldsValue({
                                courses: form
                                  .getFieldValue('courses')
                                  .map((c: any, i: number) => (i === index ? { ...c, teacherId: undefined } : c)),
                              });
                              if (demoCourseId && demoCourseId !== 'load_more') {
                                fetchTeachersByCourse({ demoCourseId, index });
                              } else {
                                setTeacherOptionsMap((prev) => ({ ...prev, [index]: [] }));
                              }
                              form.validateFields([['courses', index, 'mushafId']]).catch(() => {});
                            }}
                          />
                        </Form.Item>

                        {/* Mushaf Course Field */}
                        <Form.Item
                          {...restField}
                          name={[name, 'mushafId']}
                          label="Mushaf Course"
                          rules={[
                            {
                              validator: (_, value) => {
                                const courseId = form.getFieldValue(['courses', index, 'courseId']);
                                const demoCourseId = form.getFieldValue(['courses', index, 'demoCourseId']);
                                if (!value && !courseId && !demoCourseId) {
                                  return Promise.reject(
                                    new Error('Select Course, Demo Course or Mushaf Course'),
                                  );
                                }
                                return Promise.resolve();
                              },
                            },
                          ]}
                          className="mt-2"
                        >
                          <Select
                            placeholder="Select Mushaf Course"
                            showSearch
                            allowClear
                            optionFilterProp="label"
                            loading={mushafLoading}
                            disabled={
                              !!form.getFieldValue(['courses', index, 'courseId'])
                              || !!form.getFieldValue(['courses', index, 'demoCourseId'])
                            }
                            options={mushafOptions?.filter((opt) => {
                              const courses = form.getFieldValue('courses') || [];
                              const selected = courses.map((c: any) => c?.mushafId).filter(Boolean);
                              const saved = courseData?.map((c: any) => c?.mushafId) || [];
                              return (
                                (!selected.includes(opt.value) && !saved.includes(opt.value))
                                || opt.value === courses[index]?.mushafId
                              );
                            })}
                            onChange={(mushafId) => {
                              form.setFieldsValue({
                                courses: form
                                  .getFieldValue('courses')
                                  .map((c: any, i: number) => (i === index ? { ...c, teacherId: undefined } : c)),
                              });
                              form.validateFields([['courses', index, 'mushafId']]).catch(() => {});
                              if (mushafId) {
                                fetchTeachersByCourse({ mushafId, index });
                              } else {
                                setTeacherOptionsMap((prev) => ({ ...prev, [index]: [] }));
                              }
                            }}
                          />
                        </Form.Item>

                        {/* Teacher Field */}
                        <Form.Item
                          {...restField}
                          name={[name, 'teacherId']}
                          label="Teacher"
                          rules={[{ required: true, message: 'Select a teacher!' }]}
                          className="mt-2"
                        >
                          <Select
                            placeholder="Select Teacher"
                            style={{ width: '100%' }}
                            options={teacherOptionsMap[index] || []}
                            notFoundContent="No Teachers"
                            allowClear
                            showSearch
                            onSearch={(value: any) => setTeacherSearchString(value)}
                            filterOption={false}
                            disabled={!teacherOptionsMap[index]}
                            loading={loadingTeachers[index]}
                          />
                        </Form.Item>

                        {/* Units & Lessons Skip Panel */}
                        {renderUnitsAndLessons(index)}

                        {/* Only show reason input if any unit or lesson is manually skipped */}
                        {((selectedSkipUnits[index] || []).some(
                          (uid) => !(courseUnitsMap[index] || []).find((u: any) => u.id === uid)
                              ?.isSkipped
                            && !(courseUnitsMap[index] || []).find((u: any) => u.id === uid)
                              ?.isCompleted,
                        )
                          || (selectedSkipLessons[index] || []).length > 0) && (
                          <div className="mt-2">
                            <Input.TextArea
                              placeholder="Reason for Skipping Units and Lessons..."
                              value={skipReasons[index] || ''}
                              onChange={(e) => setSkipReasons((prev) => ({ ...prev, [index]: e.target.value }))}
                            />
                          </div>
                        )}
                        {fields?.length > 1 && <Divider />}
                      </div>
                      <div className="flex justify-center items-center mt-5">
                        {fields?.length > 1 && (
                          <Button
                            type="primary"
                            danger
                            onClick={() => remove(name)}
                            icon={<DeleteOutlined />}
                          />
                        )}
                      </div>
                    </div>
                  ))}

                  <Form.Item>
                    <Button type="primary" onClick={() => add()} icon={<PlusOutlined />} block>
                      Add Another Course
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form>
        </Modal>
      )}
    </div>
  );
}

AddNewCourses.defaultProps = {
  studentId: undefined,
};

export default AddNewCourses;

/* eslint-disable no-else-return */
/* eslint-disable no-nested-ternary */
import {
 Button, Image as AntImage, Select, Popover, Switch, Tooltip,
} from 'antd';
import dayjs from 'dayjs';
import React, {
  Dispatch,
  MutableRefObject,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useInfiniteQuery, useQuery } from 'react-query';
import { CloseOutlined, DownOutlined, RightOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { getTeacher } from '../../../services/calender';
import { TeacherInterface } from './CalenderHeader.Interface';
import { getUserMe } from '../../../services/viewProfile';
import {
  prevHandle,
  dayHandle,
  monthHandle,
  nextHandle,
  todayHandle,
  weekHandle,
} from '../../../utils/calenderHeader.utils';
import useDebounce from '../../../utils/debounce';
import { useStore } from '../../../store/store';

function CalenderHeader({
  calendarRef,
  setTeacherId,
  userRole,
  fetchSlots,
  setFetchSlots,
  teacherId,
  calendarLoading,
}: {
  calendarRef: MutableRefObject<any>;
  userRole: string;
  fetchSlots: boolean;
  setFetchSlots: Dispatch<SetStateAction<boolean>>;
  setTeacherId: (value: number) => void;
  teacherId: number;
  calendarLoading: boolean;
}) {
  const router = useRouter();
  const urlParams = new URLSearchParams(window.location.search);
  const currentView = urlParams.get('currentView');

  const setCalendarRef = useStore((state: any) => state.setCalendarRef);
  const setSelectedUserCalendar = useStore((state: any) => state.setSelectedUserCalendar);
  const [debouncedValueSearchTerm, setDebouncedValueSearchTerm] = useState<string | null>('');
  const [isTeacherSelectOpen, setIsTeacherSelectOpen] = useState(false);
  // For search Teachers
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(debouncedValueSearchTerm, 200);
  const title = calendarRef?.current?.calendar?.currentData?.viewTitle;
  const [isIgnoreArchiveUser, setIsIgnoreArchiveUser] = useState<boolean>(true);
  const [matchedTeacherOption, setMatchedTeacherOption] = useState<any>(null);

  const onArchiveUserCheck = (checked: boolean) => {
    setIsIgnoreArchiveUser(checked);
  };
  useEffect(() => {
    if (searchString.length >= 3) {
      setDebouncedValueSearchTerm(searchString);
    } else {
      setDebouncedValueSearchTerm(null);
    }
  }, [searchString]);
  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  const {
 data, isLoading, isFetching, fetchNextPage, hasNextPage, refetch,
} = useInfiniteQuery(
    ['getTeacherOnCalendarHeader', debouncedSearchTerm, router, me?.role, isIgnoreArchiveUser],
    ({ pageParam = 0 }) => {
      if (!userRole || !me || ['TEACHER', 'STUDENT'].includes(me?.role)) {
        return Promise.resolve({ pages: [], pageParams: [], nextPage: null });
      }
      return getTeacher({
        skip: pageParam,
        take: 10,
        search: debouncedSearchTerm,
        isIgnoreArchiveUser,
      });
    },
    {
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );
  // converting subArrays into array for mapping
  const flattedData = data?.pages?.map((val) => val?.teachers).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  // for the suffix icons of select
  const handleTeacherDropdownVisibleChange = (open: boolean) => {
    setIsTeacherSelectOpen(open);
  };
  // meData
  const meData: any = me?.role === 'ADMIN'
      ? {
          Info: { ...me.Admin, username: me.username, id: me.id },
          File: me?.File,
        }
      : me?.role === 'LMS_MANAGER'
        ? {
            Info: { ...me.LmsManager, username: me.username, id: me.id },
            File: me?.File,
          }
        : me?.role === 'AGENT'
          ? {
              Info: { ...me?.Agent, username: me.username, id: me.id },
              File: me?.File,
            }
          : me?.role === 'SCHEDULER'
            ? {
                Info: { ...me?.Scheduler, username: me.username, id: me.id },
                File: me?.File,
              }
            : me?.role === 'STUDENT'
              ? {
                  Info: { ...me?.Student, username: me.username, id: me.id },
                  File: me?.File,
                }
              : me?.role === 'TEACHER'
                ? {
                    Info: { ...me?.Teacher, username: me.username, id: me.id },
                    File: me?.File,
                  }
                : me?.role === 'HR'
                  ? {
                      Info: { ...me?.Hr, username: me.username, id: me.id },
                      File: me?.File,
                    }
                  : me?.role === 'MAIN_SCHEDULER'
                    ? {
                        Info: { ...me?.MainScheduler, username: me.username, id: me.id },
                        File: me?.File,
                      }
                    : '';

  useEffect(() => {
    if (meData) {
      setSelectedUserCalendar({ ...meData.Info, myCalendar: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  const teacherOptions = [
    {
      key: meData?.Info?.id,
      label: 'My Calendar',
      value: meData?.Info?.id,
      timezone: meData?.Info?.timezone,
      file: meData?.File?.url,
    },
    ...(flattedData?.map((item: TeacherInterface) => ({
      key: item?.id,
      timezone: item?.Teacher?.timezone,
      label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}` || `${item?.username}`,
      value: item?.id,
      file: item?.File?.url,
    })) || []),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={isLoading || isFetching}
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isLoading || isFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  // Memoize the user's ID to prevent unnecessary reference changes
  const userId = useMemo(() => meData?.Info?.id, [meData?.Info?.id]);

  useEffect(() => {
    const matchOption = teacherOptions.find((option) => {
      if (teacherId) {
        return option.value === Number(teacherId);
      } else {
        return option.value === Number(userId);
      }
    });
    // Only update state if the matched option is different
    if (matchOption) {
      setMatchedTeacherOption(matchOption);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherId, userId]);

  const handleTeacher = (value: number) => {
    setTeacherId(value);
    setSearchString('');
    const teacher = flattedData?.filter((item: TeacherInterface) => item.id === +value)[0];
    if (teacher) {
      setSelectedUserCalendar({
        ...teacher?.Teacher,
        id: teacher?.id,
        username: teacher?.username,
      });
    } else {
      setSelectedUserCalendar({ ...meData.Info, myCalendar: true });
    }
  };

  // teacher suffix icon
  const teacherSuffixIcon = isTeacherSelectOpen ? (
    <DownOutlined className="!text-[#fff] text-[12px]" />
  ) : (
    <RightOutlined className="!text-[#fff] text-[12px]" />
  );

  // current date for month view
  const currentDateMonthView = dayjs().format('MMMM YYYY');

  // current date for week view
  const startDate = dayjs().startOf('week').format('MMM D');
  const endDate = dayjs().endOf('week').format('D, YYYY');
  const currentDateWeekView = `${startDate} – ${endDate}`;

  // current date for day view
  const currentDateDayView = dayjs().format('MMMM D, YYYY');

  // This is the content for calendar header image
  const content = (
    <div>
      {matchedTeacherOption?.file ? (
        <div className="fixed-column flex justify-center items-center w-[80px] h-[80px] rounded-full cursor-pointer overflow-hidden">
          <AntImage
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${matchedTeacherOption?.file}`}
            alt="post"
            width={80}
            height={80}
            style={{
              width: 80,
              height: 80,
              objectFit: 'cover',
              borderRadius: '50%',
            }}
            preview={false}
          />
        </div>
      ) : (
        <div className="fixed-column flex justify-center items-center w-full object-cover rounded-[5px]">
          <div className="bg-primary_color !text-white rounded-full h-[80px] w-[80px] text-[32px] font-semibold flex justify-center items-center cursor-pointer">
            {matchedTeacherOption?.label?.slice(0, 1).toUpperCase()}
          </div>
        </div>
      )}
    </div>
  );

  useEffect(() => {
    if (router) {
      refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    setCalendarRef(calendarRef);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full">
      <div className="flex justify-center items-center gap-x-[15px] tabletlg:flex-col  w-full gap-y-[15px] ">
        <div className="flex justify-start  tabletlg:justify-center items-center w-full gap-x-[10px]">
          <Button
            onClick={() => todayHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            disabled={
              !!(
                currentDateMonthView === title
                || currentDateWeekView === title
                || currentDateDayView === title
              ) || calendarLoading
            }
            className={
              currentDateMonthView === title
              || currentDateWeekView === title
              || currentDateDayView === title
                ? 'flex justify-center items-center text-[14px] font-[700]  !text-white rounded-[21px] py-[15px] !bg-primary_color border-primary_color hover:!border-primary_color'
                : 'flex justify-center items-center text-[14px] font-[700]  !text-text_color rounded-[21px] py-[15px] border-[#6b7a9970] hover:!border-[#6b7a9970]'
            }
          >
            Today
          </Button>
          {teacherOptions && (
            <div className="flex justify-start items-center w-full gap-x-[2px]">
              <Popover content={content} title={false}>
                <div>
                  {matchedTeacherOption?.file ? (
                    <div className="fixed-column flex justify-center items-center pl-[1px] w-[35px] h-[35px] border border-solid border-gray-400 rounded-full cursor-pointer overflow-hidden">
                      <AntImage
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${matchedTeacherOption?.file}`}
                        alt="post"
                        width={28}
                        height={28}
                        style={{
                          width: 28,
                          height: 28,
                          objectFit: 'cover',
                          borderRadius: '50%',
                        }}
                        preview={false}
                      />
                    </div>
                  ) : (
                    <div className="fixed-column flex justify-center items-center w-full object-cover rounded-[5px]">
                      <div className="bg-primary_color !text-white rounded-full h-[30px] w-[30px] text-[18px] font-semibold flex justify-center items-center cursor-pointer">
                        {matchedTeacherOption?.label?.slice(0, 1).toUpperCase()}
                      </div>
                    </div>
                  )}
                </div>
              </Popover>
              <div
                className={
                  teacherId
                    ? 'flex justify-center items-center text-[12px] font-[700] customHeader w-[150px]'
                    : 'flex justify-center items-center text-[12px] font-[700] NonActiveCustomHeader w-[150px]'
                }
              >
                <Select
                  placeholder="Teacher"
                  style={{ width: '100%' }}
                  options={teacherOptions}
                  onChange={(e: any) => handleTeacher(e)}
                  notFoundContent="No Teachers"
                  defaultValue={teacherOptions[0]}
                  onSearch={(value: any) => {
                    setSearchString(value);
                  }}
                  showSearch
                  allowClear={{
                    clearIcon: (
                      <CloseOutlined
                        className={
                          teacherId
                            ? '!text-[#fff] bg-primary_color text-[14px]'
                            : '!text-[#000] bg-white text-[14px]'
                        }
                      />
                    ),
                  }}
                  filterOption={false}
                  loading={isLoading || isFetching}
                  suffixIcon={teacherSuffixIcon}
                  onDropdownVisibleChange={handleTeacherDropdownVisibleChange}
                  disabled={me?.role === 'STUDENT' || me?.role === 'TEACHER' || calendarLoading}
                />
              </div>
              {(me?.role === 'ADMIN'
                || me?.role === 'SCHEDULER'
                || me?.role === 'MAIN_SCHEDULER') && (
                <div className="pl-2">
                  <Tooltip title="Ignore archived users">
                    <Switch defaultChecked onChange={onArchiveUserCheck} />
                  </Tooltip>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex justify-center items-center w-full gap-x-[15px] ">
          <Button
            disabled={calendarLoading}
            onClick={() => prevHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            className="flex justify-center items-center  border-[#6b7a9970] hover:!border-[#6b7a9970] rounded-full rounded_btn"
          >
            <AntImage
              alt=""
              preview={false}
              src="assets/icons/arrowLeft.svg"
              height={20}
              width={20}
            />
          </Button>
          <div
            className={
              currentDateMonthView === title
              || currentDateWeekView === title
              || currentDateDayView === title
                ? 'flex justify-center items-center !text-[14px] font-[700] text-primary_color'
                : 'flex justify-center items-center !text-[14px] font-[500] text-text_color'
            }
          >
            {calendarRef?.current?.calendar?.currentData?.viewTitle}
          </div>
          <Button
            disabled={calendarLoading}
            onClick={() => nextHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            className="flex justify-center items-center rounded-full border-[#6b7a9970] hover:!border-[#6b7a9970] rounded_btn"
          >
            <AntImage
              alt=""
              preview={false}
              src="assets/icons/arrowRight.svg"
              height={20}
              width={20}
            />
          </Button>
        </div>
        <div className="flex justify-end items-center tabletlg:justify-center w-full">
          <Button
            disabled={calendarLoading}
            onClick={() => dayHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            className={
              currentView !== 'timeGridDay'
                ? 'flex justify-center items-center text-[14px] font-[700] text-text_color rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970] '
                : 'text-primary_color  hover:text-primary_color flex justify-center items-center text-[14px] font-[700]  rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970]  '
            }
            style={{
              borderTopLeftRadius: '21px',
              borderBottomLeftRadius: '21px',
            }}
          >
            Day
          </Button>
          <Button
            disabled={calendarLoading}
            onClick={() => weekHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            className={
              currentView !== 'timeGridWeek'
                ? 'flex justify-center items-center text-[14px] font-[700] text-text_color !rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970] '
                : 'text-primary_color  hover:text-primary_color flex justify-center items-center text-[14px] font-[700]  rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970]  '
            }
          >
            Week
          </Button>
          <Button
            disabled={calendarLoading}
            onClick={() => monthHandle({
                calendarRef,
                fetchSlots,
                setFetchSlots,
              })}
            className={
              currentView !== 'dayGridMonth'
                ? 'flex justify-center items-center text-[14px] font-[700] text-text_color rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970] '
                : 'text-primary_color  hover:text-primary_color flex justify-center items-center text-[14px] font-[700]  rounded-[0px] py-[18px] px-[15px]  border-[#6b7a9970] hover:!border-[#6b7a9970]  '
            }
            style={{
              borderTopRightRadius: '21px',
              borderBottomRightRadius: '21px',
            }}
          >
            Month
          </Button>
        </div>
      </div>
    </div>
  );
}
export default CalenderHeader;

import {
 Button, Form, Image, Input, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import moment from 'moment-timezone';
import { CloseOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import useDebounce from '../../utils/debounce';
import { useStore } from '../../store/store';
import { getAvailableUser } from '../../services/viewProfile';
import {
  addDateToUtcPerTz,
  chooseRoles,
  timeIntoMins,
  tzToUtcConvertorForAvUser,
} from '../../utils/calender.utils';
import EventAddSlot from './EventAddSlot/EventAddSlot';
import EventAddStudent from './EventAddStudent/EventAddStudent';
import EventAddTimezone from './EventAddTimezone/EventAddTimezone';
import EventAddStatus from './EventAddStatus/EventAddStatus';
import EventAddCourses from './EventAddCourses/EventAddCourses';
import EventAddUsers from './EventAddUsers/EventAddUsers';
import EventCustomRepetition from './EventCustomRepetition/EventCustomRepetition';

function EventForm({
  onFinish,
  rows,
  isLoadingCreate,
  teacherId,
  closeModal,
  isProfile,
}: {
  onFinish: (value: any) => void;
  isLoadingCreate: boolean;
  rows: { time: string; date: string; users: any }[];
  teacherId?: number;
  isProfile?: boolean;
  closeModal: () => void;
}) {
  const [repetitionValue, setRepetitionValue] = useState<string | any>('');
  const [slotTypeValue, setSlotTypeValue] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [courseHandle, setCourseHandle] = useState<boolean>(false);
  const [searchString, setSearchString] = useState<string>('');
  const [roles, setRoles] = useState<string[]>([]);
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<number | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(null);
  const [date, setDate] = useState<any>(null);
  const [userTz, setUserTz] = useState<string | undefined>(undefined);

  // Zustand Store
  const offset = useStore((state: any) => state.offset);
  const setOffset = useStore((state: any) => state.setOffset);
  const timezone = useStore((state: any) => state.timezone);
  const userData = useStore((state: any) => state.userData);
  const setUserData = useStore((state: any) => state.setUserData);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const {
    data: availableUserData,
    isLoading: availableUserIsLoading,
    refetch: availableUserRefetch,
  } = useQuery(
    [
      'get-all-available-users',
      selectedStartDate,
      selectedEndDate,
      date,
      roles,
      debouncedSearchTerm,
      offset,
      timezone,
      repetitionValue,
      selectedStudent,
      slotTypeValue,
      setSlotTypeValue,
    ],
    () => getAvailableUser({
        userRoles: roles,
        slotTimeStart:
          selectedStartDate
          && `${timeIntoMins({
            timeStr: selectedStartDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: selectedStartDate,
              timezone,
              selectedTimezone,
            }),
          })}`,
        slotTimeEnd:
          selectedEndDate
          && `${timeIntoMins({
            timeStr: selectedEndDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: selectedEndDate,
              timezone,
              selectedTimezone,
            }),
          })}`,
        addTimeStart: tzToUtcConvertorForAvUser({
          timeStr: selectedStartDate,
          timezone: timezone.split('-')[0],
          orgDate: addDateToUtcPerTz({
            date: date && dayjs(date).format(),
            timezone,
            selectedTimezone,
            timeChange: false,
          }),
        }),
        addTimeEnd:
          tzToUtcConvertorForAvUser({
            timeStr: selectedEndDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: date && dayjs(date).format(),
              timezone,
              selectedTimezone,
              timeChange: false,
            }),
          })
          < tzToUtcConvertorForAvUser({
            timeStr: selectedStartDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: date && dayjs(date).format(),
              timezone,
              selectedTimezone,
              timeChange: false,
            }),
          })
            ? moment(
                tzToUtcConvertorForAvUser({
                  timeStr: selectedEndDate,
                  timezone: timezone.split('-')[0],
                  orgDate: addDateToUtcPerTz({
                    date: date && dayjs(date).format(),
                    timezone,
                    selectedTimezone,
                    timeChange: false,
                  }),
                }),
              )
                .utc()
                .add(1, 'day')
                .format()
            : tzToUtcConvertorForAvUser({
                timeStr: selectedEndDate,
                timezone: timezone.split('-')[0],
                orgDate: addDateToUtcPerTz({
                  date: date && dayjs(date).format(),
                  timezone,
                  selectedTimezone,
                  timeChange: false,
                }),
              }),
        // data should be in format
        addDate: addDateToUtcPerTz({
          date: date && dayjs(date).format(),
          timezone,
          selectedTimezone,
          timeChange: false,
        }),
        search: debouncedSearchTerm,
        offset,
        timezone,
        repetitionValue,
        ...(selectedStudent
          ? {
              studentId: selectedStudent,
            }
          : {}),
      }),
    {
      onSuccess: (data) => {
        setUserData({
          allCounts: data?.allCounts,
          users: [...(userData?.users || []), ...(data?.users || [])],
        });
      },
      enabled:
        !!(roles?.length > 0)
        && !!(timezone?.length > 0)
        && !!selectedStartDate
        && !!selectedEndDate
        && !!timezone
        && !!date
        && !!repetitionValue
        && ((slotTypeValue === 'REGULAR'
          || slotTypeValue === 'DEMO'
          || slotTypeValue === 'COVER_UP')
        && !!selectedStudent
        && repetitionValue !== 'Custom'
          ? true
          : !!(
              slotTypeValue === 'MEETING'
              || slotTypeValue === 'LEAVE'
              || slotTypeValue === 'NOT_AVAILABLE'
              || slotTypeValue === 'BREAK'
              || slotTypeValue === 'RAMADAN_BREAK'
              || slotTypeValue === 'TRAINING'
            ) && repetitionValue !== 'Custom'),
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  useEffect(() => {
    if (slotTypeValue) {
      setRoles(chooseRoles(slotTypeValue));
    }
    return () => {};
  }, [slotTypeValue]);

  useEffect(() => {
    if (!!selectedStartDate && !!selectedEndDate) {
      setUserData({});
      setOffset({});
      // new check for running api on meeting etc
      if (
        (slotTypeValue === 'TRAINING'
          || slotTypeValue === 'INTERVIEW'
          || slotTypeValue === 'MEETING'
          || slotTypeValue === 'BREAK'
          || slotTypeValue === 'RAMADAN_BREAK'
          || slotTypeValue === 'LEAVE')
        && repetitionValue
        && !(repetitionValue === 'Custom')
      ) {
        availableUserRefetch();
      }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStartDate, selectedEndDate, debouncedSearchTerm, roles, timezone, repetitionValue]);

  const repeatHandleOnChange = (value: string) => {
    setRepetitionValue(value);
  };

  const slotHandler = (value: string) => {
    setSlotTypeValue(value);
    setSelectedStudent(null);
    if (value === 'REGULAR' || value === 'DEMO' || value === 'COVER_UP') {
      setCourseHandle(true);
      form.setFieldValue('student', null);
      setSelectedStudent(null);
    } else {
      setCourseHandle(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchString(value);
  };

  return (
    <Spin className="flex justify-center items-center w-full h-full" spinning={isLoadingCreate}>
      <Form onFinish={onFinish} disabled={isLoadingCreate} form={form} autoComplete="new-password">
        <div className="flex justify-center items-center w-full flex-col ">
          <div className="flex justify-end items-center w-full my-[5px] mr-[10px]">
            <Button
              className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer"
              onClick={closeModal}
            >
              <CloseOutlined />
            </Button>
          </div>

          <div className="flex justify-center items-center w-full mobile:flex-col">
            <EventAddSlot
              slotHandler={slotHandler}
              setSlotTypeValue={setSlotTypeValue}
              setCourseHandle={setCourseHandle}
            />
          </div>

          <div className="w-full">
            {(slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP') && (
              <EventAddStudent
                setSelectedStudent={setSelectedStudent}
                form={form}
                isProfile={isProfile}
              />
            )}
          </div>

          {/* ADD ZOOM LINK */}
          {slotTypeValue === 'DEMO' && (
            <div
              className="flex justify-center items-center w-full px-[20px]"
              style={{ borderBottom: '2px solid  #F5F6F7' }}
            >
              <div className="flex justify-center items-center w-[30px] h-[30px]">
                <Image
                  src="/assets/icons/zoom.svg"
                  alt="img"
                  preview={false}
                  width={25}
                  height={25}
                />
              </div>
              <Form.Item
                name="addZoom"
                className="w-full !mb-[0px]"
                rules={[
                  {
                    required: true,
                    message: 'Please provide Zoom link!',
                  },
                ]}
              >
                <Input
                  placeholder="Add Zoom Link"
                  className="h-[60px] !shadow-none !outline-none !border-none !rounded-none"
                  autoComplete="new-password"
                />
              </Form.Item>
            </div>
          )}

          <EventAddTimezone
            form={form}
            slotTypeValue={slotTypeValue}
            studentId={selectedStudent}
            setUserTz={setUserTz}
            userTz={userTz}
          />

          <EventAddStatus
            repeatHandleOnChange={repeatHandleOnChange}
            slotTypeValue={slotTypeValue}
            form={form}
            setRepetitionValue={setRepetitionValue}
            isProfile={isProfile}
          />

          <EventCustomRepetition
            roles={roles}
            selectedStudent={selectedStudent}
            repetitionValue={repetitionValue}
            rows={rows}
            slotTypeValue={slotTypeValue}
            setSelectedStartDate={setSelectedStartDate}
            setSelectedEndDate={setSelectedEndDate}
            teacherId={teacherId}
            form={form}
            setDate={setDate}
            userTz={userTz && userTz?.split('-')[0]}
          />

          <div className="w-full">
            {repetitionValue !== 'Custom'
              && repetitionValue
              && selectedStartDate
              && selectedEndDate && (
                <EventAddUsers
                  form={form}
                  selectedStudent={selectedStudent}
                  repetitionValue={repetitionValue}
                  teacherId={teacherId}
                  availableUserIsLoading={availableUserIsLoading}
                  handleSearch={handleSearch}
                  setSelectedTeacher={setSelectedTeacher}
                  selectedStartDate={selectedStartDate}
                  selectedEndDate={selectedEndDate}
                  allCounts={availableUserData?.allCounts}
                  slotTypeValue={slotTypeValue}
                />
              )}
          </div>
          <EventAddCourses
            courseHandle={courseHandle}
            studentId={selectedStudent}
            teacherId={selectedTeacher}
            slotType={slotTypeValue ?? undefined}
          />
          <div
            className="flex justify-center items-center gap-x-[10px] px-[20px] w-full h-full py-[10px]"
            style={{ borderBottom: ' 2px solid  #F5F6F7' }}
          >
            <div className="flex justify-center items-center w-[30px] h-[30px]">
              <Image
                src="/assets/icons/addnote.svg"
                alt="img"
                preview={false}
                width={30}
                height={30}
              />
            </div>
            <div className="flex justify-center items-center w-full">
              <Form.Item name="addNote" className="w-full !mb-[0px]">
                <Input
                  placeholder="Add Note"
                  className="h-[40px] !shadow-none !outline-none"
                  style={{ border: 'none' }}
                  autoComplete="new-password"
                />
              </Form.Item>
            </div>
          </div>
          <div className="flex justify-end items-center w-full px-[20px] py-[10px]">
            <Button type="primary" htmlType="submit">
              {isLoadingCreate ? 'Submiting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </Form>
    </Spin>
  );
}

EventForm.defaultProps = {
  teacherId: 0,
  isProfile: false,
};

export default EventForm;

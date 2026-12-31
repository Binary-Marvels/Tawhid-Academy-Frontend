/* eslint-disable react/jsx-indent */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/require-default-props */
import {
 Button, Checkbox, CheckboxProps, Form, Image, Input, Spin,
} from 'antd';
import React, { MutableRefObject, useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import moment from 'moment-timezone';
import { CloseOutlined } from '@ant-design/icons';
import { getAvailableUser } from '../../../services/viewProfile';
import useDebounce from '../../../utils/debounce';
import AddCourses from './AddCourses/AddCourses';
import AddStatus from './AddStatus/AddStatus';
import AddSlot from './AddSlot/AddSlot';
import AddUsers from './AddUsers/AddUsers';
import { useStore } from '../../../store/store';
import {
  addDateToUtcPerTz,
  chooseRoles,
  timeIntoMins,
  tzToUtcConvertorForAvUser,
} from '../../../utils/calender.utils';

import AddTimezone from './AddTimezone/AddTimezone';
import AddStudents from './AddStudents/AddStudents';
import { EventType } from '../CalenderEditEventModal/CalenderEditEvent.interface';
import CustomRepetition from './CustomRepetition/CustomRepetition';
import EditUserSlot from '../EditEventForm/EditUserSlot/EditUserSlot';

function AddEventForm({
  onFinish,
  setSelectedEndDate,
  selectedEndDate,
  isLoadingCreate,
  selectedEventDate,
  calendarRef,
  teacherId,
  isSummary,
  editableEvent,
  closeModal,
  setSelectedEventDate,
  setForm,
  coverupDemo,
}: {
  onFinish: (value: any) => void;
  setSelectedEndDate: (time: string) => void;
  selectedEndDate: string | null;
  isLoadingCreate: boolean;
  selectedEventDate?: string | any;
  calendarRef?: MutableRefObject<any>;
  teacherId?: number;
  isSummary?: boolean;
  editableEvent?: EventType | null;
  closeModal: () => void;
  setSelectedEventDate?: (value: any) => void;
  setForm?: (value: any) => void;
  coverupDemo?: boolean;
}) {
  const [repetitionValue, setRepetitionValue] = useState<string | any>('');
  const [slotTypeValue, setSlotTypeValue] = useState<string | null>(null);
  const [form] = Form.useForm();
  const [courseHandle, setCourseHandle] = useState<boolean>(false);
  const [searchString, setSearchString] = useState<string>('');
  const [roles, setRoles] = useState<string[]>([]);
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedStartDate, setSelectedStartDate] = useState<string | null>(null);
  const [userTz, setUserTz] = useState<string | undefined>(undefined);

  // Check for demo and cover
  const typeStatus = editableEvent?.extendedProps?.slotType === 'STUDENT_ON_LEAVE'
    || editableEvent?.extendedProps?.slotType === 'TEACHER_ON_LEAVE'
    || editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW'
    || editableEvent?.extendedProps?.status === 'TEACHER_NO_SHOW';

  useEffect(() => {
    if (form && setForm) {
      setForm(form);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  // Zustand Store
  const offset = useStore((state: any) => state.offset);
  const setOffset = useStore((state: any) => state.setOffset);
  const timezone = useStore((state: any) => state.timezone);
  const userData = useStore((state: any) => state.userData);
  const setUserData = useStore((state: any) => state.setUserData);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const selectedUserCalendar = useStore((state: any) => state.selectedUserCalendar);
  const setIsUserAvailable = useStore((state: any) => state.setIsUserAvailable);

  const stdNoShowSlotTeacher = editableEvent?.extendedProps?.users?.find(
    (user: any) => user.role === 'TEACHER',
  );

  const {
    data: availableUserData,
    isLoading: availableUserIsLoading,
    isRefetching: availableUserIsRefetcing,
    isFetching: availableUserIsFetching,
    refetch: availableUserRefetch,
  } = useQuery(
    [
      'get-all-available-users',
      selectedStartDate,
      selectedEndDate,
      selectedEventDate?.date,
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
        ...(isSummary
        && !!editableEvent
        && !(
          slotTypeValue === 'INTERVIEW'
          || slotTypeValue === 'MEETING'
          || slotTypeValue === 'TRAINING'
        )
          ? { userId: editableEvent?.extendedProps?.teacherId }
          : coverupDemo && editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW'
            ? {
                userId: stdNoShowSlotTeacher?.id,
              }
            : {}),
        userRoles: roles,
        ...(!typeStatus
        && (slotTypeValue === 'REGULAR'
          || slotTypeValue === 'DEMO'
          || slotTypeValue === 'COVER_UP'
          || slotTypeValue === 'LEAVE'
          || slotTypeValue === 'BREAK'
          || slotTypeValue === 'RAMADAN_BREAK'
          || slotTypeValue === 'NOT_AVAILABLE')
        && selectedUserCalendar
        && !isSummary
          ? { userId: selectedUserCalendar.id }
          : {}),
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
            // eslint-disable-next-line no-nested-ternary
            date: isSummary
              ? editableEvent?.extendedProps?.slotStartTime
              : selectedEventDate?.dateStr,
            timezone,
            selectedTimezone,
            timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
          }),
        }),
        addTimeEnd:
          tzToUtcConvertorForAvUser({
            timeStr: selectedEndDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              // eslint-disable-next-line no-nested-ternary
              date: isSummary
                ? editableEvent?.extendedProps?.slotEndTime
                : selectedEventDate?.dateStr,
              timezone,
              selectedTimezone,
              timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
            }),
          })
          < tzToUtcConvertorForAvUser({
            timeStr: selectedStartDate,
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: isSummary
                ? editableEvent?.extendedProps?.slotStartTime
                : selectedEventDate?.dateStr,
              timezone,
              selectedTimezone,
              timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
            }),
          })
            ? moment(
                tzToUtcConvertorForAvUser({
                  timeStr: selectedEndDate,
                  timezone: timezone.split('-')[0],
                  orgDate: addDateToUtcPerTz({
                    date: isSummary
                      ? editableEvent?.extendedProps?.slotStartTime
                      : selectedEventDate?.dateStr,
                    timezone,
                    selectedTimezone,
                    timeChange: selectedEventDate?.timeChange
                      ? selectedEventDate?.timeChange
                      : false,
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
                  date: isSummary
                    ? editableEvent?.extendedProps?.slotStartTime
                    : selectedEventDate?.dateStr,
                  timezone,
                  selectedTimezone,
                  timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
                }),
              }),
        addDate: addDateToUtcPerTz({
          date: isSummary
            ? editableEvent?.extendedProps?.slotStartTime
            : selectedEventDate?.dateStr,
          timezone,
          repetitionValue,
          ...(selectedStudent ? { studentId: selectedStudent } : {}),
        }),
        search: debouncedSearchTerm,
        offset,
        timezone,
        repetitionValue,
        // ...(selectedStudent || user[0]
        //   ? {
        //       studentId: typeStatus ? user[0] : selectedStudent,
        //     }
        //   : {}),
        ...(selectedStudent ? { studentId: selectedStudent } : {}),
      }),
    {
      onSuccess: (data) => {
        if (
          (slotTypeValue === 'REGULAR'
            || slotTypeValue === 'DEMO'
            || slotTypeValue === 'COVER_UP'
            || slotTypeValue === 'LEAVE'
            || slotTypeValue === 'BREAK'
            || slotTypeValue === 'RAMADAN_BREAK'
            || slotTypeValue === 'NOT_AVAILABLE')
          && (!coverupDemo || !typeStatus)
        ) {
          const availableUsers = data?.users?.map((user: any) => user.data).flat();

          const isUserAvailable = availableUsers.find((user: any) => {
            if (isSummary && !!editableEvent) {
              if (user.id === editableEvent.extendedProps.teacherId) {
                return user;
              }
            } else if (!coverupDemo && user.id === selectedUserCalendar?.id) {
              return user;
            }

            return undefined;
          });

          if (!isUserAvailable) {
            setIsUserAvailable(false);
            form.setFields([
              {
                name: `users`,
                errors: ['The user is not available in some of the future slots!'],
              },
            ]);
          } else if (!coverupDemo) {
            setIsUserAvailable(true);
            form.setFields([
              {
                name: `users`,
                errors: [],
                value: form.getFieldValue(`users`), // Optionally reset to the current value to refresh the field state
              },
            ]);
          }
        } else {
          if (coverupDemo && editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW') {
            const availableUsers = data?.users?.map((user: any) => user.data).flat();

            const isUserAvailable = availableUsers.find((user: any) => {
              if (isSummary && !!editableEvent) {
                if (user.id === editableEvent.extendedProps.teacherId) {
                  return user;
                }
              } else if (user.id === stdNoShowSlotTeacher?.id) {
                return user;
              }

              return undefined;
            });

            if (!isUserAvailable) {
              setIsUserAvailable(false);
              form.setFields([
                {
                  name: `users`,
                  errors: ['The user is not available in some of the future slots!'],
                },
              ]);
            } else if (!coverupDemo) {
              setIsUserAvailable(true);
              form.setFields([
                {
                  name: `users`,
                  errors: [],
                  value: form.getFieldValue(`users`), // Optionally reset to the current value to refresh the field state
                },
              ]);
            }
          }

          setUserData({
            allCounts: data?.allCounts,
            users: [...(userData?.users || []), ...(data?.users || [])],
          });
        }
      },
      enabled:
        !!(roles?.length > 0)
        && !!(timezone?.length > 0)
        && !!selectedStartDate
        && !!selectedEndDate
        && !!timezone
        && !!repetitionValue
        && (slotTypeValue === 'REGULAR' || slotTypeValue === 'DEMO' || slotTypeValue === 'COVER_UP')
        && !!selectedStudent
          ? (slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP')
            && !!selectedStudent
            && !(repetitionValue === 'Custom')
          : !!(
              slotTypeValue === 'MEETING'
              || slotTypeValue === 'LEAVE'
              || slotTypeValue === 'NOT_AVAILABLE'
              || slotTypeValue === 'BREAK'
              || slotTypeValue === 'RAMADAN_BREAK'
            ) && !(repetitionValue === 'Custom'),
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
      // if (slotTypeValue && repetitionValue && !(repetitionValue === 'Custom')) {
      //   availableUserRefetch();
      // }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStartDate, selectedEndDate, debouncedSearchTerm, roles, timezone, repetitionValue]);

  const repeatHandleOnChange = (value: string) => {
    setRepetitionValue(value);
  };
  const data = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(data);
  useEffect(() => {
    if (!slotTypeValue) {
      if (parsedDataUser?.User?.role === 'LMS_MANAGER') {
        setSlotTypeValue('MEETING');
      } else if (isSummary) {
        setSlotTypeValue('REGULAR');
        setCourseHandle(true);
      } else if (!selectedUserCalendar?.myCalendar && !typeStatus) {
        setSlotTypeValue('REGULAR');
        setCourseHandle(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue, isSummary]);

  const slotHandler = (value: string) => {
    setSlotTypeValue(value);
    setSelectedStudent(null);
    if (value === 'REGULAR' || value === 'DEMO' || value === 'COVER_UP') {
      setCourseHandle(true);
      form.setFieldValue('student', null);
      form.setFieldValue('zoom', null);
    } else {
      setCourseHandle(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchString(value);
  };

  const onChange: CheckboxProps['onChange'] = (e) => {
    const { checked } = e.target;
    setIsUserAvailable(checked);

    if (checked) {
      // Clear the error message without changing the value
      form.setFields([
        {
          name: 'users',
          errors: [],
        },
      ]);
    } else {
      // Set an error message
      form.setFields([
        {
          name: 'users',

          errors: ['The user is not available in some of the future slots!'],
        },
      ]);
    }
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
              <CloseOutlined rev={undefined} className="text-lg" />
            </Button>
          </div>

          <div className="flex justify-center items-center w-full mobile:flex-col">
            {/* Add Slot */}
            <AddSlot
              slotHandler={slotHandler}
              typeStatus={typeStatus}
              slotTypeInitial={editableEvent?.extendedProps?.slotType}
              slotStatusInitial={editableEvent?.extendedProps?.status}
              isSummary={isSummary}
            />
          </div>

          {/* add student */}
          <div className="w-full">
            {(slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP'
              || typeStatus) && (
              <AddStudents
                setSelectedStudent={setSelectedStudent}
                // typeStatus={typeStatus}
                initial={editableEvent?.extendedProps}
                slotTypeValue={slotTypeValue}
                form={form}
                teacherId={
                  !isSummary ? selectedUserCalendar?.id : editableEvent?.extendedProps?.teacherId
                }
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

          {/* add timezone */}
          <AddTimezone
            form={form}
            slotTypeValue={slotTypeValue}
            studentId={selectedStudent}
            setUserTz={setUserTz}
            userTz={userTz}
          />

          {/* Add Status */}
          <AddStatus
            repeatHandleOnChange={repeatHandleOnChange}
            slotTypeValue={slotTypeValue}
            form={form}
            setRepetitionValue={setRepetitionValue}
            isSummary={isSummary}
            typeStatus={typeStatus}
          />

          {/* Custom Repetition */}
          <CustomRepetition
            setSelectedEventDate={setSelectedEventDate}
            roles={roles}
            selectedStudent={selectedStudent}
            calendarRef={isSummary ? undefined : calendarRef}
            isSummary={isSummary}
            editableEvent={editableEvent}
            repetitionValue={repetitionValue}
            selectedEventDate={selectedEventDate}
            slotTypeValue={slotTypeValue}
            setSelectedStartDate={setSelectedStartDate}
            setSelectedEndDate={setSelectedEndDate}
            teacherId={teacherId}
            form={form}
            userTz={
              // eslint-disable-next-line no-nested-ternary
              userTz
                ? userTz?.split('-')[0]
                : typeStatus
                  ? editableEvent?.extendedProps?.timezone
                  : undefined
            }
            typeStatus={typeStatus}
            coverupDemo={coverupDemo}
          />

          {/* Add Courses */}
          <AddCourses
            courseHandle={courseHandle}
            teacherId={
              !isSummary ? selectedUserCalendar?.id : editableEvent?.extendedProps?.teacherId
            }
            slotType={slotTypeValue}
            studentId={selectedStudent}
          />

          {/* Add Users */}
          {(typeStatus && editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW')
          || (isSummary
            && editableEvent?.extendedProps?.slotType === 'FREE'
            && slotTypeValue !== 'TRAINING'
            && slotTypeValue !== 'INTERVIEW'
            && slotTypeValue !== 'MEETING') ? (
            <div className="w-full">
              <EditUserSlot
                editableEvent={editableEvent}
                handleSearch={handleSearch}
                slotTypeValue="COVER_UP"
                form={form}
                typeStatus={typeStatus || isSummary}
                teacher={
                  !isSummary
                  && typeStatus
                  && editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW'
                    ? {
                        firstName: selectedUserCalendar?.firstName,
                        lastName: selectedUserCalendar?.lastName,
                        username: selectedUserCalendar?.username,
                        id: selectedUserCalendar?.id,
                      }
                    : {
                        firstName: editableEvent?.extendedProps?.firstName,
                        lastName: editableEvent?.extendedProps?.lastName,
                        username: editableEvent?.extendedProps?.username,
                        id: editableEvent?.extendedProps?.teacherId,
                      }
                }
              />
            </div>
          ) : typeStatus && editableEvent?.extendedProps?.status === 'TEACHER_NO_SHOW' ? (
            <AddUsers
              typeStatus={typeStatus}
              form={form}
              selectedStudent={selectedStudent}
              repetitionValue="no-repeat"
              teacherId={teacherId}
              availableUserIsLoading={
                availableUserIsLoading || availableUserIsRefetcing || availableUserIsFetching
              }
              handleSearch={handleSearch}
              selectedStartDate={editableEvent?.extendedProps?.slotStartTime}
              selectedEndDate={editableEvent?.extendedProps?.slotEndTime}
              allCounts={availableUserData?.allCounts}
              slotTypeValue={slotTypeValue}
              userData={userData}
              coverupDemo={coverupDemo}
            />
          ) : (
            <div className="w-full">
              {slotTypeValue !== 'MEETING'
              && slotTypeValue !== 'INTERVIEW'
              && slotTypeValue !== 'TRAINING'
              && repetitionValue !== 'Custom'
              && slotTypeValue ? (
                <EditUserSlot
                  handleSearch={handleSearch}
                  slotTypeValue={slotTypeValue}
                  form={form}
                  typeStatus
                  teacher={{
                    firstName: selectedUserCalendar?.firstName,
                    lastName: selectedUserCalendar?.lastName,
                    username: selectedUserCalendar?.username,
                    id: selectedUserCalendar?.id,
                  }}
                />
              ) : (
                repetitionValue !== 'Custom'
                && repetitionValue
                && selectedStartDate
                && selectedEndDate && (
                  <AddUsers
                    form={form}
                    selectedStudent={selectedStudent}
                    repetitionValue={repetitionValue}
                    teacherId={teacherId}
                    availableUserIsLoading={
                      availableUserIsLoading || availableUserIsRefetcing || availableUserIsFetching
                    }
                    handleSearch={handleSearch}
                    selectedStartDate={selectedStartDate}
                    selectedEndDate={selectedEndDate}
                    allCounts={availableUserData?.allCounts}
                    slotTypeValue={slotTypeValue}
                  />
                )
              )}
            </div>
          )}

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
          <div className="flex justify-end items-center w-full px-[20px] py-[10px] gap-x-4">
            {(parsedDataUser?.User?.role === 'ADMIN' || parsedDataUser?.User?.role === 'HR') && (
              <Form.Item name="forceCreate" valuePropName="checked" className="mb-0">
                <Checkbox onChange={onChange}>Force Create Slot</Checkbox>
              </Form.Item>
            )}

            <Button
              type="primary"
              htmlType="submit"
              loading={isLoadingCreate}
              disabled={
                availableUserIsLoading || availableUserIsRefetcing || availableUserIsFetching
              }
            >
              Submit
            </Button>
          </div>
        </div>
      </Form>
    </Spin>
  );
}

AddEventForm.defaultProps = {
  coverupDemo: false,
};

export default AddEventForm;

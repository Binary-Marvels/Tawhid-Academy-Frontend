/* eslint-disable @typescript-eslint/no-shadow */
import {
 Button, Form, Image, Input, message, Modal, Radio,
} from 'antd';
import React, {
 Dispatch, SetStateAction, useEffect, useRef, useState,
} from 'react';
import { useMutation } from 'react-query';
import 'dayjs/locale/en';
import { CloseOutlined, HistoryOutlined, WarningOutlined } from '@ant-design/icons';
import moment from 'moment-timezone';
import FullCalendar from '@fullcalendar/react';
import useDebounce from '../../../utils/debounce';
import EditEventCourse from './EditEventCourse/EditEventCourse';
import EditStatus from './EditStatus/EditStatus';
import EditUserSlot from './EditUserSlot/EditUserSlot';
import { useStore } from '../../../store/store';
import { EventType } from '../CalenderEditEventModal/CalenderEditEvent.interface';
import { updateSlot } from '../../../services/calender';
import EditSlotTime from './EditSlotTime/EditSlotTime';
import EditTimezone from './EditTimezone/EditTimezone';
import EditSlotType from './EditSlotType/EditSlotType';
import EditStudent from './EditStudent/EditStudent';
import DeleteSlotModal from './DeleteSlotModal/DeleteSlotModal';
import { tzToUtcConvertorForCreateSlot } from '../../../utils/calender.utils';
import SlotHistoryModal from './SlotHistoryModal/SlotHistoryModal';
import CalenderEventModal from '../CalenderEventModal/CalenderEventModal';
import CreateWarningModal from './CreateWarningModal/CreateWarningModal';
import StartSessionBtnCalendar from './StartSessionBtnCalendar';

const chooseRoles = ({ slotTypeValue, type = '' }: any) => {
  if (slotTypeValue === 'REGULAR' || type === 'REGULAR') {
    return ['STUDENT', 'TEACHER'];
  }
  if (slotTypeValue === 'DEMO' || type === 'DEMO') {
    return ['STUDENT', 'TEACHER'];
  }
  if (slotTypeValue === 'COVER_UP' || type === 'COVER_UP') {
    return ['STUDENT', 'TEACHER'];
  }
  if (slotTypeValue === 'TRAINING' || type === 'TRAINING') {
    return ['TEACHER'];
  }
  if (slotTypeValue === 'INTERVIEW' || type === 'INTERVIEW') {
    return ['ADMIN', 'TEACHER', 'HR'];
  }
  if (slotTypeValue === 'MEETING' || type === 'MEETING') {
    return ['ADMIN', 'TEACHER', 'HR', 'AGENT', 'SCHEDULER', 'MAIN_SCHEDULER'];
  }
  if (slotTypeValue === 'BREAK' || type === 'BREAK') {
    return [];
  }
  if (slotTypeValue === 'LEAVE' || type === 'LEAVE') {
    return [];
  }
  return [];
};

function EditEventForm({
  editableEvent,
  setIsEditModalVisible,
  refetch,
  getMe,
  isSummary,
  selectedEventDate,
  setSelectedEventDate,
  setIsEventModalVisible,
  SlotData,
}: {
  SlotData: any;
  getMe: any;
  setIsEditModalVisible: Dispatch<SetStateAction<boolean>>;
  setIsEventModalVisible: Dispatch<SetStateAction<boolean>> | undefined;
  refetch: () => void;
  editableEvent: EventType;
  isSummary?: boolean;
  selectedEventDate?: any;
  setSelectedEventDate?: (value: any) => void;
}) {
  const [searchString, setSearchString] = useState<string>('');
  const [slotTypeValue, setSlotTypeValue] = useState<string>('');
  const [slotStatusValue, setSlotStatusValue] = useState<string>('');
  const [roles, setRoles] = useState<string[]>([]);
  const [selectedEditEndTime, setSelectedEditEndTime] = useState<string>('');
  const [selectedEditStartTime, setSelectedEditStartTime] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isSlotHistoryModalOpen, setIsSlotHistoryModalOpen] = useState<boolean>(false);
  const [isCreateWarningModalOpen, setIsCreateWarningModalOpen] = useState<boolean>(false);
  const [slotId, setSlotId] = useState<number | undefined>(undefined);
  const [isPastDate, setIsPastDate] = useState<boolean>(false);
  const [isTodayAndBefore, setIsTodayAndBefore] = useState<boolean>(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);
  const [converted, setConverted] = useState<string | null | undefined>(null);
  const calendarRef = useRef<FullCalendar | any>(null);

  const [form] = Form.useForm();
  const debouncedSearchTerm = useDebounce(searchString, 300);
  useEffect(() => {
    if (isSummary) {
      setSlotId(editableEvent?.extendedProps?.id);
    } else {
      setSlotId(editableEvent.extendedProps?.parentSlotId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timezone = useStore((state: any) => state.timezone);
  const setTimezone = useStore((state: any) => state.setTimezone);
  const setOffset = useStore((state: any) => state.setOffset);
  const setUserData = useStore((state: any) => state.setUserData);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setSkipSlotOperation = useStore((state: any) => state.setSkipSlotOperation);
  const setNextSlotsData = useStore((state: any) => state.setNextSlotsData);

  const handleSearch = (value: string) => {
    setSearchString(value);
  };

  const slotHandler = (value: string) => {
    setSlotTypeValue(value);
  };

  useEffect(() => {
    if (!!selectedEditStartTime && !!selectedEditEndTime) {
      setUserData({});
      setOffset({});
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedEditStartTime,
    selectedEditEndTime,
    debouncedSearchTerm,
    roles,
    timezone,
    slotTypeValue,
  ]);

  useEffect(() => {
    if (editableEvent?.extendedProps?.timezone) {
      setTimezone(editableEvent?.extendedProps?.timezone);
    }
    if (editableEvent?.extendedProps?.slotType) {
      setSlotTypeValue(editableEvent?.extendedProps?.slotType);
    }

    if (editableEvent?.extendedProps?.slotEndTime) {
      setSelectedEditEndTime(editableEvent?.extendedProps?.slotEndTime);
    }
    if (editableEvent?.extendedProps?.slotStartTime) {
      setSelectedEditStartTime(editableEvent?.extendedProps?.slotStartTime);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editableEvent]);

  useEffect(() => {
    if (SlotData?.slot) {
      form.setFieldValue('addNote', SlotData?.slot.notes);
      form.setFieldValue('reason', SlotData?.slot?.reason);
      form.setFieldValue('lateMinutes', SlotData?.slot?.lateMinutes ?? null);
    } else {
      form.setFieldValue('addNote', editableEvent?.extendedProps?.notes);
      form.setFieldValue('reason', editableEvent?.extendedProps?.reason);
      form.setFieldValue('lateMinutes', editableEvent?.extendedProps?.lateMinutes ?? null);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [SlotData?.slot]);

  useEffect(() => {
    if (slotTypeValue) {
      setRoles(chooseRoles({ slotTypeValue }));
    }
    return () => {};
  }, [slotTypeValue]);

  // Mutating the edit data
  const { mutate, isLoading } = useMutation((data: any) => updateSlot(data), {
    onSuccess: (res) => {
      message.success({
        content: res?.message,
        style: {
          marginTop: '55px',
        },
      });
      setNextSlotsData(res?.slotsInSequence);

      if (setIsEventModalVisible && res?.slotsInSequence) {
        setIsEventModalVisible(true);
      }
      setIsEditModalVisible(false);
      const skipKey = editableEvent?.extendedProps?.SkipKey;
      const skipValue = skipKey?.split('skip:')[1].split('-')[0];
      if (skipValue !== undefined) {
        setSkipSlotOperation(+skipValue);
      }
      refetch();
    },
    onError: (err: any) => {
      message.error({
        content: err?.response?.data?.message,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  const showModal = () => {
    setIsModalOpen(true);
  };

  const showSlotHistoryModal = () => {
    setIsSlotHistoryModalOpen(true);
  };
  const showCreateModal = () => {
    setIsCreateWarningModalOpen(true);
  };

  const onFinish = (values: any) => {
    let users = values?.users?.map((user: any) => ({
      id: Number(user?.value ? user?.value : user),
    }));

    const student = values?.student;

    if (
      values.slotType === 'REGULAR'
      || values.slotType === 'COVER_UP'
      || values.slotType === 'DEMO'
    ) {
      users = [...users, { id: +student }];
    }

    let addTimeStart = null;
    let addTimeEnd = null;
    let addDate = null;
    if (isSummary) {
      addTimeStart = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(timezone)
        .utc()
        .format();
      addTimeEnd = moment(editableEvent?.extendedProps?.slotEndTime).tz(timezone).utc().format();
      addDate = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(timezone)
        .startOf('day')
        .utc()
        .format();
    } else {
      addDate = moment(editableEvent?.start).tz(timezone).startOf('day').utc()
.format();
      addTimeStart = tzToUtcConvertorForCreateSlot({
        timeStr: values?.time[0]?.format(),
        timezone,
        orgDate: addDate,
      });

      addTimeEnd = tzToUtcConvertorForCreateSlot({
        timeStr: values?.time[1]?.format(),
        timezone,
        orgDate: addDate,
      });
    }

    if (addTimeEnd < addTimeStart) {
      addTimeEnd = moment(addTimeEnd).utc().add(1, 'day').format();
    }

    const data = {
      courseId: values?.course?.value ? Number(values?.course?.value) : values?.course,
      addDate,
      unpaidReason: values?.unpaidReason,
      addTimeStart,
      addTimeEnd,
      status: values?.status,
      timezone,
      slotType: values?.slotType,
      users,
      notes: values?.addNote,
      converted: values?.convert,
      ...(values?.reason ? { reason: values?.reason } : {}),
      // Late minutes
      lateMinutes:
        values?.lateMinutes === undefined
        || values?.lateMinutes === null
        || values?.lateMinutes === ''
          ? null
          : Number(values.lateMinutes),
      slotId,
    };
    mutate(data);
  };

  useEffect(() => {
    const yesterday = moment().tz(selectedTimezone).subtract(1, 'day').endOf('day')
.format();
    let eventDate: any = null;
    if (isSummary) {
      eventDate = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(selectedTimezone)
        .startOf('day')
        .format();
    } else {
      eventDate = moment(editableEvent?.start).tz(selectedTimezone).startOf('day').format();
    }

    const beforeDate = moment(eventDate).isBefore(yesterday);
    setIsPastDate(beforeDate);

    // for today calculations
    const today = moment().tz(selectedTimezone).startOf('day');
    setIsTodayAndBefore(today.isSameOrAfter(eventDate));

    return () => {};
  }, [
    editableEvent?.start,
    selectedTimezone,
    editableEvent?.extendedProps?.slotStartTime,
    isSummary,
  ]);

  useEffect(() => {
    if (editableEvent?.extendedProps?.users?.length > 0) {
      const student = editableEvent?.extendedProps?.users?.filter(
        (user: any) => user?.role === 'STUDENT',
      );
      setConverted(student[0]?.converted?.toString());
    }
    return () => {};
  }, [editableEvent?.extendedProps?.users]);
  // This is for the demo and cover model
  const openModal = () => {
    if (
      getMe?.role === 'MAIN_SCHEDULER'
      || getMe?.role === 'ADMIN'
      || getMe?.role === 'AGENT'
      || getMe?.role === 'HR'
      || getMe?.role === 'SCHEDULER'
    ) {
      setIsModalVisible(true);
    } else {
      setIsModalVisible(false);
    }
  };

  const closeModal = () => {
    Modal.confirm({
      centered: true,
      title: 'Are you sure you want to close?',
      content: 'If you close the modal, your changes will be lost.',
      onOk: () => {
        setIsModalVisible(false);
        setTimezone('');
      },
      onCancel: () => {},

      okButtonProps: {
        type: 'primary',
        style: {
          backgroundColor: '#0755ba',
          color: '#ffffff',
        },
      },

      cancelButtonProps: {
        type: 'default',
        style: {
          borderColor: '#0755ba',
          color: '#0755ba',
        },
      },
    });
  };
  return (
    <Form onFinish={onFinish} disabled={isLoading} autoComplete="new-password" form={form}>
      <div className="flex justify-center items-center w-full flex-col editForm">
        <div className="flex justify-end items-center w-full mt-[5px] mr-[10px] gap-x-2">
          {(editableEvent?.extendedProps?.status === 'INCOMPLETE'
            || editableEvent?.extendedProps?.status === 'COMPLETE'
            || editableEvent?.extendedProps?.status === 'TEACHER_NO_SHOW')
            && (getMe?.role === 'ADMIN'
              || getMe?.role === 'MAIN_SCHEDULER'
              || getMe?.role === 'SCHEDULER'
              || getMe?.role === 'AGENT'
              || getMe?.role === 'HR') && (
              <Button
                className="flex justify-center items-center hover:bg-red-100 hover:!border-red-500 hover:!text-[#fff] bg-transparent h-[30px] cursor-pointer"
                onClick={showCreateModal}
              >
                <WarningOutlined rev={undefined} className="text-red-600 text-lg" />
              </Button>
            )}

          {/* Start session button */}
          {getMe?.role === 'TEACHER' && editableEvent?.extendedProps?.startSession && (
            <StartSessionBtnCalendar slotData={editableEvent?.extendedProps} />
          )}

          {getMe?.role === 'STUDENT' || getMe?.role === 'TEACHER' ? null : (
            <Button
              className="flex justify-center items-center hover:!bg-primary_color hover:!text-[#fff] bg-transparent h-[30px] cursor-pointer"
              onClick={showSlotHistoryModal}
            >
              <HistoryOutlined rev={undefined} className="text-lg" />
            </Button>
          )}
          <Button
            className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer"
            onClick={() => setIsEditModalVisible(false)}
          >
            <CloseOutlined rev={undefined} className="text-lg" />
          </Button>
        </div>
        <div className="max-h-[calc(100vh-200px)] w-full overflow-auto">
          {/* time zone and slottype */}
          <EditSlotType editableEvent={editableEvent} slotHandler={slotHandler} />
          {(slotTypeValue === 'REGULAR'
            || slotTypeValue === 'DEMO'
            || slotTypeValue === 'COVER_UP') && <EditStudent editableEvent={editableEvent} />}
          {/* edit timezone */}
          <EditTimezone editableEvent={editableEvent} />
          {/* Edit status */}
          <EditStatus
            form={form}
            editableEvent={editableEvent}
            isTodayAndBefore={isTodayAndBefore}
            slotTypeValue={slotTypeValue}
            setSlotStatusValue={setSlotStatusValue}
          />
          {/* Date And Time  */}
          <EditSlotTime
            editableEvent={editableEvent}
            setSelectedEditStartTime={setSelectedEditStartTime}
            setSelectedEditEndTime={setSelectedEditEndTime}
            isSummary={isSummary}
          />

          {/* Late Minutes */}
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
              <Form.Item name="lateMinutes" className="w-full !mb-[0px]">
                <Input
                  placeholder="Enter late minutes"
                  className="h-[40px] !shadow-none !outline-none"
                  style={{ border: 'none' }}
                  autoComplete="new-password"
                  inputMode="numeric"
                  onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      form.setFieldValue('lateMinutes', value);
                    }}
                  disabled={getMe?.role === 'STUDENT' || getMe?.role === 'TEACHER'}
                />
              </Form.Item>
            </div>
          </div>

          {/* edit  Course */}
          {(slotTypeValue === 'REGULAR'
            || slotTypeValue === 'DEMO'
            || slotTypeValue === 'COVER_UP') && (
            <EditEventCourse
              SlotData={SlotData}
              editableEvent={editableEvent}
              slotTypeValue={slotTypeValue}
            />
          )}

          {/* edit user slot  */}
          <EditUserSlot
            editableEvent={editableEvent}
            handleSearch={handleSearch}
            slotTypeValue={slotTypeValue}
            form={form}
          />
          {(slotTypeValue === 'BREAK'
            || slotTypeValue === 'LEAVE'
            || editableEvent?.extendedProps?.slotType === 'BREAK'
            || editableEvent?.extendedProps?.slotType === 'LEAVE') && (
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
                <Form.Item
                  name="reason"
                  className="w-full !mb-[0px]"
                  initialValue={SlotData?.slot?.reason}
                  rules={[{ required: true, message: 'Please enter your reason!' }]}
                >
                  <Input
                    placeholder="Add Reason"
                    className="h-[40px] !shadow-none !outline-none"
                    style={{ border: 'none' }}
                    autoComplete="new-password"
                    disabled={getMe?.role === 'STUDENT' || getMe?.role === 'TEACHER'}
                  />
                </Form.Item>
              </div>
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
              <Form.Item
                name="addNote"
                className="w-full !mb-[0px]"
                initialValue={SlotData?.slot?.notes}
              >
                <Input
                  placeholder="Add Note"
                  className="h-[40px] !shadow-none !outline-none"
                  style={{ border: 'none' }}
                  autoComplete="new-password"
                  disabled={getMe?.role === 'STUDENT' || getMe?.role === 'TEACHER'}
                />
              </Form.Item>
            </div>
          </div>
          {slotTypeValue === 'DEMO' && getMe?.role !== 'STUDENT' && (
            <div className="flex flex-col justify-start items-start  w-full px-[25px] py-[10px] mt-[5px]">
              <h5 className="pb-[10px]">Converted:</h5>
              <Form.Item name="convert" className="w-full !mb-[0px]" initialValue={converted}>
                <Radio.Group defaultValue={converted}>
                  <Radio value="true">Yes</Radio>
                  <Radio value="false">No</Radio>
                </Radio.Group>
              </Form.Item>
            </div>
          )}

          {slotStatusValue === 'INCOMPLETE'
            && (slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP'
              || editableEvent?.extendedProps?.slotType === 'REGULAR'
              || editableEvent?.extendedProps?.slotType === 'COVER_UP'
              || editableEvent?.extendedProps?.slotType === 'DEMO') && (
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
                  <Form.Item
                    name="unpaidReason"
                    className="w-full !mb-[0px]"
                    rules={[{ required: true, message: 'Unpaid reason is required!' }]}
                  >
                    <Input
                      placeholder="Unpaid Reason"
                      className="h-[40px] !shadow-none !outline-none"
                      style={{ border: 'none' }}
                    />
                  </Form.Item>
                </div>
              </div>
            )}
        </div>
        <div className="flex justify-end items-between gap-x-[10px] w-full px-[20px] py-[10px]">
          {(getMe?.role === 'ADMIN'
            || getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'SCHEDULER'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR') && (
            <Button
              danger
              onClick={showModal}
              type="primary"
              disabled={
                isPastDate
                || editableEvent?.extendedProps?.slotType === 'FREE'
                || getMe?.role === 'STUDENT'
                || getMe?.role === 'TEACHER'
                || (getMe?.role === 'AGENT'
                  && editableEvent?.extendedProps?.slotType !== 'REGULAR'
                  && editableEvent?.extendedProps?.slotType !== 'COVER_UP'
                  && editableEvent?.extendedProps?.slotType !== 'DEMO')
              }
            >
              Delete
            </Button>
          )}
          <div className="w-full flex gap-x-[10px] items-center justify-end">
            {(editableEvent?.extendedProps?.slotType === 'STUDENT_ON_LEAVE'
              || editableEvent?.extendedProps?.slotType === 'TEACHER_ON_LEAVE'
              || editableEvent?.extendedProps?.status === 'STUDENT_NO_SHOW'
              || editableEvent?.extendedProps?.status === 'TEACHER_NO_SHOW')
              && (getMe?.role === 'MAIN_SCHEDULER'
                || getMe?.role === 'ADMIN'
                || getMe?.role === 'AGENT'
                || getMe?.role === 'HR'
                || getMe?.role === 'SCHEDULER') && (
                <Button onClick={openModal} type="primary">
                  Demo/Cover
                </Button>
              )}

            <Button
              type="primary"
              htmlType="submit"
              disabled={
                isLoading
                || getMe?.role === 'STUDENT'
                || getMe?.role === 'TEACHER'
                || (getMe?.role === 'AGENT'
                  && editableEvent?.extendedProps?.slotType !== 'REGULAR'
                  && editableEvent?.extendedProps?.slotType !== 'COVER_UP'
                  && editableEvent?.extendedProps?.slotType !== 'DEMO')
                || (slotTypeValue !== 'MEETING' && getMe?.role === 'LMS_MANAGER')
              }
            >
              {isLoading ? 'Submiting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </div>

      {slotId && (
        <DeleteSlotModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          slotId={slotId}
          slotDate={moment(
            isSummary ? editableEvent?.extendedProps?.slotStartTime : editableEvent?.start,
          )
            .tz(editableEvent?.extendedProps?.timezone?.split('-')[0])
            .startOf('day')
            .utc()
            .format()}
          slotStartTime={moment(
            isSummary ? editableEvent?.extendedProps?.slotStartTime : editableEvent?.start,
          )
            .tz(editableEvent?.extendedProps?.timezone?.split('-')[0])
            .utc()
            .format()}
          slotEndTime={moment(
            isSummary ? editableEvent?.extendedProps?.slotEndTime : editableEvent?.end,
          )
            .tz(editableEvent?.extendedProps?.timezone?.split('-')[0])
            .utc()
            .format()}
          setIsEditModalVisible={setIsEditModalVisible}
          refetch={refetch}
          slotTypeValue={slotTypeValue}
        />
      )}

      {slotId && isSlotHistoryModalOpen && (
        <SlotHistoryModal
          isSlotHistoryModalOpen={isSlotHistoryModalOpen}
          setIsSlotHistoryModalOpen={setIsSlotHistoryModalOpen}
          slotId={slotId}
        />
      )}
      {slotId && isCreateWarningModalOpen && (
        <CreateWarningModal
          isCreateWarningModalOpen={isCreateWarningModalOpen}
          setIsCreateWarningModalOpen={setIsCreateWarningModalOpen}
          editableEvent={editableEvent}
        />
      )}

      {isModalVisible && (
        <CalenderEventModal
          selectedEventDate={selectedEventDate}
          setSelectedEventDate={setSelectedEventDate}
          editableEvent={editableEvent}
          isModalVisible={isModalVisible}
          closeModal={closeModal}
          setSelectedEndDate={setSelectedEndDate}
          selectedEndDate={selectedEndDate}
          setIsModalVisible={setIsModalVisible}
          refetch={refetch}
          calendarRef={calendarRef}
          isSummary={isSummary}
          coverupDemo
        />
      )}
    </Form>
  );
}

EditEventForm.defaultProps = {
  isSummary: false,
  selectedEventDate: null,
  setSelectedEventDate: false,
};

export default EditEventForm;

/* eslint-disable no-console */
import { Modal, Spin, message } from 'antd';
import React, {
  Dispatch,
  MutableRefObject,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useMutation } from 'react-query';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import AddEventForm from '../AddEventForm/AddEventForm';
import { CreateSlotInterface, createSlot } from '../../../services/calender';
import { utcTimeToUtcMinutes } from '../../../utils/timezone.utils';
import { EventType } from '../CalenderEditEventModal/CalenderEditEvent.interface';
import { addDateToUtcPerTz, tzToUtcConvertorForCreateSlot } from '../../../utils/calender.utils';
import { useStore } from '../../../store/store';

function CalenderEventModal({
  isModalVisible,
  closeModal,
  setSelectedEndDate,
  selectedEndDate,
  setIsModalVisible,
  refetch,
  selectedEventDate,
  calendarRef,
  teacherId,
  isSummary,
  editableEvent,
  setSelectedEventDate,
  coverupDemo,
}: {
  isModalVisible: boolean;
  closeModal: () => void;
  setSelectedEndDate: (time: string) => void;
  selectedEndDate: any;
  setIsModalVisible: Dispatch<SetStateAction<boolean>>;
  refetch?: () => void;
  selectedEventDate?: any;
  calendarRef?: MutableRefObject<any>;
  teacherId?: number;
  isSummary?: boolean;
  editableEvent?: EventType | null;
  setSelectedEventDate?: (value: any) => void;
  coverupDemo?: boolean;
}): React.JSX.Element {
  const [formKey, setFormKey] = useState(0);
  const [form, setForm] = useState<any>(null);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setSkipSlotOperation = useStore((state: any) => state.setSkipSlotOperation);
  const rows = useStore((state: any) => state.rows);
  const setRows = useStore((state: any) => state.setRows);
  const setNextSlotsData = useStore((state: any) => state.setNextSlotsData);
  const invalidSlots = useStore((state: any) => state.invalidSlots);

  const submittingRef = useRef(false);

  // const isUserAvailable = useStore((state: any) => state.isUserAvailable);

  const { mutateAsync, isLoading } = useMutation((data: any) => createSlot(data), {
    onSuccess: (res) => {
      message.success({
        content: res?.message,
        style: {
          marginTop: '55px',
        },
      });
      setNextSlotsData(null);
      setIsModalVisible(false);
      setRows([
        {
          time: '',
          date: '',
          users: '',
        },
      ]);
      if (refetch) {
        const skipKey = editableEvent?.extendedProps?.SkipKey;
        const skipValue = skipKey?.split('skip:')[1].split('-')[0];
        if (skipValue !== undefined) {
          setSkipSlotOperation(+skipValue);
        }
        refetch();
      }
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

  useEffect(() => {
    if (isModalVisible) {
      setFormKey((prevKey: any) => prevKey + 1);
    }
  }, [isModalVisible]);

  const safeInvalidSlots = Array.isArray(invalidSlots) ? invalidSlots : [];

  const onFinish = async (value: any) => {
    if (submittingRef.current) return;
    submittingRef.current = true;

    try {
      let hasError = false;

      const hasInvalidRows = rows?.some((row: any) => {
        const key = row?.date?.format?.('YYYY-MM-DD');
        return safeInvalidSlots.includes(key);
      });

      if (
        editableEvent?.extendedProps?.status !== 'TEACHER_NO_SHOW'
        && editableEvent?.extendedProps?.status !== 'STUDENT_NO_SHOW'
        && value?.repeat !== 'Custom'
        && hasInvalidRows
        && !value?.forceCreate
      ) {
        form.setFields([
          {
            name: `users`,
            errors: ['The user is not available in some of the selected slots!'],
          },
        ]);
        submittingRef.current = false;
        return;
      }

      const parentSlots: CreateSlotInterface[] = (
        rows?.map((val: any, rowIndex: number) => {
          const currentDateKey = val?.date
            ? val.date.format('YYYY-MM-DD')
            : moment().format('YYYY-MM-DD');
          const isRowInvalid = safeInvalidSlots.includes(currentDateKey);
          if (value?.repeat === 'Custom' && isRowInvalid && !value?.forceCreate) {
            hasError = true;
            form.setFields([
              {
                name: `users-${rowIndex}`,
                errors: ['The user is not available in this slot!'],
              },
            ]);
            return null;
          }

          // For date custom and single both
          let addDate = null;
          const timezone = value?.timeZone?.split('-')[0];
          let addTimeStart = null;
          let addTimeEnd = null;
          if (isSummary) {
            const date = moment(value?.date && value?.date?.format()).get('date');
            const month = moment(value?.date && value?.date?.format()).get('month');
            const year = moment(value?.date && value?.date?.format()).get('year');
            const time1 = moment(value?.time[0]?.format())
              .set('date', date)
              .set('month', month)
              .set('year', year);

            if (value?.time) {
              addDate = addDateToUtcPerTz({
                date: selectedEventDate?.dateStr,
                timezone,
                selectedTimezone,
                timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
              });
            } else {
              addDate = addDateToUtcPerTz({
                date: time1?.format(),
                timezone,
                selectedTimezone,
              });
            }

            addTimeStart = tzToUtcConvertorForCreateSlot({
              timeStr: value?.time[0]?.format(),
              timezone,
              orgDate: addDate,
            });

            addTimeEnd = tzToUtcConvertorForCreateSlot({
              timeStr: value?.time[1]?.format(),
              timezone,
              orgDate: addDate,
            });

            if (addTimeEnd < addTimeStart) {
              addTimeEnd = moment(addTimeEnd).utc().add(1, 'day').format();
            }
          } else {
            if (value?.time) {
              addDate = addDateToUtcPerTz({
                date: selectedEventDate?.dateStr,
                timezone,
                selectedTimezone,
                timeChange: selectedEventDate?.timeChange ? selectedEventDate?.timeChange : false,
              });
            } else {
              addDate = addDateToUtcPerTz({
                date: val?.time[0]?.format(),
                timezone,
                timeChange: true,
              });
            }

            addTimeStart = tzToUtcConvertorForCreateSlot({
              timeStr: value?.time ? value?.time[0]?.format() : val?.time[0]?.format(),
              timezone,
              orgDate: addDate,
            });

            addTimeEnd = tzToUtcConvertorForCreateSlot({
              timeStr: value?.time ? value?.time[1]?.format() : val?.time[1]?.format(),
              timezone,
              orgDate: addDate,
            });

            if (addTimeEnd < addTimeStart) {
              addTimeEnd = moment(addTimeEnd).utc().add(1, 'day').format();
            }
          }
          const student = typeof value?.student === 'object' ? value?.student?.value : value?.student;

          let userIds = [];

          // For users custom and single both
          if (
            value?.slotType === 'REGULAR'
            || value?.slotType === 'COVER_UP'
            || value?.slotType === 'DEMO'
          ) {
            userIds = value?.users !== undefined ? [value?.users] : [val?.users];
          } else {
            userIds = value?.users !== undefined ? value?.users : val?.users;
          }

          // 🔑 Normalize to IDs (support labelInValue objects)
          const normalizedIds = Array.isArray(userIds)
            ? userIds?.map((u: any) => (typeof u === 'object' ? u?.value : u))
            : [typeof userIds === 'object' ? userIds?.value : userIds];

          let users: any = null;

          if (
            value.slotType === 'LEAVE'
            || value.slotType === 'BREAK'
            || value.slotType === 'RAMADAN_BREAK'
          ) {
            users = normalizedIds?.length ? [{ id: normalizedIds[0] }] : [];
          } else {
            users = normalizedIds?.map((id: number) => ({ id: Number(id) }));
          }

          if (
            value.slotType === 'REGULAR'
            || value.slotType === 'COVER_UP'
            || value.slotType === 'DEMO'
          ) {
            users = [...users, { id: +student }];
          }

          if (addDate !== undefined && addTimeStart !== undefined && addTimeEnd !== undefined) {
            const selectedCourse = typeof value?.course === 'object' ? value?.course?.value : value?.course;

            let courseId = null;
            let demoCourseId = null;
            let mushafId = null;

            if (selectedCourse?.startsWith('course-')) {
              courseId = Number(selectedCourse?.split('-')[1]);
            }

            if (selectedCourse?.startsWith('demoCourse-')) {
              demoCourseId = Number(selectedCourse?.split('-')[1]);
            }

            if (selectedCourse?.startsWith('mushaf-')) {
              mushafId = Number(selectedCourse?.split('-')[1]);
            }

            // eslint-disable-next-line consistent-return
            return {
              forceCreate: value?.forceCreate || false,
              ...(courseId && { courseId }),
              ...(demoCourseId && { demoCourseId }),
              ...(mushafId && { mushafId }),
              addDate,
              addTimeStart,
              addTimeEnd,
              slotTimeStart: utcTimeToUtcMinutes({
                date: addTimeStart,
              }).toString(),
              slotTimeEnd: utcTimeToUtcMinutes({ date: addTimeEnd }).toString(),
              status: value?.status,
              repeat: value?.repeat === 'Custom' ? value?.customRepeat : value?.repeat,
              timezone,
              slotType: value?.slotType,
              users,
              notes: value?.addNote,
              zoomlink: value?.addZoom,
            } as CreateSlotInterface;
          }
          // eslint-disable-next-line consistent-return
          return null;
        }) ?? []
      ).filter((slot: any) => slot !== null) as CreateSlotInterface[];

      // Checking if there is any similarties
      const areTimesEqual = (time1: string, time2: string) => time1 === time2;

      const areSlotsEqual = (
        slot1: CreateSlotInterface,
        slot2: CreateSlotInterface,
        // ) => dayjs(slot1.addDate).isSame(slot2.addDate, 'day')
      ) => dayjs(slot1?.addDate).isSame(slot2?.addDate, 'date')
        && areTimesEqual(slot1?.slotTimeStart, slot2?.slotTimeStart)
        && areTimesEqual(slot1?.slotTimeEnd, slot2?.slotTimeEnd)
        && JSON.stringify(slot1?.users) === JSON.stringify(slot2?.users);

      let hasDuplicate = false;

      for (let i = 0; i < parentSlots.length - 1; i += 1) {
        for (let j = i + 1; j < parentSlots.length; j += 1) {
          if (areSlotsEqual(parentSlots[i], parentSlots[j])) {
            message.error({
              content: 'Some slots have same date and time!',
              style: {
                width: 600,
                margin: 'auto',
                textAlign: 'center',
                marginTop: '55px',
              },
            });
            hasDuplicate = true;
            break;
          }
        }
        if (hasDuplicate) {
          break;
        }
      }

      if (hasError) {
        message.error('Please fix invalid slots before creating event.');
        submittingRef.current = false;
        return;
      }

      if (!hasDuplicate && parentSlots.length > 0 && parentSlots[0] !== undefined) {
        if (hasError) {
          submittingRef.current = false;
          return;
        }

        try {
          await mutateAsync({ parentSlots });
        } finally {
          submittingRef.current = false;
        }

        return;
      }

      submittingRef.current = false;
    } catch (error) {
      submittingRef.current = false;
      throw error;
    }
  };

  return (
    <Spin className="flex justify-center items-center w-full h-full" spinning={isLoading}>
      <Modal
        title={false}
        open={isModalVisible}
        centered
        onCancel={closeModal}
        footer={false}
        closable={false}
        className="EventModal"
      >
        <AddEventForm
          setForm={setForm}
          setSelectedEventDate={setSelectedEventDate}
          key={formKey}
          setSelectedEndDate={setSelectedEndDate}
          onFinish={onFinish}
          selectedEndDate={selectedEndDate}
          isLoadingCreate={isLoading}
          selectedEventDate={selectedEventDate}
          calendarRef={calendarRef}
          teacherId={teacherId}
          isSummary={isSummary}
          closeModal={closeModal}
          editableEvent={editableEvent}
          coverupDemo={coverupDemo}
        />
      </Modal>
    </Spin>
  );
}

CalenderEventModal.defaultProps = {
  teacherId: 0,
  selectedEventDate: '',
  refetch: () => {},
  calendarRef: null,
  isSummary: false,
  editableEvent: null,
  setSelectedEventDate: false,
  coverupDemo: false,
};

export default CalenderEventModal;

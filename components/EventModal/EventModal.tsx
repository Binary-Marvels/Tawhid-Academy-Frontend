/* eslint-disable no-nested-ternary */
import { Modal, Spin, message } from 'antd';
import React, {
 Dispatch, SetStateAction, useEffect, useState,
} from 'react';
import { useMutation } from 'react-query';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import { createSlot, CreateSlotInterface } from '../../services/calender';
import { addDateToUtcPerTz, tzToUtcConvertorForCreateSlot } from '../../utils/calender.utils';
import { utcTimeToUtcMinutes } from '../../utils/timezone.utils';
import EventForm from './EventForm';
import { useStore } from '../../store/store';

function EventModal({
  isModalVisible,
  closeModal,
  setIsModalVisible,
  refetch,
  teacherId,
  isProfile,
}: {
  isModalVisible: boolean;
  closeModal: () => void;
  setIsModalVisible: Dispatch<SetStateAction<boolean>>;
  refetch?: () => void;
  teacherId?: number;
  isProfile?: boolean;
}): React.JSX.Element {
  const [formKey, setFormKey] = useState(0);

  const rows = useStore((state: any) => state.rows);
  const setRows = useStore((state: any) => state.setRows);

  const { mutate, isLoading } = useMutation((data: any) => createSlot(data), {
    onSuccess: (res) => {
      message.success({
        content: res?.message,
        style: {
          marginTop: '55px',
        },
      });
      setIsModalVisible(false);
      setRows([
        {
          time: '',
          date: '',
          users: '',
        },
      ]);
      if (refetch) {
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

  const onFinish = async (value: any) => {
    const parentSlots: CreateSlotInterface[] = (
      rows?.map((val: any) => {
        // For date custom and single both
        const timezone = value?.timeZone?.split('-')[0];

        let addTimeStart = null;
        let addTimeEnd = null;
        let addDate = null;

        if (value?.time) {
          addDate = addDateToUtcPerTz({
            date: value?.date?.format(),
            timezone,
            timeChange: true,
          });
        } else {
          addDate = addDateToUtcPerTz({
            date: val?.date?.format(),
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

        const student = Array.isArray(value?.student)
          ? value?.student?.map((obj: any) => obj?.value)
          : value?.student;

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
        let users: any = null;

        if (value.slotType === 'LEAVE' || value.slotType === 'BREAK') {
          users = userIds && [{ id: userIds }]; // in this case there is only one user
        } else {
          users = Array.isArray(userIds)
            ? userIds.map((id: number) => ({ id: Number(id) }))
            : userIds
            ? [{ id: Number(userIds) }]
            : [];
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
            mushafId = Number(selectedCourse.split('-')[1]);
          }

          return {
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
        return null;
      }) ?? []
    ).filter((slot: any) => slot !== null) as CreateSlotInterface[];

    // Checking if there is any similarties
    const areTimesEqual = (time1: string, time2: string) => time1 === time2;

    const areSlotsEqual = (
      slot1: CreateSlotInterface,
      slot2: CreateSlotInterface,
      // ) => dayjs(slot1.addDate).isSame(slot2.addDate, 'day')
    ) => dayjs(slot1.addDate).isSame(slot2.addDate, 'date')
      && areTimesEqual(slot1?.slotTimeStart, slot2?.slotTimeStart)
      && areTimesEqual(slot1?.slotTimeEnd, slot2?.slotTimeEnd)
      && JSON.stringify(slot1.users) === JSON.stringify(slot2.users);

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
    if (!hasDuplicate) {
      mutate({ parentSlots });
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
        <EventForm
          key={formKey}
          onFinish={onFinish}
          rows={rows}
          isLoadingCreate={isLoading}
          teacherId={teacherId}
          closeModal={closeModal}
          isProfile={isProfile}
        />
      </Modal>
    </Spin>
  );
}

EventModal.defaultProps = {
  teacherId: 0,
  isProfile: false,
  refetch: () => {},
};

export default EventModal;

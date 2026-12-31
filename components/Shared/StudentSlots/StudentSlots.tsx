/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
/* eslint-disable react/jsx-indent */
/* eslint-disable array-callback-return */
/* eslint-disable consistent-return */
import React, { useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import moment from 'moment-timezone';
import {
 Button, Empty, Modal, Spin, Tag, message,
} from 'antd';
import { rrulestr } from 'rrule';
import { getCalenderSlots } from '../../../services/calender';
import { useStore } from '../../../store/store';
import { deleteStudentSlots } from '../../../services/slot.utils';

function StudentSlots({ user, edit, getMe }: { user: any; edit?: boolean; getMe: string }) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const view = ' WEEKLY';
  const startWeekDate = selectedTimezone && moment().tz(selectedTimezone).startOf('week').format('MMM D');
  const endofWeek = selectedTimezone && moment().tz(selectedTimezone).endOf('week').format('MMM D');
  const currentYear = moment().format('YYYY');
  const dataFrom = `${startWeekDate} -  ${endofWeek}, ${currentYear}`;
  const {
    data,
    refetch,
    isLoading: isSlotLoading,
  } = useQuery(
    ['getCalenderSlots', user?.id, view, dataFrom, selectedTimezone],
    () => getCalenderSlots({
        id: Number(user?.id),
        view: 'WEEKLY',
        ...(dataFrom ? { dataFrom } : {}),
        userTimezone: selectedTimezone,
        viewCalAs: view,
      }),
    {
      select: (res) => {
        const filteredSlots = res?.slots
          ?.flatMap((slot: any) => {
            const todayDate = selectedTimezone && moment().startOf('day').tz(selectedTimezone);
            const rRuleEndDate = slot?.rRuleEnd
              ? selectedTimezone && moment(slot?.rRuleEnd).tz(selectedTimezone)
              : null;
            const isAfterRruleEnd = rRuleEndDate
              ? todayDate && rRuleEndDate.isAfter(todayDate)
              : true;

            if (slot.repeat !== 'no-repeat' && isAfterRruleEnd) {
              const rruleString = slot.rrule;
              const rule = rrulestr(rruleString);

              // Get the start and end of the current week
              const startOfWeek = moment().startOf('week').tz(selectedTimezone);
              const endOfWeek = moment().endOf('week').tz(selectedTimezone);

              // Generate occurrences for the current week
              const occurrences = rule.between(startOfWeek.toDate(), endOfWeek.toDate());

              // Map occurrences to slot objects
              const slots = occurrences.map((occurrence) => {
                const occurrenceDate = moment(occurrence).tz(selectedTimezone);
                const occurrenceStartDay = occurrenceDate.format('ddd');
                const occurrenceStartTime = occurrenceDate.format('hh:mm A');
                const occurrenceSlotDateStart = `${occurrenceStartDay} ${occurrenceStartTime}`;
                const occurrenceSlotDateEnd = occurrenceDate
                  .clone()
                  .add(moment.duration(slot.duration))
                  .format('hh:mm A');

                return {
                  id: slot?.id,
                  endDate: slot?.rRuleEnd,
                  timezone: slot?.timezone,
                  slotStart: occurrenceSlotDateStart,
                  slotEnd: occurrenceSlotDateEnd,
                };
              });

              return slots;
            }

            if (slot.parentId == null && isAfterRruleEnd) {
              const startDate = slot?.slotStartTime
                && selectedTimezone
                && moment(slot.slotStartTime).tz(selectedTimezone);
              const startDay = startDate?.format('ddd');
              const startTime = startDate?.format('hh:mm A');
              const slotDateStart = `${startDay} ${startTime}`;
              const slotDateEnd = slot?.slotEndTime
                && moment(slot.slotEndTime).tz(selectedTimezone).format('hh:mm A');

              return [
                {
                  id: slot?.id,
                  endDate: slot?.rRuleEnd,
                  timezone: slot?.timezone,
                  slotStart: slotDateStart,
                  slotEnd: slotDateEnd,
                },
              ];
            }
          })
          .filter((slot: any) => slot !== undefined)
          .flat(); // Flatten and filter to remove undefined values
        return filteredSlots
          ? filteredSlots.sort((a: any, b: any) => {
              const dateA = moment(a.slotStart, 'ddd hh:mm A');
              const dateB = moment(b.slotStart, 'ddd hh:mm A');
              return dateA.valueOf() - dateB.valueOf();
            })
          : [];
      },
      enabled: !!selectedTimezone && !!view,
    },
  );

  const { mutate, isLoading } = useMutation(
    ({ userId, deleteFrom }: { userId: number; deleteFrom: string }) => deleteStudentSlots({
        userId,
        deleteFrom,
        timezone: selectedTimezone,
      }),
    {
      onSuccess: () => {
        message.success({
          content: 'Slot deleted successfully!',
          style: {
            marginTop: '55px',
          },
        });
        refetch();
      },
      onError: (error: any) => {
        message.error({
          content: error?.response?.data?.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );
  const handelClick = () => {
    setIsModalVisible(true);
  };

  const handleConfirmDelete = () => {
    const StudentTimezone = user?.Student?.timezone.split('-')[0];
    const deleteFrom = moment().startOf('day').tz(StudentTimezone).startOf('day')
.utc()
.format();

    // Assuming 'mutate' is your deletion function and needs to be called here
    mutate({ userId: user?.id, deleteFrom });
    setIsModalVisible(false); // Close modal after confirming
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };
  return (
    <div className=" w-full h-full  mt-[40px] ">
      <div className=" flex justify-center items-center w-full text-[18px] font-[500] !text-text_color mb-[15px]">
        <div className="w-full px-[12px] tablet:text-center">Current Week Classes</div>
      </div>
      <Spin className="flex justify-center items-center w-full h-full" spinning={isSlotLoading}>
        <div className="flex flex-wrap justify-start items-center w-full px-[12px]  h-full max-h-[150px] gap-[5px] overflow-scroll mt-[20px]">
          {data && data?.length > 0 ? (
            data?.map((slot: any, index: number) => (
              <div key={`${slot?.id}-${index}`} className="flex justify-center items-center">
                <Tag
                  className="flex justify-center  items-center h-[25px] w-[150px] text-[12px]  font-[500] "
                  color="#F1AB16"
                >
                  {`${slot?.slotStart} - ${slot?.slotEnd}`}
                </Tag>
              </div>
              //   <div
              //     // eslint-disable-next-line react/no-array-index-key
              //     key={`${slot?.id}- ${index}`}
              //     className="flex justify-center items-center max-w-
              // [180px] mt-2 max-h-[90px] font-bold"

              //   >
              //     <div className="rounded-[5px] p-[8px] text-[12px] h-full w-[160px] max-h-[25px] mt-[-2px] flex justify-center items-center cursor-pointer bg-primary_color text-white">{`${slot?.slotStart} - ${slot?.slotEnd}`}</div>
              //   </div>
            ))
          ) : (
            <div className="w-full h-full felx justify-center items-center">
              <Empty description="No Slots Found" />
            </div>
          )}
        </div>
      </Spin>
      {edit
        && data
        && data.length > 0
        && data.some((slot: any) => {
          const currentEndOfDay = slot?.timezone && moment().endOf('day').tz(slot?.timezone).startOf('day');
          const slotEndDate = slot?.endDate ? moment(slot?.endDate).tz(slot?.timezone) : null;
          return slotEndDate === null || slotEndDate.isAfter(currentEndOfDay);
        }) && (
          <div className="w-full h-full mt-[20px] flex justify-end items-end">
            {getMe !== 'AGENT' ? (
              <Button disabled={isLoading} onClick={handelClick} type="primary" danger>
                Delete all
              </Button>
            ) : (
              ''
            )}
            <Modal
              title="Confirm Deletion"
              open={isModalVisible}
              onOk={handleConfirmDelete}
              onCancel={handleCancel}
              okText="Confirm"
              cancelText="Cancel"
            >
              Are you sure you want to delete all classes for this student?
            </Modal>
          </div>
        )}
    </div>
  );
}
StudentSlots.defaultProps = {
  edit: false,
};
export default StudentSlots;

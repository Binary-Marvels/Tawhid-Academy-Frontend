import { Modal } from 'antd';
import React, {
 Dispatch, SetStateAction, useEffect, useState,
} from 'react';
import { useQuery } from 'react-query';
import EditEventForm from '../EditEventForm/EditEventForm';
import { EventType } from './CalenderEditEvent.interface';
import { getSlotCalenderById } from '../../../services/slot.utils';
import { useStore } from '../../../store/store';

function CalenderEditEventModal({
  isEditModalVisible,
  closeEditModal,
  editableEvent,
  setIsEditModalVisible,
  refetch,
  getMe,
  isSummary,
  teacherId,
  selectedEventDate,
  setSelectedEventDate,
  setIsModalVisible,
}: {
  isEditModalVisible: boolean;
  closeEditModal: () => void;
  editableEvent: EventType;
  setIsEditModalVisible: Dispatch<SetStateAction<boolean>>;
  setIsModalVisible?: Dispatch<SetStateAction<boolean>>;
  refetch: () => void;
  getMe: any;
  isSummary?: boolean;
  teacherId?: number;
  selectedEventDate?: any;
  setSelectedEventDate?: (value: any) => void;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [clickedSlotStartDate, setClickedSlotStartDate] = useState<string | any>();
  const [clickedSlotEndDate, setClickedSlotEndDate] = useState<string | any>();
  const [clickedSlotId, setClickedSlotId] = useState<number | any>();
  const [formKey, setFormKey] = useState(0);
  useEffect(() => {
    if (isEditModalVisible) {
      setFormKey((prevKey: any) => prevKey + 1);
    }
  }, [isEditModalVisible]);

  const { data: SlotData, isLoading: slotIsLoading } = useQuery(
    ['getSlotCalenderById', clickedSlotId],
    () => getSlotCalenderById({
        userId: Number(teacherId) || Number(getMe?.id),
        slotId: clickedSlotId,
        userTimezone: selectedTimezone,
        endDate: clickedSlotEndDate,
        startDate: clickedSlotStartDate,
      }),
    {
      refetchOnWindowFocus: false,
      enabled:
        !!getMe?.id
        && !!clickedSlotId
        && !!clickedSlotEndDate
        && !!clickedSlotStartDate
        && (!!teacherId || !!getMe?.id)
        && !!selectedTimezone,
    },
  );
  // console.log({ SlotData });

  useEffect(() => {
    // console.log({ start: editableEvent?.extendedProps?.slotStartTime });
    setClickedSlotId(
      editableEvent?.extendedProps?.id
        ? editableEvent?.extendedProps?.id
        : editableEvent?.extendedProps?.parentSlotId,
    );
    setClickedSlotStartDate(editableEvent?.extendedProps?.slotStartTime);
    setClickedSlotEndDate(editableEvent?.extendedProps?.slotEndTime);
  }, [setClickedSlotId, setClickedSlotEndDate, setClickedSlotStartDate, editableEvent]);
  // check update the agent

  return (
    <div className="flex justify-center items-center w-full h-full">
      <Modal
        title={false}
        open={isEditModalVisible}
        loading={slotIsLoading}
        centered
        onCancel={closeEditModal}
        footer={false}
        closable={false}
        className="EventModal relative"
      >
        <EditEventForm
          SlotData={SlotData}
          setSelectedEventDate={setSelectedEventDate}
          key={formKey}
          editableEvent={editableEvent}
          setIsEditModalVisible={setIsEditModalVisible}
          refetch={refetch}
          getMe={getMe}
          isSummary={isSummary}
          selectedEventDate={selectedEventDate}
          setIsEventModalVisible={setIsModalVisible}
        />
      </Modal>
    </div>
  );
}

CalenderEditEventModal.defaultProps = {
  isSummary: false,
  teacherId: null,
  selectedEventDate: '',
  setSelectedEventDate: false,
  setIsModalVisible: false,
};

export default CalenderEditEventModal;

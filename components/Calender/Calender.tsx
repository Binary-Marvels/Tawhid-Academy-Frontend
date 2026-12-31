import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from 'react-query';
import FullCalendar from '@fullcalendar/react';
import { Modal, Spin } from 'antd';
import moment from 'moment-timezone';
import CalenderHeader from './CalenderHeader/CalenderHeader';
import CalenderMain from './CalenderMain/CalenderMain';
import CalenderEditEventModal from './CalenderEditEventModal/CalenderEditEventModal';
import { getCalenderSlots } from '../../services/calender';
import { getUserMe } from '../../services/viewProfile';
import { useStore } from '../../store/store';
import CalenderEventModal from './CalenderEventModal/CalenderEventModal';

function Calender() {
  const urlParams = new URLSearchParams(window.location.search);
  const currentView = urlParams.get('currentView');
  const initialDate = urlParams.get('initialDate');
  const calendarRef = useRef<FullCalendar | any>(null);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [editableEvent, setEditableEvent] = useState<any>('');
  const [selectedEventDate, setSelectedEventDate] = useState<any>('');
  const [viewCalAs, setViewCalAs] = useState<string | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<string | null>(null);

  // const [teacherId, setTeacherId] = useState<number | any>(1);
  const [teacherId, setTeacherId] = useState<number | any>();

  const [view, setView] = useState<string>('');
  const [dataFrom, setDataFrom] = useState<string | null>(null);
  const [fetchSlots, setFetchSlots] = useState<boolean>(false);
  const [isPastDate, setIsPastDate] = useState<boolean>();

  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setTimezone = useStore((state: any) => state.setTimezone);
  const setRows = useStore((state: any) => state.setRows);
  const setNextSlotsData = useStore((state: any) => state.setNextSlotsData);

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  useEffect(() => {
    if (calendarRef.current) {
      setViewCalAs(currentView);
      setDataFrom(calendarRef.current.calendar.currentDataManager.data.viewTitle);
      if (currentView === 'dayGridMonth') {
        setView('MONTHLY');
      } else if (currentView === 'timeGridWeek') {
        setView('WEEKLY');
      } else if (currentView === 'timeGridDay') {
        setView('DAILY');
      }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    fetchSlots,
    currentView,
    calendarRef?.current?.calendar?.currentData?.viewTitle,
    selectedTimezone,
  ]);

  const { data, refetch, isLoading } = useQuery(
    ['getCalenderSlots', teacherId, dataFrom, selectedTimezone],
    () => getCalenderSlots({
        id: Number(teacherId) || Number(getMe?.id),
        view,
        ...(dataFrom ? { dataFrom } : {}),
        userTimezone: selectedTimezone,
        viewCalAs,
      }),
    {
      refetchOnWindowFocus: false,
      enabled: !!getMe?.id && !!dataFrom && !!selectedTimezone && !!viewCalAs,
    },
  );

  // check update the agent
  const openModal = () => {
    if (
      getMe?.role === 'MAIN_SCHEDULER'
      || getMe?.role === 'ADMIN'
      || getMe?.role === 'LMS_MANAGER'
      || (getMe?.role === 'AGENT' && teacherId !== undefined && teacherId !== getMe?.id)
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
        setNextSlotsData(null);
        setRows([
          {
            time: '',
            date: '',
            users: '',
          },
        ]);
      },
      onCancel: () => {},

      okButtonProps: {
        type: 'primary',
        style: {
          backgroundColor: '#F1AB16',
          color: '#FFFFFF',
        },
      },

      cancelButtonProps: {
        type: 'default',
        style: {
          borderColor: '#F1AB16',
          color: '#F1AB16',
        },
      },
    });
  };

  const closeEditModal = () => {
    setIsEditModalVisible(false);
  };

  const handleEditEventClick = (event: any) => {
    setEditableEvent(event);
    if (
      getMe?.role === 'MAIN_SCHEDULER'
      || getMe?.role === 'ADMIN'
      || getMe?.role === 'SCHEDULER'
      || getMe?.role === 'HR'
      || getMe?.role === 'AGENT'
      || getMe?.role === 'STUDENT'
      || getMe?.role === 'TEACHER'
      || getMe?.role === 'LMS_MANAGER'
    ) {
      setIsEditModalVisible(true);
    } else {
      setIsEditModalVisible(false);
    }
  };

  useEffect(() => {
    if (selectedEventDate.dateStr) {
      const yesterday = moment().tz(selectedTimezone).subtract(1, 'day').endOf('day')
.format();

      const eventDate = moment(selectedEventDate.date).tz(selectedTimezone).startOf('day').format();
      const beforeDate = moment(eventDate).isBefore(yesterday);
      if (getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER') {
        setIsPastDate(false);
      } else {
        setIsPastDate(beforeDate);
      }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventDate.dateStr]);

  return (
    <div className="w-full pl-[10px]">
      {currentView ? (
        <div className="w-full z-50 bg-[white] rounded-[20px] h-[calc(100vh-135px)] overflow-y-hidden">
          <div className="flex justify-center items-center w-full p-4">
            <CalenderHeader
              userRole={getMe?.role}
              setTeacherId={setTeacherId}
              teacherId={teacherId}
              calendarRef={calendarRef}
              setFetchSlots={setFetchSlots}
              fetchSlots={fetchSlots}
              calendarLoading={isLoading}
            />
          </div>
          <div className="calendar_Spinner">
            <Spin spinning={isLoading} style={{ width: '100%', height: '100%' }}>
              <div className="w-full p-4 h-[100vh] overflow-auto">
                <div className="w-full">
                  <CalenderMain
                    timezone={selectedTimezone}
                    data={data}
                    viewCalAs={viewCalAs}
                    calendarRef={calendarRef}
                    setSelectedEventDate={setSelectedEventDate}
                    initialView={currentView}
                    openModal={openModal}
                    handleEditEventClick={handleEditEventClick}
                    teacherId={teacherId}
                    myId={Number(getMe?.id)}
                    view={view}
                    firstDateShow={initialDate}
                  />
                </div>
                <br />
              </div>
            </Spin>
          </div>
          {isModalVisible && !isPastDate && (
            <CalenderEventModal
              selectedEventDate={selectedEventDate}
              setSelectedEventDate={setSelectedEventDate}
              isModalVisible={isModalVisible}
              closeModal={closeModal}
              setSelectedEndDate={setSelectedEndDate}
              selectedEndDate={selectedEndDate}
              setIsModalVisible={setIsModalVisible}
              refetch={refetch}
              calendarRef={calendarRef}
              teacherId={teacherId}
            />
          )}

          {isEditModalVisible && editableEvent && (
            <CalenderEditEventModal
              isEditModalVisible={isEditModalVisible}
              setSelectedEventDate={setSelectedEventDate}
              closeEditModal={closeEditModal}
              editableEvent={editableEvent}
              teacherId={teacherId}
              setIsEditModalVisible={setIsEditModalVisible}
              refetch={refetch}
              getMe={getMe}
              selectedEventDate={selectedEventDate}
              setIsModalVisible={setIsModalVisible}
            />
          )}
        </div>
      ) : (
        <Spin className="flex justify-center items-center h-[80vh]  w-full" />
      )}
    </div>
  );
}

export default Calender;

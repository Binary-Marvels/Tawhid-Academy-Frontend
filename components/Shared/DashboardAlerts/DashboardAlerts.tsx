/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable max-len */
/* eslint-disable react/no-unescaped-entities */
import {
 Button, Image, message, Modal,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import moment from 'moment-timezone';
import {
  MakeViewUnpaidslot,
  MarkWarningAsViewed,
  UnviewedUnpaidSlots,
} from '../../../services/dashboard';
import { getUserMe } from '../../../services/viewProfile';
import { useStore } from '../../../store/store';

function DashboardAlerts() {
  const { data: getMe, isSuccess: isGetMeSuccess } = useQuery(['getMe'], () => getUserMe());
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(true);

  const {
 data, refetch, isLoading, isRefetching,
} = useQuery(['alerts'], UnviewedUnpaidSlots, {
    onSuccess: () => {
      // Automatically open the modal if there's a warning and it's not refetching
      if (data?.slotWarning) {
        setIsModalVisible(true);
      }
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
    enabled: isGetMeSuccess && getMe?.role === 'TEACHER',
    refetchOnWindowFocus: false, // or false to disable globally
  });

  const { mutate, isLoading: isLoadingMutation } = useMutation(
    ['MakeViewUnpaidslot'],
    MakeViewUnpaidslot,
    {
      onSuccess: (res) => {
        message.success(res?.message);
        setIsModalVisible(false);

        refetch();
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );
  const { mutate: mutateWarning, isLoading: isLoadingWarningMutation } = useMutation(
    ['MarkWarningAsViewed'],
    MarkWarningAsViewed,
    {
      onSuccess: (res) => {
        message.success(res?.message);
        setIsModalVisible(false);

        refetch();
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );
  useEffect(() => {
    if (data?.slotWarning && !(isLoading || isRefetching)) {
      setIsModalVisible(true); // Reopen the modal if there's still unpaid slot data
    }
  }, [data, isLoading, isRefetching]);

  return (
    <>
      {' '}
      {data?.slotWarning && !(isLoading || isRefetching) && isModalVisible && (
        <Modal
          title={false}
          open={isModalVisible}
          centered
          maskClosable={false}
          footer={null}
          closable={false}
          className={`EventModal ${
            data?.slotWarning?.warning && data?.slotWarning?.final
              ? 'warning'
              : data?.slotWarning?.warning
                ? 'no_warning'
                : 'warning'
          }`}
          maskStyle={{
            backgroundColor:
              data?.slotWarning?.warning && data?.slotWarning?.final
                ? 'rgba(230, 46, 46, 0.5)'
                : data?.slotWarning?.warning
                  ? 'rgb(255, 203, 51, 0.4)'
                  : 'rgba(230, 46, 46, 0.5)',
          }}
        >
          <div
            className={`w-full h-full text-center px-3 py-6 ${
              data?.slotWarning?.warning && !data?.slotWarning?.final
                ? '!text-text_color'
                : '!text-white'
            }`}
          >
            <div className="w-full text-start px-5">
              <h2 className="text-[24px]">
                {data?.slotWarning?.warning ? 'Warning!' : 'Slot Unpaid'}
              </h2>
            </div>
            <div className="w-full p-4 pt-0 flex flex-col items-center space-y-6">
              <div className="w-full flex justify-center flex-col items-center p-4 pb-0">
                <div
                  className={`w-[65px] h-[65px] flex justify-center items-center rounded-full ${
                    data?.slotWarning?.warning && !data?.slotWarning?.final
                      ? 'bg-black'
                      : 'bg-white'
                  }`}
                >
                  <Image
                    src={
                      data?.slotWarning?.warning && data?.slotWarning?.final
                        ? '/assets/icons/warning_last.svg'
                        : data?.slotWarning?.warning
                          ? '/assets/icons/warning.svg'
                          : '/assets/icons/sloat_unavailable.svg'
                    }
                    alt="warning"
                    width={40}
                    height={40}
                    preview={false}
                  />
                </div>
              </div>
              <div className="w-full flex justify-center text-[24px] font-bold my-2">
                <span>{data?.slotWarning?.reason}</span>
              </div>
              {data?.slotWarning?.remarks && (
                <div className="w-full py-4 text-[18px] font-[400]">
                  <p>{data?.slotWarning?.remarks}</p>
                </div>
              )}
              <div className="flex justify-center items-center flex-row w-full">
                <div
                  className="py-4 px-7 w-full text-[14px] font-[700] flex flex-row justify-start items-center gap-x-2"
                  style={{
                    borderStyle: 'solid',
                    borderWidth: '0px',
                    borderBottomWidth: '3px',
                    borderRightWidth: '3px',
                    borderColor: 'white',
                  }}
                >
                  <div className="flex justify-center items-center">
                    <Image
                      src={
                        data?.slotWarning?.warning && !data?.slotWarning?.final
                          ? '/assets/icons/calendar_black.svg'
                          : '/assets/icons/calendar.svg'
                      }
                      alt="warning"
                      width={28}
                      height={25}
                      preview={false}
                    />
                  </div>
                  <div className="flex justify-center items-center">
                    {moment(data?.slotWarning?.Slot?.addTimeEnd)
                      .tz(selectedTimezone)
                      ?.format('MMMM D, YYYY')}
                  </div>
                </div>
                <div
                  className="py-4 px-7 w-full text-[14px] font-[700] flex flex-row justify-start items-center gap-x-2"
                  style={{
                    borderStyle: 'solid',
                    borderWidth: '0px',
                    borderBottomWidth: '3px',
                    borderColor: 'white',
                  }}
                >
                  <div className="flex justify-center items-center">
                    <Image
                      src={
                        data?.slotWarning?.warning && !data?.slotWarning?.final
                          ? '/assets/icons/clock_black.svg'
                          : '/assets/icons/clock.svg'
                      }
                      alt="warning"
                      width={25}
                      height={25}
                      preview={false}
                    />
                  </div>
                  <div className="flex justify-center items-center">
                    {moment(data?.slotWarning?.Slot?.addTimeStart)
                      .tz(selectedTimezone)
                      ?.format('hh:mm A')}
                    {' '}
                    -
                    {' '}
                    {moment(data?.slotWarning?.Slot?.addTimeEnd)
                      .tz(selectedTimezone)
                      ?.format('hh:mm A')}
                  </div>
                </div>
              </div>
              <div className="flex justify-center items-center flex-row w-full">
                <div
                  className="py-4 px-7 w-full text-[14px] font-[700] flex flex-row justify-start items-center gap-x-2"
                  style={{
                    borderStyle: 'solid',
                    borderWidth: '0px',
                    borderBottomWidth: '3px',
                    borderRightWidth: '3px',
                    borderColor: 'white',
                  }}
                >
                  <div className="flex justify-center items-center">
                    <Image
                      src={
                        data?.slotWarning?.warning && !data?.slotWarning?.final
                          ? '/assets/icons/usersWarning_black.svg'
                          : '/assets/icons/usersWarning.svg'
                      }
                      alt="warning"
                      width={25}
                      height={25}
                      preview={false}
                    />
                  </div>
                  <div className="flex justify-center items-center">
                    {data?.slotWarning?.Student?.firstName}
                    {' '}
                    {data?.slotWarning?.Student?.lastName}
                  </div>
                </div>
                <div
                  className="py-4 px-7 w-full text-[14px] font-[700] flex flex-row justify-start items-center gap-x-2"
                  style={{
                    borderStyle: 'solid',
                    borderWidth: '0px',
                    borderBottomWidth: '3px',
                    borderColor: 'white',
                  }}
                >
                  <div className="flex justify-center items-center">
                    <Image
                      src={
                        data?.slotWarning?.warning && !data?.slotWarning?.final
                          ? '/assets/icons/paid_black.svg'
                          : '/assets/icons/paid.svg'
                      }
                      alt="warning"
                      width={25}
                      height={25}
                      preview={false}
                    />
                  </div>
                  <div className="flex justify-center items-center">
                    {data?.slotWarning?.warning && data?.slotWarning?.Slot?.status === 'COMPLETE'
                      ? 'PAID'
                      : 'UNPAID'}
                  </div>
                </div>
              </div>
              <div className="flex justify-center items-center w-full h-full">
                <Button
                  className={`rounded-[30px] h-[50px] px-6 text-text_color text-[14px] font-black ${
                    data?.slotWarning?.warning && !data?.slotWarning?.final
                      ? 'bg-black !text-white'
                      : 'bg-white'
                  }`}
                  htmlType="submit"
                  loading={
                    data?.slotWarning?.warning ? isLoadingWarningMutation : isLoadingMutation
                  }
                  onClick={() => {
                    data?.slotWarning?.warning
                      ? mutateWarning(data?.slotWarning?.id)
                      : mutate(data?.slotWarning?.id);
                  }}
                >
                  Acknowledge
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default DashboardAlerts;

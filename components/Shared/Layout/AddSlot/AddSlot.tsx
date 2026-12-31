/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Image, Modal } from 'antd';
import React, { useState } from 'react';
import EventModal from '../../../EventModal/EventModal';
import { useStore } from '../../../../store/store';

function AddSlot({
  loggedInUserRole,
  isMobile = true,
}: {
  loggedInUserRole: string;
  isMobile: boolean;
}) {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const setRows = useStore((state: any) => state.setRows);
  const setTimezone = useStore((state: any) => state.setTimezone);

  const openModal = () => {
    if (
      loggedInUserRole === 'MAIN_SCHEDULER'
      || loggedInUserRole === 'ADMIN'
      || loggedInUserRole === 'AGENT'
      || loggedInUserRole === 'HR'
      || loggedInUserRole === 'SCHEDULER'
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
        setIsModalVisible(false);
        setTimezone('');
        setRows([
          {
            time: '',
            date: '',
            users: '',
          },
        ]);
      },
      onCancel: () => {
        // User canceled, do nothing
      },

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

  return (
    <div>
      {isMobile ? (
        <div className="w-full">
          {loggedInUserRole !== 'STUDENT' && loggedInUserRole !== 'TEACHER' && (
            <div
              className="w-full rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn !h-[50px]"
              onClick={() => openModal()}
            >
              <div className="flex justify-center w-full h-full items-center ">
                <Image
                  src="/assets/icons/add_slot.svg"
                  alt="timezone"
                  preview={false}
                  height={30}
                  width={30}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="px-4">
          {loggedInUserRole !== 'STUDENT' && loggedInUserRole !== 'TEACHER' && (
            <div
              className="w-full h-[50px] px-3 flex items-center !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn"
              onClick={() => openModal()}
            >
              <div className="w-full flex justify-between items-center">
                <div className="flex justify-start items-center gap-x-3">
                  <div>
                    <Image
                      src="/assets/icons/add_slot_white.svg"
                      alt="add slot"
                      preview={false}
                      height={30}
                      width={30}
                    />
                  </div>
                  <span className="w-full h-full text-[14px] font-medium text-[#5C5E64] leading-5">
                    Add Slots
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {isModalVisible && (
        <EventModal
          isModalVisible={isModalVisible}
          closeModal={closeModal}
          setIsModalVisible={setIsModalVisible}
        />
      )}
    </div>
  );
}

export default AddSlot;

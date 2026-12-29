/* eslint-disable max-len */
import React, { useState } from 'react';
import { Button, Image, Modal } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { getUserMe } from '../../../services/viewProfile';
import { useStore } from '../../../store/store';
import EventModal from '../../EventModal/EventModal';
import useBackWithDynamicReload from '../../../utils/dynamicReport';

function ProfileTopbar({
  username,
  userFirstName,
  data,
}: {
  username: any;
  userFirstName: string;
  data: any;
}) {
  const router = useRouter();
  const { userId, userRole }: { userId?: number; userRole?: string } = router.query;
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState(false);
  const setTimezone = useStore((state: any) => state.setTimezone);
  const setRows = useStore((state: any) => state.setRows);
  const handleBack = useBackWithDynamicReload();

  const setselectedStudentProfile = useStore(
    (state: any) => state.setselectedStudentProfile,
  );

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const openModal = () => {
    if (
      getMe?.role === 'MAIN_SCHEDULER'
      || getMe?.role === 'ADMIN'
      || getMe?.role === 'AGENT'
      || getMe?.role === 'HR'
      || getMe?.role === 'SCHEDULER'
    ) {
      setIsModalVisible(true);
      if (data?.role === 'STUDENT') {
        setselectedStudentProfile({
          studentName: `${data?.Student?.firstName}  ${data?.Student?.lastName} (${data?.username})`,
          id: data?.id,
        });
      }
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
    <div
      style={{
        borderBottom: '2px solid #C3CAD9',
        borderTopRightRadius: '21px',
        borderTopLeftRadius: '21px',
      }}
      className="flex justify-between item-center w-full  py-[10px] px-[10px] bg-[white] mobilelg:flex-col gap-y-[20px]"
    >
      <div className="flex justify-between items-center w-full min-w-full  ">
        <div className="flex justify-start items-center gap-x-[20px] ">
          <Button
            onClick={handleBack}
            className="flex justify-center items-center w-[20px]  border-2 border-solid  border-primary_color hover:!border-primary_color cursor-pointer  text-primary_color  hover:!bg-primary_color hover:!text-white rounded-[5px]"
          >
            <ArrowLeftOutlined className="font-[700] text-[15px]" />
          </Button>
          <div className="flex justify-center items-center text-[16px] !text-text_color font-[700] leading-[30px] ">
            {userFirstName}
          </div>
        </div>

        <div className="flex justify-center gap-x-[10px] mobile:flex-col items-end">
          {(getMe?.role === 'MAIN_SCHEDULER'
            || getMe?.role === 'SCHEDULER'
            || getMe?.role === 'ADMIN'
            || getMe?.role === 'AGENT'
            || getMe?.role === 'HR')
            && userRole === 'STUDENT' && (
              <div className="flex justify-end mobilelg:justify-center items-center w-full  mobile:py-[5px]">
                {/* <Tooltip title="This is under development"> */}
                <Button
                  className="flex justify-center items-center text-[18px] font-[500] !text-white  gap-x-[10px] hover:!text-white  bg-primary_color py-[20px] rounded-[21px] px-[20px] mobile:text-[15px] mobile:px-[12px] mobile:gap-x-[5px] mobile:py-[18px]  hover:bg-primary_color  border-2 border-solid  border-primary_color  "
                  onClick={() => openModal()}
                >
                  <PlusOutlined className="font-[700]" />
                  <div>Create Class</div>
                </Button>
                {/* </Tooltip> */}
              </div>
            )}
          {(getMe?.role === 'ADMIN'
            || (getMe?.role === 'MAIN_SCHEDULER' && getMe?.role !== userRole)
            || (getMe?.role === 'HR' && userRole !== 'STUDENT')
            || (getMe?.role === 'AGENT' && userRole === 'STUDENT')) && (
            <div
              className="flex justify-end gap-x-[100px] mobilelg:justify-center
                              items-center w-full max-w-[150px] mobile:py-[5px] ml-1"
            >
              <Button
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className="flex justify-center items-center text-[18px] font-[500] !text-primary_color gap-x-[10px] hover:!text-white hover:!bg-primary_color  border-2 border-solid border-primary_color hover:!border-primary_color py-[20px] rounded-[21px] px-[20px] mobile:text-[15px] mobile:px-[12px] mobile:gap-x-[5px] mobile:py-[18px]"
                onClick={() => router.push(
                    `/edit-profile?userId=${userId}&userRole=${userRole}&userName=${username}`,
                  )}
              >
                <Image
                  alt=""
                  src={
                    isHovered
                      ? '/assets/icons/pencil.svg'
                      : '/assets/icons/pencilA.svg'
                  }
                  className="font-[700]"
                  preview={false}
                />
                <div>Edit User</div>
              </Button>
            </div>
          )}
        </div>
      </div>
      {isModalVisible && (
        <EventModal
          isModalVisible={isModalVisible}
          closeModal={closeModal}
          isProfile
          setIsModalVisible={setIsModalVisible}
        />
      )}
    </div>
  );
}

export default ProfileTopbar;

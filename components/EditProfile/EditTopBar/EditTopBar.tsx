/* eslint-disable max-len */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { Button, Image } from 'antd';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { ArrowLeftOutlined } from '@ant-design/icons';
import TransferClassesModal from '../../Shared/TransferClassesModal/TransferClassesModal';
import { getUserMe } from '../../../services/viewProfile';
import useBackWithDynamicReload from '../../../utils/dynamicReport';
import BulkUpdate from '../../Shared/BulkUpdate/BulkUpdate';
import { EditUserInterface } from '../EditProfile.interface';

function EditTopBar({
  userFirstName,
  user,
}: {
  userFirstName: string;
  user?: EditUserInterface;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();
  const handleBack = useBackWithDynamicReload();

  const { userRole }: { userRole?: string } = router.query;
  const showModal = () => {
    setIsModalOpen(true);
  };

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  useEffect(() => {
    if (
      (getMe?.role === 'HR'
        || getMe?.role === 'MAIN_SCHEDULER'
        || getMe?.role === 'SCHEDULER')
      && userRole === 'ADMIN'
    ) {
      router.push('/users?tab=ALL');
    }
    return () => {};
  }, []);

  return (
    <div
      style={{
        borderBottom: '2px solid #C3CAD9',
        borderTopRightRadius: '21px',
        borderTopLeftRadius: '21px',
      }}
      className="flex justify-between item-center w-full py-[10px] px-[10px] bg-[white] mobilelg:flex-col gap-y-[20px]"
    >
      <div className="flex justify-between items-center w-full ">
        <div className="flex justify-between items-center w-full">
          <div className="w-fit flex items-center gap-x-[20px]">
            <Button
              onClick={handleBack}
              className="flex justify-center items-center w-[20px]  border-2 border-solid  border-primary_color hover:!border-primary_color   cursor-pointer  text-primary_color  hover:!bg-primary_color hover:!text-white rounded-[5px]"
            >
              <ArrowLeftOutlined className="font-[700] text-[15px] " />
            </Button>
            <div className="flex justify-center items-center text-[16px] !text-text_color font-[700] leading-[30px] ">
              {userFirstName}
              {' '}
            </div>
          </div>
          {getMe?.role !== 'STUDENT'
            && getMe?.role !== 'TEACHER'
            && user?.role === 'STUDENT' && (
              <div className="">
                <BulkUpdate user={user} />
              </div>
            )}
        </div>
        <div className="flex justify-end items-end gap-x-[20px] mobile:flex-col gap-y-[10px]   ">
          {userRole === 'TEACHER'
            && (getMe?.role === 'ADMIN'
              || getMe?.role === 'MAIN_SCHEDULER'
              || getMe?.role === 'SCHEDULER') && (
              <Button
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={showModal}
                className="flex justify-center items-center  text-[18px] font-[500] !text-primary_color   gap-x-[10px] hover:!text-white  hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] mobile:px-[12px] mobile:gap-x-[2px]  mobile:text-[16px] mobile:py-[18px]  border-2 border-solid  border-primary_color hover:!border-primary_color  "
              >
                <Image
                  src={
                    isHovered
                      ? '/assets/icons/transfer.svg'
                      : '/assets/icons/transferA.svg'
                  }
                  width={40}
                  height={40}
                  alt="img"
                  preview={false}
                />
                <div>Transfer Classes</div>
              </Button>
            )}
        </div>
      </div>
      {userRole === 'TEACHER'
        && (getMe?.role === 'ADMIN'
          || getMe?.role === 'MAIN_SCHEDULER'
          || getMe?.role === 'SCHEDULER') && (
          <TransferClassesModal
            isModalOpen={isModalOpen}
            setIsModalOpen={setIsModalOpen}
          />
        )}
    </div>
  );
}

export default EditTopBar;

EditTopBar.defaultProps = {
  user: null,
};

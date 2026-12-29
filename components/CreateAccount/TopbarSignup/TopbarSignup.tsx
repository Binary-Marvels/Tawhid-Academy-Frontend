import { PlusCircleFilled } from '@ant-design/icons';
import { Button, Image } from 'antd';
import React, { MutableRefObject } from 'react';
import { useStore } from '../../../store/store';

function TopbarSignup({ formRef }: { formRef: MutableRefObject<any> }) {
  const isFormComplete = useStore((state: any) => state.isFormComplete);

  const handleSubmit = () => {
    formRef.current.submit();
  };

  return (
    <div
      style={{ borderBottom: "2px solid #C3CAD9", borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
      className="flex justify-between item-center w-full py-[10px] px-[10px] bg-[white] mobilelg:flex-col gap-y-[20px]  "
    >
      <div className="flex justify-between items-center w-full">
        <div className="flex justify-start items-center gap-x-[10px]">
          <div className="flex justify-center items-center">
            <Image
              src="/assets/icons/table_users.svg"
              alt="img"
              width={50}
              height={50}
              preview={false}
            />
          </div>
          <div className="flex justify-center items-center text-[16px] !text-text_color font-[700] leading-[30px] ">
            User
          </div>
        </div>
        <div className="flex justify-end items-center ">
          <Button
            disabled={!isFormComplete}
            onClick={handleSubmit}
            className={
              !isFormComplete
                ? 'flex justify-center items-center  text-[18px] font-[500] !text-white border-hidden gap-x-[10px] hover:!text-white  !bg-[#85848647] py-[20px] rounded-[21px] px-[20px] hover:!bg-[#85848647]'
                : 'flex justify-center items-center  text-[18px] font-[500] !text-white border-hidden gap-x-[10px] hover:!text-white  !bg-primary_color py-[20px] rounded-[21px] px-[20px] hover:!bg-primary_color'
            }
          >
            <PlusCircleFilled className="font-[700] text-[20px] !text-white" />
            <div>Create User</div>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default TopbarSignup;

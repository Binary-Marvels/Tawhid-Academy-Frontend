import {
 Button, Image, Modal,
} from 'antd';
import React, { useState } from 'react';
import BulkUpdateForm from './BulkUpdateForm';

function BulkUpdate({ user }:any) {
const [isModalVisible, setIsModalVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    setIsModalVisible(false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };
  return (
    <div>
      <div className="flex justify-center items-center w-full">
        <Button
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="flex justify-center items-center text-[18px] font-[500] !text-primary_color  gap-x-[10px] hover:!text-white  hover:!bg-primary_color  border-2 border-solid  border-primary_color hover:!border-primary_color py-[20px] rounded-[21px] px-[20px] mobile:text-[15px] mobile:px-[12px] mobile:gap-x-[5px] mobile:py-[18px]"
          onClick={showModal}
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
            width={23}
            height={23}
          />
          <div>Bulk Update</div>
        </Button>
      </div>
      {isModalVisible && (
        <Modal
          title={false}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={handleCancel}
          centered
          footer={false}
          closable={false}
          className="EventModal relative"
        >
          <BulkUpdateForm
            handleCancel={handleCancel}
            user={user}
            setIsModalVisible={setIsModalVisible}
          />
        </Modal>
      )}
    </div>
  );
}

export default BulkUpdate;

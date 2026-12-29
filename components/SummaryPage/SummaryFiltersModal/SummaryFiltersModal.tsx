/* eslint-disable @typescript-eslint/no-unused-vars */
import { Modal } from 'antd';
import React from 'react';
import SummaryFil from './SummaryFil/SummaryFil';

function SummaryFiltersModal({
  isModalOpenFilter, handleCancel, selectedTeachers,
  setSelectedTeachers,
}:
  {
    isModalOpenFilter: boolean, handleCancel: any,
    selectedTeachers: any, setSelectedTeachers: any
  }) {
  return (
    <Modal width={800} closable={false} title="" footer={false} open={isModalOpenFilter} onCancel={handleCancel}>
      <SummaryFil
        selectedTeachers={selectedTeachers}
        setSelectedTeachers={setSelectedTeachers}
        handleCancel={handleCancel}
      />
    </Modal>
  );
}

export default SummaryFiltersModal;

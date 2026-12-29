import { Empty, Modal, Table } from 'antd';
import React, { Dispatch, SetStateAction, useState } from 'react';
import { useInfiniteQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import { getSlotHistory } from '../../../../services/calender';

function SlotHistoryModal({
  isSlotHistoryModalOpen,
  setIsSlotHistoryModalOpen,
  slotId,
}: {
  isSlotHistoryModalOpen: boolean;
  setIsSlotHistoryModalOpen: Dispatch<SetStateAction<boolean>>;
  slotId: number;
}) {
  const [take, setTake] = useState(10);
  const [skip, setSkip] = useState(0);
  const queryClient = useQueryClient();

  const handleCancel = () => {
    setIsSlotHistoryModalOpen(false);
  };

  const columns = [
    {
      title: 'Date/Time',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Username',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      // Hovering shows the details written with the entry, if any.
      render: (action: string, record: any) => (
        <span title={record?.description || undefined}>{action}</span>
      ),
    },
  ];

  const handlePagenation = (page: number, pagesize: number) => {
    setSkip(take * (page - 1));
    setTake(pagesize || 10);
  };

  // Construct the query key
  const queryKey = ['getSlotHistoryById', slotId, skip];

  // Check if the data is cached
  const isCached = queryClient.getQueryData(queryKey);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () => getSlotHistory({
        id: Number(slotId),
        skip,
        take,
      }),
    {
      enabled: !isCached && !!slotId,
    },
  );

  const flattedData = data?.pages?.map((val) => val?.history)?.flat();
  return (
    <Modal
      title="Slot History"
      open={isSlotHistoryModalOpen}
      onCancel={handleCancel}
      centered
      width={600}
      footer={false}
    >
      <div className="flex justify-center flex-col items-center w-full mt-[10px] rounded-[21px] ">
        <div className="flex justify-center items-center w-full  ">
          <Table
            dataSource={flattedData?.map((item: any) => {
              let role: string | null = null;

              if (item?.User?.role === 'STUDENT') {
                role = 'Student';
              } else if (item?.User?.role === 'AGENT') {
                role = 'Agent';
              } else if (item?.User?.role === 'TEACHER') {
                role = 'Teacher';
              } else if (item?.User?.role === 'HR') {
                role = 'Hr';
              } else if (item?.User?.role === 'SCHEDULER') {
                role = 'Scheduler';
              } else if (item?.User?.role === 'MAIN_SCHEDULER') {
                role = 'MainScheduler';
              } else if (item?.User?.role === 'ADMIN') {
                role = 'Admin';
              } else {
                role = item?.User?.role;
              }

              const userData = role ? item?.User?.[role] : undefined;

              // Modify The action into First letter capital
              const action: any = item?.action
                ?.replaceAll('_', ' ')
                ?.toLowerCase();

              const words = action ? action.split(' ') : [];
              const capitalizedActionName = words
                .map(
                  (word: any) => word.charAt(0).toUpperCase() + word.slice(1),
                )
                .join(' ');

              // Modify role to make it capitalized
              const userRole: any = item?.User?.role
                ?.replaceAll('_', ' ')
                ?.toLowerCase();

              const capitalizedRole = userRole
                ? userRole.charAt(0).toUpperCase() + userRole.slice(1)
                : '';

              // Slots created automatically (the next course starting when one
              // ends) carry the teacher whose lesson triggered it, but the
              // teacher did not create the slot.
              const isAutomatic = item?.isAutomatic === true;

              return {
                key: item?.id,
                date: dayjs(item?.createdAt)?.format('DD-MMM-YYYY h:mm A'),
                username: isAutomatic
                  ? 'System (automatic)'
                  : `${userData?.firstName} ${userData?.lastName} (${item?.User?.username})`,
                role: isAutomatic ? 'System' : capitalizedRole,
                action: capitalizedActionName,
                description: item?.description,
              };
            })}
            className="table_row"
            columns={columns}
            pagination={{
              pageSize: 10,
              total: data?.pages[0]?.count,
              ...(skip === 0 ? { current: 1 } : {}),
              showTitle: true,
              onChange: handlePagenation,
            }}
            style={{ width: '100%' }}
            loading={isLoading || isRefetching}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No Slot History Found!"
                />
              ),
            }}
          />
        </div>
      </div>
    </Modal>
  );
}

export default SlotHistoryModal;

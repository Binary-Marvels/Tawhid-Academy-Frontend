import { Empty, message, Pagination } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { UserAllData } from '../UserTable.interface';
import MobileCard from '../../Shared/MobileCard/MobileCard';
import { deleteUserById } from '../../../services/viewProfile';

type UsersMobileProps = {
  flattedData: any[] | undefined;
  handlePagenation: (page: number, pagesize: number) => void;
  data: any | undefined;
  userRole: string
  pageSize: number;
  refetch: any;
};

const UsersMobile = React.memo(
  ({
    flattedData,
    pageSize,
    handlePagenation,
    data,
    userRole,
    refetch,
  }: UsersMobileProps) => {
    const { mutate: deleteUser } = useMutation(
      (userId: number) => deleteUserById({ userId }),
      {
        onSuccess: ({ message: responseMessage }: { message: string }) => {
          refetch();
          message.success({
            content: responseMessage,
            style: {
              marginTop: '55px',
            },
          });
        },
        onError: (err: { response: { data: { message: string } } }) => {
          const errorMessage = err?.response?.data?.message || 'An error occurred';
          message.error({
            content: errorMessage,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        },
      },
    );

    const userDelete = (userId: number) => {
      deleteUser(userId);
    };

    return (
      <div className="w-full ">
        <div className="h-[calc(100vh-310px)] overflow-auto w-full">
          {flattedData?.length !== 0 ? (
            <div className="flex justify-center items-center bg-white flex-col gap-y-[10px] w-full">
              {flattedData?.map((item: UserAllData) => (
                <div
                  key={item?.id}
                  className={
                    item?.archived
                      ? 'flex justify-center items-center mb-[20px] bg-[#f5f5f5]  p-[20px] w-full'
                      : 'flex justify-center items-center mb-[20px]  p-[20px] w-full'
                  }
                  style={{ borderBottom: '2px solid  #F5F6F7' }}
                >
                  <MobileCard
                    item={item}
                    userDelete={userDelete}
                    userRole={userRole}
                    refetch={refetch}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-center items-center w-full  bg-white">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          )}
          <div className="flex justify-end items-center mb-[10px] py-[10px] w-full bg-white ">
            <Pagination
              pageSize={pageSize}
              total={data?.pages[0]?.count}
              showTitle
              showSizeChanger
              onChange={(page: number, pagesize: number) => {
                handlePagenation(page, pagesize);
              }}
            />
          </div>
        </div>
      </div>
    );
  },
);

export default UsersMobile;

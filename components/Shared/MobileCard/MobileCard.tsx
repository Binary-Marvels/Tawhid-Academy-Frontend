/* eslint-disable max-len */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-shadow */
import {
 Button, Image as AntImage, Popover, Empty, message, Popconfirm,
} from 'antd';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useMutation, useQuery } from 'react-query';
import { UserAllData } from '../../Users/UserTable.interface';
import { archiveUser, getUserMe } from '../../../services/viewProfile';
import { timeZoneOptionModel } from '../../../utils/calenderDropdownOptions.utils';

function MobileCard({
  item,
  userDelete,
  userRole,
  refetch,
}: {
  item: UserAllData;
  userDelete: (value: number) => void;
  userRole: string;
  refetch: any;
}) {
  const router = useRouter();
  const [isHoveredArchive, setIsHoveredArchive] = useState<number | null>();
  const [isHoveredUnArchive, setIsHoveredUnArchive] = useState<number | null>();
  const { data } = useQuery(['getMe'], () => getUserMe());
  let role: string | null = null;

  if (item?.role === 'STUDENT') {
    role = 'Student';
  } else if (item?.role === 'AGENT') {
    role = 'Agent';
  } else if (item?.role === 'TEACHER') {
    role = 'Teacher';
  } else if (item?.role === 'HR') {
    role = 'Hr';
  } else if (item?.role === 'SCHEDULER') {
    role = 'Scheduler';
  } else if (item?.role === 'MAIN_SCHEDULER') {
    role = 'MainScheduler';
  } else if (item?.role === 'ADMIN') {
    role = 'Admin';
  }

  const userData = role && item?.role ? (item as any)[role] : undefined;

  let initial;

  if (userData?.firstName) {
    initial = userData?.firstName?.slice(0, 1).toUpperCase();
  } else {
    initial = item?.username?.slice(0, 1).toUpperCase();
  }
  // FOR EDIT BUTTONS
  const { mutate } = useMutation(
    (archivedData: any) => archiveUser({
        userId: Number(archivedData?.id),
        data: { archived: archivedData?.archivedUser },
      }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        refetch();
        message.success({
          content: responseMessage,
        });
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        const formattedErrorMessage = errorMessage.replace(/<br>/g, '\n');
        message.error({
          content: formattedErrorMessage,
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
  const handleArchivedUser = ({ id, archive }: { id: number; archive: boolean }) => {
    mutate({ id, archivedUser: archive.toString() });
  };
  const confirmArchive = (user: any) => () => {
    handleArchivedUser({
      archive: !user?.archived,
      id: user?.id,
    });
  };
  const confirmDelete = (user: any) => () => {
    userDelete(user?.id);
  };

  const content = (
    <div className="flex justify-start items-start w-full flex-col">
      {data?.role !== 'HR' || item?.role !== 'STUDENT' ? (
        <Button
          type="link"
          onClick={() => router.push(
              `/edit-profile?userId=${item?.id}&&userName=${item?.username}?userRole=${
                item?.role
              }&&userTable=${true}`,
            )}
          className="flex justify-start items-center w-full cursor-pointer border-hidden"
        >
          <div className="flex justify-start items-center w-full">
            <AntImage
              src="/assets/icons/edit.svg"
              alt="img"
              width={20}
              height={20}
              preview={false}
              className="object-cover mb-[10px]"
            />
          </div>
          <div className="flex justify-start items-center w-full text-start text-[12px] !text-text_color font-[600]">
            Edit
          </div>
        </Button>
      ) : (
        ''
      )}
      {item?.role !== 'ADMIN' ? (
        <Popconfirm
          title={!item?.archived ? 'Archive User' : 'Unarchive User'}
          description={`Are you sure you want to ${
            !item?.archived ? 'Archive' : 'Unarchive'
          } this User?`}
          onConfirm={confirmArchive(item)}
          okText="Yes"
          cancelText="No"
        >
          <Button
            type="link"
            className="flex justify-start items-center w-full cursor-pointer border-hidden"
            onMouseEnter={() => (!item?.archived ? setIsHoveredArchive(item?.key) : setIsHoveredUnArchive(item?.key))}
            onMouseLeave={() => (!item?.archived ? setIsHoveredArchive(null) : setIsHoveredUnArchive(null))}
          >
            <div className="flex justify-start items-center w-full">
              {!item?.archived ? (
                <AntImage
                  src={
                    isHoveredArchive === item?.key
                      ? '/assets/icons/archiveA.svg'
                      : '/assets/icons/archive.svg'
                  }
                  alt="img"
                  preview={false}
                  width={20}
                  height={20}
                  className="object-cover mb-[10px]"
                />
              ) : (
                <AntImage
                  src={
                    isHoveredUnArchive === item?.key
                      ? '/assets/icons/unarchiveA.svg'
                      : '/assets/icons/unarchive.svg'
                  }
                  alt="img"
                  preview={false}
                  width={20}
                  height={20}
                  className="object-cover mb-[10px]"
                />
              )}
            </div>
            <div className="flex justify-start items-center w-full text-[12px] !text-text_color font-[600]">
              {!item?.archived ? 'Archive' : 'Unarchive'}
            </div>
          </Button>
        </Popconfirm>
      ) : (
        ''
      )}
      {data?.role !== 'HR' || item?.role !== 'STUDENT' ? (
        <Popconfirm
          title="Delete User"
          description="Are you sure you want to Delete this User?"
          onConfirm={confirmDelete(item)}
          okText="Yes"
          cancelText="No"
        >
          <Button
            type="link"
            className="flex justify-start items-center w-full cursor-pointer border-hidden"
          >
            <div className="flex justify-start items-center w-full">
              <AntImage
                src="/assets/icons/delete.svg"
                alt="img"
                width={20}
                height={20}
                preview={false}
                className="object-cover mb-[10px]"
              />
            </div>
            <div className="flex justify-start items-center w-full text-[12px] !text-text_color font-[600]">
              Delete
            </div>
          </Button>
        </Popconfirm>
      ) : (
        ''
      )}
    </div>
  );
  // FOR STUDENT WITH TEACHER ASIGNED
  const teachersName = (
    <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
      {item?.Student?.Teacher
        && item?.Student?.Teacher?.map((item: any) => (
          <div key={item?.id}>
            <ul className="list-disc ml-5">
              <li>{`${item?.firstName} ${item?.lastName}`}</li>
            </ul>
          </div>
        ))}
    </div>
  );
  // FOR TEACHER WITH STUDENT TIME-ZONE
  const normalizeValue = (value: string) => value.split('-')[0];
  const getCountryByTimeZone = (timeZone: string, options: any) => {
    for (const option of options) {
      if (option.children && option.children.length > 0) {
        const country: string = getCountryByTimeZone(timeZone, option.children);
        if (country) {
          return country;
        }
      } else if (normalizeValue(option.value) === timeZone) {
        const match = option.title.match(/\(.*\) - \(([^)]+)\)/);
        if (match && match[1]) {
          return match[1];
        }
      }
    }
    return null;
  };
  const studentTimezone = (
    <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
      {item?.Teacher?.Student
        && item?.Teacher?.Student?.map((item: any) => {
          const country = getCountryByTimeZone(item?.timezone?.split('-')[0], timeZoneOptionModel);
          return (
            <div key={item.id}>
              <ul className="list-disc ml-5">
                <li>
                  {`${item.firstName} ${item.lastName}  (${
                    item?.timezone?.split('-')[0]
                  } - ${country})`}
                </li>
              </ul>
            </div>
          );
        })}
    </div>
  );
  // FOR MAIN-SCHEDULAR AND SCHEDULAR WITH USERS ASIGNED
  const usersAsigned = (
    <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
      {item?.role === 'SCHEDULER' ? (
        <div>
          {item?.Scheduler?.Teacher?.length > 0 ? (
            <div>
              {item?.Scheduler?.Teacher?.map((item: any) => (
                <div key={item.firstName}>
                  <ul className="list-disc ml-5">
                    <li>{`${item.firstName} ${item.lastName}`}</li>
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </div>
      ) : (
        <div>
          {item?.MainScheduler?.Scheduler.length > 0 ? (
            <div>
              {item?.MainScheduler?.Scheduler?.map((item: any) => (
                <div key={item.id}>
                  <ul className="list-disc ml-5">
                    <li>{`${item.firstName} ${item.lastName}`}</li>
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <Empty />
          )}
        </div>
      )}
    </div>
  );
  return (
    <div className="flex justify-center items-center flex-col gap-y-[20px] w-full">
      <div className="flex justify-between items-center w-full">
        <div className="flex justify-start items-center w-full gap-x-[10px]">
          {item?.File ? (
            <Link href={`/view-profile?userId=${item?.id}&&userRole=${item?.role}`}>
              <div className="flex justify-center items-center cursor-pointer relative w-[50px] h-[50px] rounded-[5px] overflow-hidden">
                <AntImage
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item?.File?.url}`}
                  alt="img"
                  preview={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '10px',
                  }}
                />
              </div>
            </Link>
          ) : (
            <Link href={`/view-profile?userId=${item?.id}&&userRole=${item?.role}`}>
              <div className="flex justify-center items-center object-cover rounded-[5px]">
                <div className="bg-primary_color !text-white rounded-[5px] h-[50px] w-[50px] text-[24px] font-semibold flex justify-center items-center cursor-pointer">
                  {initial}
                </div>
              </div>
            </Link>
          )}

          <Link href={`/view-profile?userId=${item?.id}&&userRole=${item?.role}`}>
            <div className="flex justify-start items-center flex-col">
              <div className="flex justify-start items-center cursor-pointer text-[16px] font-[700] leading-[20px] !text-text_color w-full">
                {userData?.firstName ? `${userData?.firstName}-${userData?.lastName}` : 'N/A'}
              </div>
              <div className="flex justify-start items-center cursor-pointer text-[16px] font-[700] leading-[20px] !text-text_color w-full">
                {item?.username}
              </div>
            </div>
          </Link>
        </div>
        {(data?.role === 'ADMIN' || data?.role === 'HR') && (
          <Popover content={content}>
            <div className="flex justify-end items-center  ">
              <AntImage
                src="/assets/icons/otherSvg.png"
                alt="img"
                width={30}
                height={30}
                preview={false}
                className="object-cover rotate-90"
              />
            </div>
          </Popover>
        )}
      </div>
      {data?.role !== 'HR' || item?.role !== 'STUDENT' ? (
        <div className="flex justify-center items-center w-full gap-x-[10px] ">
          <div className="text-[16px]  !text-text_color font-[700] leading-[20px] ">Email</div>
          <div className="flex justify-center items-center w-full border-2    border-solid border-[#F5F6F7] rounded-full ">
            {' '}
          </div>
          <div className="  text-[16px]  !text-text_color font-[700] leading-[20px] ">
            {item?.email ? item?.email : 'N/A'}
          </div>
        </div>
      ) : (
        ''
      )}
      <div className="flex justify-center items-center w-full gap-x-[10px] ">
        <div className="text-[16px]  !text-text_color font-[700] leading-[20px]">Role</div>
        <div className="flex justify-center items-center w-full border-2    border-solid border-[#F5F6F7] rounded-full ">
          {' '}
        </div>
        <div className="  text-[16px]  !text-text_color font-[700] leading-[20px] ">
          {item?.role?.replaceAll('_', ' ')}
        </div>
      </div>
      {userRole === 'STUDENT' && (
        <div className="flex justify-center items-center w-full gap-x-[10px] ">
          <div className="text-[16px]  !text-text_color font-[700] leading-[20px]">Teacher</div>
          <div className="flex justify-center items-center w-full border-2    border-solid border-[#F5F6F7] rounded-full ">
            {' '}
          </div>
          <Popover content={teachersName} title="Teachers">
            <div className="rounded-full cursor-pointer p-4 bg-[#d2d2d2] w-[20px] h-[20px] text-center flex justify-center items-center">
              {item?.Student?.Teacher?.length}
            </div>
          </Popover>
        </div>
      )}
      {userRole === 'TEACHER' && (
        <div className="flex justify-center items-center w-full gap-x-[10px] ">
          <div className="text-[16px]  !text-text_color font-[700] leading-[20px]">
            Student Timezone
          </div>
          <div className="flex justify-center items-center w-full border-2    border-solid border-[#F5F6F7] rounded-full ">
            {' '}
          </div>
          <Popover content={studentTimezone} title="Students">
            <div className="rounded-full cursor-pointer p-4 bg-[#d2d2d2] w-[20px] h-[20px] text-center flex justify-center items-center">
              {item?.Teacher?.Student?.length}
            </div>
          </Popover>
        </div>
      )}
      {userRole === 'SCHEDULER' && (
        <div className="flex justify-center items-center w-full gap-x-[10px] ">
          <div className="text-[16px]  !text-text_color font-[700] leading-[20px]">
            Assigned Users
          </div>
          <div className="flex justify-center items-center w-full border-2 border-solid border-[#F5F6F7] rounded-full ">
            {' '}
          </div>
          <Popover content={usersAsigned} title={item?.Scheduler ? 'Teachers' : 'Schedulers'}>
            <div className="rounded-full cursor-pointer p-4 bg-[#d2d2d2] w-[20px] h-[20px] text-center flex justify-center items-center">
              {item?.Scheduler
                ? item?.Scheduler?.Teacher?.length
                : item?.MainScheduler
                  ? item?.MainScheduler?.Scheduler?.length
                  : ''}
            </div>
          </Popover>
        </div>
      )}
      <div />
    </div>
  );
}

export default MobileCard;

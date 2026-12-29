/* eslint-disable no-restricted-syntax */
/* eslint-disable no-nested-ternary */
import {
 Image as AntImage, Empty, Popconfirm, message, Popover, Table, Tag,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { ColumnsType } from 'antd/es/table';
import Link from 'next/link';
import { useMutation, useQuery } from 'react-query';
import { ColumnType } from 'antd/lib/table';
import moment from 'moment-timezone';
import dayjs from 'dayjs';
import { FileInterface, UserAllData } from '../UserTable.interface';
import { archiveUser, deleteUserById, getUserMe } from '../../../services/viewProfile';
import { timeZoneOptionModel } from '../../../utils/calenderDropdownOptions.utils';
import { useStore } from '../../../store/store';
import ActiveDeActiveModal from '../../EditProfile/ChangePasswordForm/ActiveDeActiveModal';

function UserTable({
  flattedData,
  data,
  handlePagenation,
  isLoading,
  userRole,
  pageSize,
  refetch,
  isRefetching,
  currentPage,
  calheight,
}: {
  handlePagenation: (page: number, pagesize: number) => void;
  refetch: any;
  isRefetching: any;
  isLoading: boolean;
  flattedData: any[] | undefined;
  data: any | undefined;
  userRole: any;
  pageSize: number;
  currentPage: number;
  calheight: any;
}) {
  const [isHovered, setIsHovered] = useState<number | null>();
  const [isHoveredArchive, setIsHoveredArchive] = useState<number | null>();
  const [isHoveredUnArchive, setIsHoveredUnArchive] = useState<number | null>();
  const [isHoveredDelete, setIsHoveredDelete] = useState<number | null>();
  const [shouldDeleteUser, setShouldDeleteUser] = useState(false);
  const [shouldArchiveUser, setShouldArchiveUser] = useState(false);
  const { data: getMeData } = useQuery(['getMe'], () => getUserMe());

  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const [getUserByIdData, setGetUserByIdData] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDeactiveErrorMessage, setActiveDeactiveErrorMessage] = useState(null);

  const { mutate, isLoading: archivedLoading } = useMutation(
    (archivedData: any) => archiveUser({
        userId: Number(archivedData?.id),
        data: { archived: archivedData?.archivedUser, selectedTimezone },
      }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        refetch();
        message.success({
          content: responseMessage,
        });
      },
      onError: (err: any) => {
        if (
          err?.response?.data?.openModal
          && getUserByIdData
          && (getUserByIdData?.role === 'TEACHER' || getUserByIdData?.role === 'STUDENT')
        ) {
          setActiveDeactiveErrorMessage(err?.response?.data?.message);
          setIsModalOpen(true);
        } else {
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
        }
      },
    },
  );

  const { mutate: deleteUser, isLoading: deleteUserLoading } = useMutation(
    (userId: number) => deleteUserById({ userId, timezone: selectedTimezone }),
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
      onError: (err: any) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        const formattedErrorMessage = errorMessage.replace(/<br>/g, '\n');

        if (
          err?.response?.data?.openModal
          && getUserByIdData
          && (getUserByIdData.role === 'TEACHER' || getUserByIdData.role === 'STUDENT')
        ) {
          setActiveDeactiveErrorMessage(err?.response?.data?.message);
          setIsModalOpen(true);
        } else {
          message.error({
            content: formattedErrorMessage,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        }
      },
    },
  );

  //   const userDelete = (user: any) => {
  //     setGetUserByIdData(user);
  //     deleteUser(user?.id);
  // console.log("getUserByIdData", getUserByIdData);
  // console.log("userrrrrrrr", user);
  //   };
  const userDelete = (user: any) => {
    setGetUserByIdData(user);
    setShouldDeleteUser(true);
  };

  useEffect(() => {
    if (shouldDeleteUser && getUserByIdData) {
      deleteUser(getUserByIdData?.id);
      setShouldDeleteUser(false); // Reset the flag
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldDeleteUser, getUserByIdData]);
  const handleArchivedUser = ({ id, archive }: { id: number; archive: boolean }) => {
    mutate({ id, archivedUser: archive.toString() });
  };

  // const confirmArchive = (user: any) => () => {
  //   setGetUserByIdData(user);
  //   handleArchivedUser({
  //     archive: !user?.archived,
  //     id: user?.id,
  //   });
  // };
  const confirmArchive = (user: any) => () => {
    setGetUserByIdData(user);
    setShouldArchiveUser(true);
  };
  useEffect(() => {
    if (shouldArchiveUser && getUserByIdData) {
      handleArchivedUser({
        archive: !getUserByIdData?.archived,
        id: getUserByIdData?.id,
      });
      setShouldArchiveUser(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldArchiveUser, getUserByIdData]);
  const confirmDelete = (user: any) => () => {
    userDelete(user);
  };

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

  const columns: ColumnsType<any> = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      key: 'Avatar',
      width: 60,
      render: (src: FileInterface, record: UserAllData) => {
        const canViewProfile = getMeData?.role !== 'TEACHER'
          && (getMeData?.role === 'ADMIN'
            || getMeData?.role === 'MAIN_SCHEDULER'
            || getMeData?.role === 'HR'
            || getMeData?.role === 'SCHEDULER'
            || getMeData?.role === 'AGENT'
            || getMeData?.role === 'STUDENT'
            || getMeData?.role === 'LMS_MANAGER'
            || record?.role === 'STUDENT');

        const profileUrl = `/view-profile${
          record?.role === 'TEACHER' ? '/teacher-profile' : ''
        }?userId=${record?.id}&userRole=${record?.role}`;

        const avatar = src?.url ? (
          <div
            className={`fixed-column flex justify-center items-center w-full h-full rounded-[5px] overflow-hidden ${
              canViewProfile ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            <AntImage
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${src?.url}`}
              alt="img"
              width={30}
              height={30}
              preview={false}
              style={{
                objectFit: 'cover',
                borderRadius: '5px',
              }}
            />
          </div>
        ) : (
          <div className="fixed-column flex justify-center items-center w-full rounded-[5px]">
            <div
              className={`bg-primary_color !text-white rounded-[5px] h-[30px] w-[30px] text-[18px] font-semibold flex justify-center items-center ${
                canViewProfile ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {record?.name?.slice(0, 1).toUpperCase()}
            </div>
          </div>
        );

        return (
          <div className="flex justify-center items-center w-full h-full">
            {canViewProfile ? <Link href={profileUrl}>{avatar}</Link> : avatar}
          </div>
        );
      },
      // fixed: 'left',
      align: 'center',
    },
    {
      title: 'User Name',
      dataIndex: 'nameUser',
      key: 'nameUser',
      align: 'center',
      sorter: (a: any, b: any) => a.nameUser.localeCompare(b.nameUser),
      width: 100,
      render: (nameUser: string, record: UserAllData) => {
        const canViewProfile = getMeData?.role !== 'TEACHER'
          && (getMeData?.role === 'ADMIN'
            || getMeData?.role === 'MAIN_SCHEDULER'
            || getMeData?.role === 'HR'
            || getMeData?.role === 'SCHEDULER'
            || getMeData?.role === 'AGENT'
            || getMeData?.role === 'STUDENT'
            || getMeData?.role === 'LMS_MANAGER'
            || record?.role === 'STUDENT');

        const profileUrl = `/view-profile${
          record?.role === 'TEACHER' ? '/teacher-profile' : ''
        }?userId=${record?.id}&userRole=${record?.role}`;

        return canViewProfile ? (
          <Link href={profileUrl}>
            <span className="cursor-pointer">{nameUser}</span>
          </Link>
        ) : (
          <span className="cursor-default">{nameUser}</span>
        );
      },
    },
    ...(getMeData?.role !== 'STUDENT' && getMeData?.role !== 'TEACHER'
      ? [
          {
            title: 'Username',
            dataIndex: 'username',
            key: 'Username',
            align: 'center',
            sorter: (a: any, b: any) => a.username.localeCompare(b.username),
            width: 100,
            render: (username: string, record: UserAllData) => (getMeData?.role === 'ADMIN'
              || getMeData?.role === 'MAIN_SCHEDULER'
              || getMeData?.role === 'HR'
              || getMeData?.role === 'SCHEDULER' ? (
                <Link
                  href={`/view-profile${record?.role === 'TEACHER' ? '/teacher-profile' : ''}?userId=${record?.id}&&userRole=${record?.role}`}
                >
                  <span className="cursor-pointer">{username}</span>
                </Link>
              ) : (
                <span className="cursor-pointer">{username}</span>
              )),
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role !== 'TEACHER'
    && getMeData?.role !== 'AGENT'
    && getMeData?.role !== 'SCHEDULER'
    && getMeData?.role !== 'STUDENT'
      ? [
          {
            title: 'Email',
            dataIndex: 'email',
            key: 'Email',
            sorter: (a: any, b: any) => a.email.localeCompare(b.email),
            align: 'center',
            width: 100,
            className: 'truncate',
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role !== 'TEACHER'
      ? [
          {
            title: 'Role',
            dataIndex: 'role',
            key: 'Role',
            align: 'center',
            sorter: (a: any, b: any) => a.role.localeCompare(b.role),
            width: 90,
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'TEACHER'
      ? [
          {
            title: 'Timezone',
            dataIndex: 'timezone',
            key: 'timezone',
            align: 'center',
            sorter: (a: any, b: any) => a.timezone.localeCompare(b.timezone),
            width: 90,
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'TEACHER'
      ? [
          {
            title: 'Age',
            dataIndex: 'age',
            key: 'age',
            align: 'center',
            sorter: (a: any, b: any) => a.age.localeCompare(b.age),
            width: 90,
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'TEACHER'
      ? [
          {
            title: 'Enrollment Date',
            dataIndex: 'enrollement',
            key: 'enrollement',
            align: 'center',
            sorter: (a: any, b: any) => a.enrollement.localeCompare(b.enrollement),
            width: 90,
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role !== 'STUDENT'
      ? [
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'Status',
            align: 'center',
            width: 80,
            render: (_, record: UserAllData) => {
              if (record.archived) {
                return <Tag color="red">in-Active</Tag>;
              }
              return <Tag color="green">Active</Tag>;
            },
          } as ColumnType<any>,
        ]
      : []),
    ...(userRole === 'TEACHER'
      ? [
          ...(getMeData?.role !== 'STUDENT'
            ? [
                {
                  title: 'No of Students',
                  dataIndex: 'student',
                  key: 'student',
                  align: 'center',
                  width: 100,
                  render: (student: any[]) => {
                    const content = (
                      <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
                        {student?.length > 0 ? (
                          <div>
                            {student
                              && student.map((item: any) => {
                                const country = getCountryByTimeZone(
                                  item?.Student?.timezone?.split('-')[0],
                                  timeZoneOptionModel,
                                );
                                return (
                                  <div key={item.id}>
                                    <ul className="list-disc ml-5">
                                      <li>
                                        {`${item?.Student?.firstName} ${item?.Student?.lastName}  (${
                                          item?.Student?.timezone?.split('-')[0]
                                        } - ${country})`}
                                      </li>
                                    </ul>
                                  </div>
                                );
                              })}
                          </div>
                        ) : (
                          <Empty description="No Students" />
                        )}
                      </div>
                    );
                    return (
                      <div className="flex justify-center items-center w-full ">
                        <Popover content={content} title="Students">
                          <div className="rounded-full cursor-pointer p-4 bg-[#d2d2d2] w-[20px] h-[20px] text-center flex justify-center items-center">
                            {student?.length}
                          </div>
                        </Popover>
                      </div>
                    );
                  },
                } as ColumnType<any>,
              ]
            : []),
          {
            title: 'Available time',
            dataIndex: 'student',
            key: 'student',
            align: 'center',
            width: 150,
            render: (_: any, record: any) => (
              <div className="flex justify-center items-center w-full ">
                {record?.startTime
                  && moment
                    ?.utc(record?.startTime, 'HHmm')
                    ?.tz(selectedTimezone)
                    ?.format('hh:mm A')}
                {' '}
                -
                {' '}
                {record?.endTime
                  && moment?.utc(record?.endTime, 'HHmm')?.tz(selectedTimezone)?.format('hh:mm A')}
              </div>
            ),
          } as ColumnType<any>,
        ]
      : []),
    ...(userRole === 'MAIN_SCHEDULER' || userRole === 'SCHEDULER'
      ? [
          {
            title: 'Assigned Users',
            dataIndex: 'assigned',
            key: 'assigned',
            align: 'center',
            width: 100,
            render: (_: any, text: any) => {
              const content = (
                <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
                  {text?.role === 'SCHEDULER' ? (
                    <div>
                      {text?.sch?.length > 0 ? (
                        <div>
                          {text?.sch?.map((item: any) => (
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
                      {text?.main_sch?.length > 0 ? (
                        <div>
                          {text?.main_sch?.map((item: any) => (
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
                <div className="flex justify-center items-center w-full ">
                  <Popover
                    content={content}
                    title={text?.role === 'SCHEDULER' ? 'Teachers' : 'Schedulers'}
                  >
                    <div className="rounded-full cursor-pointer p-4 bg-[#d2d2d2] w-[20px] h-[20px] text-center flex justify-center items-center">
                      {text?.role === 'SCHEDULER' ? text?.sch?.length : text?.main_sch?.length}
                    </div>
                  </Popover>
                </div>
              );
            },
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'ADMIN'
    || getMeData?.role === 'MAIN_SCHEDULER'
    || getMeData?.role === 'SCHEDULER'
      ? [
          {
            title: `${getMeData?.role === 'SCHEDULER' ? 'Archive' : 'Edit'}`,
            dataIndex: 'edit',
            key: 'Edit',
            align: 'center',
            fixed: 'right',
            width: 90,
            render: (urls: FileInterface, record: UserAllData) => (
              <div className="flex justify-center items-center  w-full fixed-column gap-x-[4px] h-full">
                <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                  <Link
                    href={`/edit-profile?userId=${record?.id}&&userName=${
                      record?.username
                    }&&userRole=${record?.role}&&userTable=${true}`}
                  >
                    <a
                      href={`/edit-profile?userId=${record?.id}&&userName=${
                        record?.username
                      }&&userRole=${record?.role}&&userTable=${true}`}
                    >
                      <AntImage
                        src={
                          isHovered === record?.key
                            ? '/assets/icons/editA.svg'
                            : '/assets/icons/edit.svg'
                        }
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                        onMouseEnter={() => setIsHovered(record?.key)}
                        onMouseLeave={() => setIsHovered(null)}
                      />
                    </a>
                  </Link>
                </div>
                {userRole !== 'ADMIN'
                  && (getMeData?.role === 'ADMIN' ? (
                    <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                      {record?.role !== 'ADMIN'
                        && (record?.archived === false ? (
                          <Popconfirm
                            title="Archive User"
                            description="Are you sure you want to Archive this User?"
                            onConfirm={confirmArchive(record)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <AntImage
                              src={
                                isHoveredArchive === record?.key
                                  ? '/assets/icons/archiveA.svg'
                                  : '/assets/icons/archive.svg'
                              }
                              alt="img"
                              preview={false}
                              width="100%"
                              height="100%"
                              onMouseEnter={() => setIsHoveredArchive(record?.key)}
                              onMouseLeave={() => setIsHoveredArchive(null)}
                            />
                          </Popconfirm>
                        ) : (
                          <Popconfirm
                            title="Unarchive User"
                            description="Are you sure you want to Unarchive this User?"
                            onConfirm={confirmArchive(record)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <AntImage
                              src={
                                isHoveredUnArchive === record?.key
                                  ? '/assets/icons/unarchiveA.svg'
                                  : '/assets/icons/unarchive.svg'
                              }
                              alt="img"
                              preview={false}
                              width="100%"
                              height="100%"
                              onMouseEnter={() => setIsHoveredUnArchive(record?.key)}
                              onMouseLeave={() => setIsHoveredUnArchive(null)}
                            />
                          </Popconfirm>
                        ))}
                    </div>
                  ) : record?.archived ? (
                    <div className="flex justify-center items-center  w-[30px] h-[30px]">
                      <AntImage
                        src="/assets/icons/unarchive.svg"
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                      />
                    </div>
                  ) : (
                    <div className="flex justify-center items-center  w-[30px] h-[30px]">
                      <AntImage
                        src="/assets/icons/archive.svg"
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                      />
                    </div>
                  ))}
                {getMeData?.role !== 'SCHEDULER' ? (
                  <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                    <Popconfirm
                      title="Delete User"
                      description="Are you sure you want to Delete this User?"
                      onConfirm={confirmDelete(record)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <AntImage
                        src={
                          isHoveredDelete === record.key
                            ? '/assets/icons/deleteA.svg'
                            : '/assets/icons/delete.svg'
                        }
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                        onMouseEnter={() => setIsHoveredDelete(record?.key)}
                        onMouseLeave={() => setIsHoveredDelete(null)}
                      />
                    </Popconfirm>
                  </div>
                ) : (
                  ''
                )}
              </div>
            ),
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'HR'
      ? [
          {
            title: 'Edit',
            dataIndex: 'edit',
            key: 'Edit',
            align: 'center',
            fixed: 'right',
            width: 90,
            render: (urls: FileInterface, record: UserAllData) => (
              <div className="flex justify-center items-center  w-full fixed-column gap-x-[4px] h-full">
                {record?.role !== 'STUDENT' ? (
                  <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                    <Link
                      href={`/edit-profile?userId=${record?.id}&&userName=${
                        record?.username
                      }&&userRole=${record?.role}&&userTable=${true}`}
                    >
                      <a
                        href={`/edit-profile?userId=${record?.id}&&userName=${
                          record?.username
                        }&&userRole=${record?.role}&&userTable=${true}`}
                      >
                        <AntImage
                          src={
                            isHovered === record?.key
                              ? '/assets/icons/editA.svg'
                              : '/assets/icons/edit.svg'
                          }
                          alt="img"
                          preview={false}
                          width="100%"
                          height="100%"
                          onMouseEnter={() => setIsHovered(record?.key)}
                          onMouseLeave={() => setIsHovered(null)}
                        />
                      </a>
                    </Link>
                  </div>
                ) : (
                  ''
                )}
                {userRole !== 'ADMIN'
                  && (getMeData?.role === 'HR' && record?.role !== 'STUDENT' ? (
                    <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                      {record?.role !== 'ADMIN'
                        && (record?.archived === false ? (
                          <Popconfirm
                            title="Archive User"
                            description="Are you sure you want to Archive this User?"
                            onConfirm={confirmArchive(record)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <AntImage
                              src={
                                isHoveredArchive === record?.key
                                  ? '/assets/icons/archiveA.svg'
                                  : '/assets/icons/archive.svg'
                              }
                              alt="img"
                              preview={false}
                              width="100%"
                              height="100%"
                              onMouseEnter={() => setIsHoveredArchive(record?.key)}
                              onMouseLeave={() => setIsHoveredArchive(null)}
                            />
                          </Popconfirm>
                        ) : (
                          <Popconfirm
                            title="Unarchive User"
                            description="Are you sure you want to Unarchive this User?"
                            onConfirm={confirmArchive(record)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <AntImage
                              src={
                                isHoveredUnArchive === record?.key
                                  ? '/assets/icons/unarchiveA.svg'
                                  : '/assets/icons/unarchive.svg'
                              }
                              alt="img"
                              preview={false}
                              width="100%"
                              height="100%"
                              onMouseEnter={() => setIsHoveredUnArchive(record?.key)}
                              onMouseLeave={() => setIsHoveredUnArchive(null)}
                            />
                          </Popconfirm>
                        ))}
                    </div>
                  ) : record?.archived ? (
                    <div className="flex justify-center items-center  w-[30px] h-[30px]">
                      <AntImage
                        src="/assets/icons/unarchive.svg"
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                      />
                    </div>
                  ) : (
                    <div className="flex justify-center items-center  w-[30px] h-[30px]">
                      <AntImage
                        src="/assets/icons/archive.svg"
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                      />
                    </div>
                  ))}
                {record?.role !== 'STUDENT' ? (
                  <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                    <Popconfirm
                      title="Delete User"
                      description="Are you sure you want to Delete this User?"
                      onConfirm={confirmDelete(record)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <AntImage
                        src={
                          isHoveredDelete === record.key
                            ? '/assets/icons/deleteA.svg'
                            : '/assets/icons/delete.svg'
                        }
                        alt="img"
                        preview={false}
                        width="100%"
                        height="100%"
                        onMouseEnter={() => setIsHoveredDelete(record?.key)}
                        onMouseLeave={() => setIsHoveredDelete(null)}
                      />
                    </Popconfirm>
                  </div>
                ) : (
                  ''
                )}
              </div>
            ),
          } as ColumnType<any>,
        ]
      : []),
    ...(getMeData?.role === 'AGENT'
      ? [
          {
            title: `${userRole === 'TEACHER' ? 'Archive' : 'Edit'}`,
            dataIndex: 'edit',
            key: 'Edit',
            align: 'center',
            fixed: 'right',
            width: 50,
            render: (urls: FileInterface, record: UserAllData) => (
              <div className="fixed-column flex justify-center items-center gap-x-[4px] ">
                {record?.role === 'STUDENT' && (
                  <div className="flex justify-center items-center cursor-pointer w-[30px] h-[30px]">
                    <Link
                      href={`/edit-profile?userId=${record?.id}&&userName=${
                        record?.username
                      }&&userRole=${record?.role}&&userTable=${true}`}
                    >
                      <a
                        href={`/edit-profile?userId=${record?.id}&&userName=${
                          record?.username
                        }&&userRole=${record?.role}&&userTable=${true}`}
                      >
                        <AntImage
                          src="/assets/icons/edit.svg"
                          alt="img"
                          preview={false}
                          width="100%"
                          height="100%"
                        />
                      </a>
                    </Link>
                  </div>
                )}
                {record?.archived ? (
                  <div className="flex justify-center items-center w-[30px] h-[30px]">
                    <AntImage
                      src="/assets/icons/unarchive.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                ) : (
                  <div className="flex justify-center items-center  w-[30px] h-[30px]">
                    <AntImage
                      src="/assets/icons/archive.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                )}
                {/* <div className="flex justify-center
items-center cursor-pointer w-[30px] h-[30px]">
                  <Popconfirm
                    title="Delete User"
                    description="Are you sure you want to Delete this User?"
                    onConfirm={confirmDelete(record)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <AntImage
                      src="/assets/icons/delete.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </Popconfirm>
                </div> */}
              </div>
            ),
          } as ColumnType<any>,
        ]
      : []),
  ];

  return (
    <div className="flex justify-center items-center w-full mobile:hidden summaryTable userTable ">
      <Table
        dataSource={flattedData?.map((item: UserAllData) => {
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
          } else if (item?.role === 'LMS_MANAGER') {
            role = 'LmsManager';
          }

          const userData = role && item?.role ? (item as any)[role] : undefined;

          return {
            key: item?.id,
            id: item?.id,
            archived: item?.archived,
            username: item?.username,
            role: item?.role?.replaceAll('_', ' '),
            email: item?.email ? item?.email : 'N/A',
            avatar: item?.File,
            timezone: userData?.timezone?.split('-')[0],
            nameUser: userData?.firstName ? `${userData?.firstName} ${userData?.lastName}` : 'N/A',
            name: userData?.firstName || item?.username,
            teacher: item?.role === 'STUDENT' && item?.Student?.CourseEnrollment,
            age: item?.Student?.age ? item?.Student?.age : 'N/A',
            enrollement: item?.Student?.User?.Slot?.[0]?.addDate
              ? dayjs(item.Student.User.Slot[0].addDate).format('DD MMM YYYY')
              : 'N/A',
            student: item?.Teacher?.CourseEnrollment,
            startTime: item?.Teacher?.availableTimeStart,
            endTime: item?.Teacher?.availableTimeEnd,
            sch: item?.Scheduler?.Teacher,
            main_sch: item?.MainScheduler?.Scheduler,
          };
        })}
        scroll={{
          y: `calc(100vh - ${calheight + 220}px)`,
        }}
        pagination={{
          current: currentPage,
          pageSize,
          total: data && data?.pages[0]?.count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          onChange: (page: number, pagesize: number) => {
            handlePagenation(page, pagesize);
          },
        }}
        loading={isLoading || deleteUserLoading || archivedLoading || isRefetching}
        columns={columns}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
        // className="table_row"
        // rowClassName={(record: any) => (record?.archived ? "archivedUser" : "")}
        style={{
          width: '100%',
        }}
      />

      {isModalOpen && (
        <ActiveDeActiveModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          activeDeactiveErrorMessage={activeDeactiveErrorMessage}
          getUserByIdData={getUserByIdData}
          confirmArchive={confirmArchive(getUserByIdData)}
        />
      )}
    </div>
  );
}

export default UserTable;

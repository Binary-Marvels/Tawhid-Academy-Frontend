import {
 Col, Row, Spin, message,
} from 'antd';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { FormInstance } from 'antd/lib';
import { useRouter } from 'next/router';
import EditTopBar from './EditTopBar/EditTopBar';
import UserProfile from './UserProfile/UserProfile';
import EditUserInformation from './EditUserInformation/EditUserInformation';
import { getUserByID } from '../../services/viewProfile';
import { useStore } from '../../store/store';

function EditProfile() {
  const router = useRouter();
  const [userFirstName, setUserFirstName] = useState<string>('');

  const {
    userId,
  }: {
    userId?: string;
  } = router.query;

  const setEditFileListDoc = useStore((state: any) => state.setEditFileListDoc);

  const [userDp, setUserDp] = useState<string | undefined>();
  const [isFormRender, setIsFormRender] = useState<boolean>(false);
  const [queryEnabled, setQueryEnabled] = useState<boolean>(true);
  const formRef = React.useRef<FormInstance>(null);

  const {
    data: getUserByIdData,
    refetch,
    isLoading,
  } = useQuery(['getUserByID', userId], () => getUserByID({ userId }), {
    onSuccess: (res) => {
      setIsFormRender(true);
      setUserDp(res?.user?.File?.url);
      if (res?.user?.role === 'AGENT') {
        setEditFileListDoc(res?.user?.Agent?.File);
        setUserFirstName(res?.user?.Agent?.firstName);
      } else if (res?.user?.role === 'HR') {
        setEditFileListDoc(res?.user?.Hr?.File);
        setUserFirstName(res?.user?.Hr?.firstName);
      } else if (res?.user?.role === 'MAIN_SCHEDULER') {
        setEditFileListDoc(res?.user?.MainScheduler?.File);
        setUserFirstName(res?.user?.MainScheduler?.firstName);
      } else if (res?.user?.role === 'SCHEDULER') {
        setEditFileListDoc(res?.user?.Scheduler?.File);
        setUserFirstName(res?.user?.Scheduler?.firstName);
      } else if (res?.user?.role === 'TEACHER') {
        setUserFirstName(res?.user?.Teacher?.firstName);
        setEditFileListDoc(res?.user?.Teacher?.File);
      } else if (res?.user?.role === 'STUDENT') {
        setUserFirstName(res?.user?.Student?.firstName);
      } else if (res?.user?.role === 'ADMIN') {
        setUserFirstName(res?.user?.Admin?.firstName);
      } else if (res?.user?.role === 'LMS_MANAGER') {
        setUserFirstName(res?.user?.LmsManager?.firstName);
      }
    },
    onError: (err: any) => {
      message.error({
        content: err?.response?.data.message,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
    enabled: !!queryEnabled && !!userId,
  });

  return (
    <div className="flex justify-center items-center w-full px-[10px] ">
      <Spin spinning={isLoading} className="flex justify-center items-center w-full">
        <div className="flex justify-center items-center w-full flex-col">
          {getUserByIdData && isFormRender ? (
            <div className="flex justify-center items-center w-full flex-col ">
              <EditTopBar
                userFirstName={userFirstName}
                {...(getUserByIdData?.user?.role === 'STUDENT' && {
                  user: getUserByIdData?.user,
                })}
              />
              <Row
                className="bg-white flex justify-center items-start w-full h-full mb-[20px] "
                style={{
                  borderBottomRightRadius: '21px',
                  borderBottomLeftRadius: '21px',
                }}
              >
                <Col
                  className="flex justify-center items-start flex-col w-full gap-y-[20px] pb-[20px] pt-[60px] h-full  tablet:!border-none  "
                  style={{
                    borderRight: getUserByIdData?.user?.role !== 'ADMIN' ? '2px solid #C3CAD9' : '',
                  }}
                  xs={24}
                  sm={24}
                  md={8}
                  lg={8}
                  xl={8}
                  xxl={8}
                >
                  <UserProfile
                    setQueryEnabled={setQueryEnabled}
                    refetch={refetch}
                    getUserByIdData={getUserByIdData}
                    userDp={userDp}
                    setUserDp={setUserDp}
                  />
                </Col>
                <Col
                  className="flex justify-center flex-col items-center w-full pt-[20px] px-[30px] mobile:px-[15px] h-full tablet:!border-hidden"
                  xs={24}
                  sm={24}
                  md={16}
                  lg={16}
                  xl={16}
                  xxl={16}
                  style={{
                    borderLeft: getUserByIdData?.user?.role === 'ADMIN' ? '2px solid #C3CAD9' : '',
                  }}
                >
                  <EditUserInformation
                    formRef={formRef}
                    setQueryEnabled={setQueryEnabled}
                    getUserByIdData={getUserByIdData}
                  />
                </Col>
              </Row>
            </div>
          ) : (
            <div className="flex justify-center items-center w-full h-[450px] mt-[50px]">
              <Spin className="flex justify-center items-center w-full" />
            </div>
          )}
        </div>
      </Spin>
    </div>
  );
}

export default EditProfile;

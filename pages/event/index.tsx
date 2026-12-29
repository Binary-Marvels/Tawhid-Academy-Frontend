/* eslint-disable max-len */
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import {
  Button, Input, message, Select,
} from 'antd';
import { useMutation } from 'react-query';
import Layout from '../../components/Shared/Layout/Layout';
import JobRoleEditor from '../../components/Shared/Editor/Editor';
import event from '../../services/event';

function Index() {
  const [editorData, setEditorData] = useState('');
  const [calDimensions, setCalDimensions] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 550 });
  const [subject, setSubject] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [courseType, setCourseType] = useState<string[]>([]);

  const { mutate, isLoading } = useMutation(
    (htmlContent: any) => event(htmlContent),
    {
      onSuccess: (res: any) => {
        message.success(res);
        setEditorData('');
        setRoles([]);
        setCourseType([]);
        setSubject('');
      },
      onError: (err: any) => {
        message.error(err?.message);
      },
    },
  );

  const submit = () => {
    mutate({
      htmlContent: editorData,
      subject,
      role: roles,
      courseType,
    });
  };

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    const divElement = document.getElementById('divHeight');

    if (divElement instanceof Element) {
      const resizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const { width, height } = entry.contentRect;
          setCalDimensions({ width, height });
        });
      });

      resizeObserver.observe(divElement);

      return () => resizeObserver.disconnect();
    }
  }, []);

  return (
    <Layout>
      <Head>
        <title>{`Event - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div
        id="divHeight"
        className="eventEditor h-full w-full flex justify-center items-center flex-col px-2 pb-3 pt-0"
      >
        <div className="h-full w-full rounded-[20px] p-[20px] flex flex-col gap-y-5 border-2 border-solid border-[#EDEFF2] bg-white">
          <div className="w-full flex justify-start text-[#334466]">
            <h1>Create event</h1>
          </div>
          {/* <div className="flex items-center h-[85px] w-[35%] gap-y-5 input flex-col"> */}
          <div className="wi-full h-full flex gap-3 eventSelect">
            <div className="w-full h-full ">
              <div className="w-[25%] tabletlg:w-[30%] mobile:w-full h-[40px] input">
                <Select
                  mode="multiple"
                  placeholder="Select Role"
                  value={roles}
                  onChange={(value) => setRoles(value)}
                  className="w-full h-[40px]"
                  options={[
                    { label: 'Teacher', value: 'TEACHER' },
                    { label: 'Student', value: 'STUDENT' },
                  ]}
                />
              </div>
              <div className="w-[25%] tabletlg:w-[30%] mobile:w-full h-[40px] input pt-4">
                <Input
                  placeholder="Email Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="h-[40px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
                />
              </div>
            </div>
            <div className="w-[25%] tabletlg:w-[30%] mobile:w-full h-[40px] input justify-end items-end">

              <Select
                mode="multiple"
                placeholder="Select Course Type"
                value={courseType}
                onChange={(value) => setCourseType(value)}
                className="w-full h-[40px]"
                options={[
                  { label: 'Arabic', value: 'ARABIC' },
                  { label: 'English', value: 'ENGLISH' },
                ]}
              />

            </div>
          </div>
          {/* </div> */}
          <div className="h-full w-full">
            <JobRoleEditor
              setState={setEditorData}
              data={editorData}
              calHeight={calDimensions.height}
              calWidth={calDimensions.width}
            />
          </div>
          <div className="w-full flex justify-end">
            <Button
              className="flex justify-center items-center text-[18px] font-[500] !text-white border-hidden hover:!text-white bg-primary_color py-[20px] rounded-[21px] px-[20px] hover:!bg-primary_color"
              onClick={() => submit()}
              disabled={isLoading}
            >
              Submit
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Index;

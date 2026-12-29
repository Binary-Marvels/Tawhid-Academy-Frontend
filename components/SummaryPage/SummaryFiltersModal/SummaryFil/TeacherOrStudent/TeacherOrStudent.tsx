/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable max-len */
import {
 Button, Form, message, Select,
} from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import { TeacherInterface } from '../../../../Calender/CalenderHeader/CalenderHeader.Interface';
import { getTeacher } from '../../../../../services/calender';
import useDebounce from '../../../../../utils/debounce';
import { useStore } from '../../../../../store/store';
import { getUsers } from '../../../../../services/auth';
import { ErrorResponse } from '../../../../Users/UserTable.interface';

const TeacherOrStudent = React.memo(
  ({
    selectedTeachers,
    setSelectedTeachers,
  }: {
    selectedTeachers: any;
    setSelectedTeachers: any;
  }) => {
    const [searchAgent, setSearchAgent] = useState<string | null>('');
    const debouncedSearchAgent = useDebounce(searchAgent, 300);
    const [searchString, setSearchString] = useState<string>('');
    const debouncedSearchTerm = useDebounce(searchString, 300);
    const [studentSearchString, setStudentSearchString] = useState<string>('');
    const debouncedSearchTermStudent = useDebounce(studentSearchString, 300);
    const selectedStudent = useStore((state: any) => state.selectedStudent);
    const selectedAgent = useStore((state: any) => state.selectedAgent);
    const setSelectedStudent = useStore((state: any) => state.setSelectedStudent);
    const setSelectedAgent = useStore((state: any) => state.setSelectedAgent);
    const [form] = Form.useForm();

    const {
 data, isLoading, fetchNextPage, hasNextPage, isFetching, refetch,
} = useInfiniteQuery(
      ['getTeacherOnSummaryTable', debouncedSearchTerm],
      ({ pageParam = 0 }) => getTeacher({
          skip: pageParam,
          take: 10,
          search: debouncedSearchTerm,
        }),
      {
        keepPreviousData: true,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        getNextPageParam: (lastPage: any) => lastPage?.nextFrom,
      },
    );

    const flattedData = data?.pages?.map((val: any) => val?.teachers).flat();

    const {
      data: studentData,
      isLoading: studentLoading,
      fetchNextPage: NextPageStudent,
      hasNextPage: hasNextPageStudent,
    } = useInfiniteQuery(
      ['get-all-users', debouncedSearchTermStudent],
      ({ pageParam = 0 }) => getUsers({
          skip: pageParam,
          take: 10,
          debouncedSearchTerm: debouncedSearchTermStudent,
          userRole: 'STUDENT',
        }),
      {
        keepPreviousData: true,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
        getNextPageParam: (lastPage) => lastPage?.nextFrom,
      },
    );

    const flattedStudentData = studentData?.pages?.map((val) => val?.users).flat();

    const {
      data: agents,
      isLoading: isAgentsLoading,
      isFetching: isAgentFetching,
      hasNextPage: hasAgentNextPage,
      fetchNextPage: fetchAgentNextPage,
    } = useInfiniteQuery(
      ['get-all-agents', debouncedSearchAgent],
      ({ pageParam = 0 }) => getUsers({
          skip: pageParam,
          userRole: 'AGENT',
          take: 10,
          debouncedSearchTerm: debouncedSearchAgent,
        }),
      {
        onError: (err: AxiosError<ErrorResponse>) => {
          message.error({
            content: err?.response?.data?.message,
          });
        },
        keepPreviousData: true,
        getNextPageParam: (lastPage) => lastPage.nextFrom,
      },
    );

    const handleLoadMoreAgentOption = (event: any) => {
      event.stopPropagation();
      if (hasAgentNextPage) {
        fetchAgentNextPage();
      }
    };

    const handleLoadMoreOptionStudent = (event: any) => {
      event.stopPropagation();
      if (hasNextPageStudent) {
        NextPageStudent();
      }
    };

    const studentOptions = [
      ...(flattedStudentData?.map((item: TeacherInterface) => ({
        key: item?.id,
        label: `${item?.Student?.firstName} ${item?.Student?.lastName}` || `${item?.username}`,
        value: item?.id,
      })) || []),
      ...(hasNextPageStudent
        ? [
            {
              label: (
                <div className="flex justify-start items-start w-full">
                  <Button
                    type="link"
                    onClick={(event) => handleLoadMoreOptionStudent(event)}
                    className="w-full"
                  >
                    {studentLoading ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ];

    const handleLoadMoreOption = (event: any) => {
      event.stopPropagation();
      if (hasNextPage) {
        fetchNextPage();
      }
    };

    const teachersOptions = [
      ...(flattedData?.map((item: TeacherInterface) => ({
        key: item.id,
        label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}` || `${item?.username}`,
        value: item.id,
      })) || []),
      ...(hasNextPage
        ? [
            {
              label: (
                <div className="flex justify-start items-start w-full">
                  <Button
                    type="link"
                    disabled={isLoading || isFetching}
                    onClick={(event) => handleLoadMoreOption(event)}
                    className="w-full"
                  >
                    {isLoading || isFetching ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ];

    const allAgents = useMemo(
      () => [
        ...(agents?.pages?.flatMap((page: any) => page?.users?.map((teacher: any) => ({
            label: `${teacher?.Agent?.firstName} ${teacher?.Agent?.lastName}`,
            value: teacher?.id,
          }))) || []),
        ...(hasAgentNextPage
          ? [
              {
                key: 'loadMore',
                label: (
                  <div className="flex justify-start items-start w-full">
                    <Button
                      type="link"
                      disabled={isAgentsLoading || isAgentFetching}
                      onClick={(event) => handleLoadMoreAgentOption(event)}
                      className="w-full"
                    >
                      {isAgentsLoading || isAgentFetching ? 'Loading...' : 'Load More'}
                    </Button>
                  </div>
                ),
              },
            ]
          : []),
      ],
      [data, hasAgentNextPage, isAgentsLoading, isAgentFetching],
    );

    // const handleTeacher = (value: any[]) => {
    //   const filteredTeachers = teachersOptions?.filter((teacher: any) => value.includes(teacher.value));

    //   const updatedSelectedTeachers = [...(filteredTeachers || [])];

    //   setSearchString('');
    //   if (value.length === 0) {
    //     setSelectedTeachers([]);
    //     refetch();
    //   } else {
    //     setSelectedTeachers(updatedSelectedTeachers);
    //   }
    // };

    const handleTeacher = (value: any[]) => {
      const filteredTeachers = teachersOptions?.filter((teacher: any) => value?.includes(teacher?.value)) || [];

      // Keep only those previously selected teachers whose value is still in the 'value' array
      const stillSelected = selectedTeachers?.filter((teacher: any) => value?.includes(teacher?.value));

      // Combine with newly selected ones that aren't already included
      const newSelected = filteredTeachers?.filter(
        (teacher: any) => !stillSelected?.some((t: any) => t?.value === teacher?.value),
      );

      const updatedSelectedTeachers = [...stillSelected, ...newSelected];

      setSearchString('');
      if (value?.length === 0) {
        setSelectedTeachers([]);
        refetch();
      } else {
        setSelectedTeachers(updatedSelectedTeachers);
      }
    };

    const handleStudent = (value: any[]) => {
      const filteredStudent = studentOptions?.filter((teacher: any) => value.includes(teacher.value));

      const updatedSelectedStudent = [...(filteredStudent || [])];
      setSelectedStudent(updatedSelectedStudent);
      setStudentSearchString('');
      if (value.length === 0) {
        setSelectedStudent([]);
        refetch();
      } else {
        setSelectedStudent(updatedSelectedStudent);
      }
    };

    const handleAgent = (value: any[]) => {
      const filteredAgents = allAgents?.filter((agent: any) => value.includes(agent?.value));

      const updatedSelectedAgent = [...(filteredAgents || [])];
      setSelectedAgent(updatedSelectedAgent);
      setSearchAgent('');
      if (value.length === 0) {
        setSelectedAgent([]);
        refetch();
      } else {
        setSelectedAgent(updatedSelectedAgent);
      }
    };

    useEffect(() => {
      if (selectedTeachers.length === 0 && selectedStudent.length === 0) {
        form.resetFields();
      }
    }, [selectedTeachers, selectedStudent]);

    return (
      <div className="flex justify-center items-center w-full  px-[5px]   ">
        <Form
          form={form}
          className="flex justify-center items-center w-full  mobilelg:flex-col gap-x-[18px] "
        >
          <div className="flex justify-start items-center flex-col w-full gap-y-[10px]">
            <div className="flex justify-start items-center w-full  text-[#334466] text-[16px] font-[700]">
              Teachers
            </div>

            <div className="flex justify-start items-center summaryFilter  w-full summaryFilter gap-x-[10px]">
              <Form.Item
                name="teacher"
                initialValue={selectedTeachers?.map((teacher: any) => ({
                  label: teacher.label,
                  value: teacher.value,
                }))}
                className="w-full"
              >
                <Select
                  style={{ width: '100%', height: 40, border: 'none' }}
                  onChange={handleTeacher}
                  options={teachersOptions}
                  loading={isLoading}
                  allowClear
                  showSearch
                  onSearch={(value: any) => {
                    setSearchString(value);
                  }}
                  notFoundContent="No Teachers"
                  mode="multiple"
                  maxTagCount={1}
                  filterOption={false}
                  placeholder="Select"
                  className="flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99]  "
                />
              </Form.Item>
            </div>
          </div>
          <div className="flex justify-start items-center flex-col w-full gap-y-[10px]">
            <div className="flex justify-start items-center w-full  text-[#334466] text-[16px] font-[700]">
              Students
            </div>
            <div className="flex justify-start items-center summaryFilter   rounded-[10px] w-full summaryFilter gap-x-[10px]">
              <Form.Item
                name="student"
                initialValue={selectedStudent?.map((teacher: any) => ({
                  label: teacher.label,
                  value: teacher.value,
                }))}
                className="w-full"
              >
                <Select
                  style={{ width: '100%', height: 40, border: 'none' }}
                  onChange={handleStudent}
                  options={studentOptions}
                  loading={isLoading}
                  showSearch
                  allowClear
                  onSearch={(value: any) => {
                    setStudentSearchString(value);
                  }}
                  notFoundContent="No Students"
                  mode="multiple"
                  placeholder="Select"
                  maxTagCount={1}
                  filterOption={false}
                  className="flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99] "
                />
              </Form.Item>
            </div>
          </div>
          <div className="flex justify-start items-center flex-col w-full gap-y-[10px]">
            <div className="flex justify-start items-center w-full  text-[#334466] text-[16px] font-[700]">
              Agents
            </div>

            <div className="flex justify-start items-center summaryFilter  w-full summaryFilter gap-x-[10px]">
              <Form.Item
                name="agent"
                className="w-full"
                initialValue={selectedAgent?.map((teacher: any) => ({
                  label: teacher.label,
                  value: teacher.value,
                }))}
              >
                <Select
                  style={{ width: '100%', height: 40, border: 'none' }}
                  onChange={handleAgent}
                  // onChange={(e) => setSelectedAgent(e)}
                  options={allAgents}
                  loading={isAgentsLoading}
                  allowClear
                  showSearch
                  onSearch={(value: any) => {
                    setSearchAgent(value);
                  }}
                  notFoundContent="No Agents"
                  mode="multiple"
                  maxTagCount={1}
                  filterOption={false}
                  placeholder="Select"
                  className="flex justify-center items-center  text-[14px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color  hover:!border-[#6B7A99]  "
                />
              </Form.Item>
            </div>
          </div>
        </Form>
      </div>
    );
  },
);

export default TeacherOrStudent;

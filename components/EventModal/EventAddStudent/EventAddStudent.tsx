import { useInfiniteQuery } from 'react-query';
import React, { useEffect, useState } from 'react';
import { TeamOutlined } from '@ant-design/icons';
import { Button, Form, Select } from 'antd';
import useDebounce from '../../../utils/debounce';
import { getStudents } from '../../../services/students';
import { useStore } from '../../../store/store';

function EventAddStudent({
  setSelectedStudent,
  form,
  isProfile,
}: {
  setSelectedStudent: (value: number | null) => void;
  form: any;
  isProfile: boolean | undefined;
}) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const selectedStudentProfile = useStore(
    (state: any) => state.selectedStudentProfile,
  );
  const setselectedStudentProfile = useStore(
    (state: any) => state.setselectedStudentProfile,
  );

  const {
 data, isLoading, fetchNextPage, isFetching, hasNextPage,
} = useInfiniteQuery(
      ['students', debouncedSearchTerm],
      ({ pageParam = 0 }) => getStudents({
          skip: pageParam,
          take: 10,
          search: debouncedSearchTerm,
        }),
      {
        getNextPageParam: (lastPage) => lastPage?.nextFrom,
        keepPreviousData: true,
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        refetchOnReconnect: false,
      },
    );

  // converting subArrays into array for mapping
  const flattedData: any = data?.pages?.map((val) => val?.students).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  useEffect(() => {
    if (selectedStudentProfile && isProfile) {
      setSelectedStudent(selectedStudentProfile?.id);
      form.setFieldsValue({
        student: [
          {
            label: selectedStudentProfile?.studentName,
            value: selectedStudentProfile?.id,
          },
        ],
      });
    }

    return () => {
      form.setFieldsValue({
        student: null,
      });
      setselectedStudentProfile();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStudentProfile]);

  const studentOptions = [
    ...(flattedData?.map((item: any) => ({
      key: item?.id,
      label: `${item?.Student?.firstName} ${item?.Student?.lastName} (${item?.username})`,
      value: item?.id,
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

  const studentChangeHandler = (e: any) => {
    setSelectedStudent(e);
    if (debouncedSearchTerm) {
      setSearchString('');
    }
  };

  return (
    <div
      className="flex justify-center items-center w-full py-[10px] px-[20px]"
      style={{ borderBottom: ' 2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <TeamOutlined className="text-[20px] !text-[#6b7a99] font-bold" />
      </div>
      <div className="w-full">
        <div className="flex justify-between items-center w-full">
          <Form.Item
            name="student"
            className="w-full customSelecter !mb-[0px]"
            rules={[
              {
                required: true,
                message: 'Please enter your student!',
              },
            ]}
          >
            <Select
              disabled={false}
              allowClear
              showSearch
              onSearch={(value: any) => {
                setSearchString(value);
              }}
              filterOption={false}
              placeholder="Add Students"
              className="!shadow-none !outline-none"
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={studentOptions}
              onChange={studentChangeHandler}
            />
          </Form.Item>
        </div>
      </div>
    </div>
  );
}

export default EventAddStudent;

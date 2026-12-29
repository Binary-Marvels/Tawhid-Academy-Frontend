import { useInfiniteQuery } from 'react-query';
import React, { useEffect, useState } from 'react';
import { TeamOutlined } from '@ant-design/icons';
import { Button, Form, Select } from 'antd';
import { getSlotsStudent } from '../../../../services/students';
import useDebounce from '../../../../utils/debounce';
import { useStore } from '../../../../store/store';

function AddStudents({
  setSelectedStudent,
  // typeStatus,
  initial,
  form,
  slotTypeValue,
  teacherId,
}: {
  setSelectedStudent: (value: number | null) => void;
  // typeStatus?: boolean;
  initial?: any;
  form?: any;
  slotTypeValue?: string | null;
  teacherId: number | undefined;
}) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  // const [initialStudent, setInitialStudent] = useState<number | null>(null);
  const nextSlotsData = useStore((state: any) => state.nextSlotsData);

  const {
 data, isLoading, fetchNextPage, isFetching, hasNextPage,
} = useInfiniteQuery(
    ['getSlotsStudent', debouncedSearchTerm, teacherId, slotTypeValue],
    ({ pageParam = 0 }) => getSlotsStudent({
        skip: pageParam,
        take: 10,
        search: debouncedSearchTerm,
        teacherId,
        slotType: slotTypeValue,
      }),
    {
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  useEffect(() => {
    if (nextSlotsData?.students?.length > 0) {
      const firstStudent = nextSlotsData?.students[0];
      // setInitialStudent(firstStudent?.id);
      form.setFieldsValue({
        // student: {
        //   label: `${firstStudent?.firstname} ${firstStudent?.lastname}`,
        //   value: firstStudent?.id,
        // },
        student: firstStudent?.id,
      });
      setSelectedStudent(firstStudent?.id);
      return;
    }
    if (initial?.status === 'TEACHER_NO_SHOW') {
      if (initial?.users?.length !== 0) {
        const user = initial?.users
          ?.filter((child: any) => child.role === 'STUDENT')
          .map((student: any) => student.id);
        // setInitialStudent(user[0]);
        form.setFieldsValue({ student: user[0] });
        // form.setFieldsValue({
        //   student: initial?.users
        //     ?.filter((child: any) => child.role === 'STUDENT')
        //     .map((student: any) => ({
        //       label: ` ${student.firstName} ${student.lastName} (${student.name})`,
        //       value: student.id,
        //     })),
        // });
        setSelectedStudent(user[0]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial?.users, form, initial?.status, slotTypeValue, nextSlotsData?.students]);

  // converting subArrays into array for mapping
  const flattedData: any = data?.pages?.map((val) => val?.students).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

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
              disabled={nextSlotsData}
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
              // defaultValue={typeStatus ? initialStudent : undefined}
            />
          </Form.Item>
        </div>
        {/* <SharedSelector
          options={studentOptions}
          onChange={studentChangeHandler}
          require
          disabled={false}
          name="student"
          placeholder="Add Students"
         /> */}
      </div>
    </div>
  );
}

AddStudents.defaultProps = {
  // typeStatus: false,
  initial: false,
  form: false,
  slotTypeValue: null,
};

export default AddStudents;

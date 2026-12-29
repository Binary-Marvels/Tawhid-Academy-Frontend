/* eslint-disable no-nested-ternary */
import React, { useEffect } from 'react';
import {
  Button, Col, Form, Input, Select,
} from 'antd';
// import { useRouter } from 'next/router';
import { useInfiniteQuery } from 'react-query';
import { useRouter } from "next/router";
import InputField from '../Shared/Forms/InputField/InputField';
import { getCourses } from '../../services/courses';
import { Courses } from '../Calender/AddEventForm/AddEventInterface';

const { TextArea } = Input;

// eslint-disable-next-line react/require-default-props
function UnitInformation({ initialValues, form }: { initialValues?: any, form?: any }) {
  const router = useRouter();
  const { query } = router;
  const { id }: any = query;
  const parsedId = id ? Number(id) : null;
  const { course } = query;
  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses'],
    ({ pageParam = 0 }) => getCourses({
      skip: pageParam,
      take: 10,
      // createdBy: 'USER',
    }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCourseData = courseData?.pages?.flatMap((page) => page?.courses) || [];

  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) {
      fetchNextPageCourse();
    }
  };

  const courseOptions = [
    ...flattedCourseData.map((item: Courses) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageCourse
      ? [
        {
          label: (
            <div className="flex justify-start items-start w-full">
              <Button
                type="link"
                onClick={handleLoadMoreCourses}
                className="w-full"
              >
                {courseLoading ? 'Loading...' : 'Load More'}
              </Button>
            </div>
          ),
          value: 'load_more',
        },
      ]
      : []),
  ];
  useEffect(() => {
    if (!initialValues && parsedId && course) {
      form?.setFieldsValue({
        course: [parsedId],
      });
    }
  }, [parsedId, course, initialValues, form]);

  return (
    <Col
      xs={24}
      sm={24}
      md={16}
      lg={16}
      xl={16}
      xxl={16}
      className="flex justify-center items-center !h-full p-5"
    >
      <div className="flex flex-col gap-6 w-full max-w-[800px]">
        <div className="w-full">
          <InputField
            type="text"
            placeholder="Exp. Tajweed al Quran"
            label="Title:"
            name="title"
            initialValue={initialValues?.title}
            require
            errorMessage="Enter your Title!"
          />
        </div>
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              name="course"
              label="Course:"
              initialValue={
                initialValues
                  ? initialValues?.Course?.map((item: any) => item?.id)
                  : parsedId && course
                    ? parsedId
                    : undefined
              }
              className="w-full input h-full"
              rules={[
                {
                  required: true,
                  message: 'Select your course!',
                },
              ]}
            >
              <Select
                showSearch
                mode="multiple"
                maxTagCount={3}
                placeholder="Exp. Beginner Qaida"
                optionFilterProp="label"
                options={courseOptions}
                onSelect={(value) => {
                  if (value === 'load_more') {
                    fetchNextPageCourse();
                  }
                }}
              />
            </Form.Item>
          </div>
        </div>
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Description:"
              name="description"
              initialValue={initialValues?.description}
              className="w-full h-full"
              rules={[
                {
                  required: true,
                  message: 'Enter your description!',
                },
              ]}
            >
              <TextArea
                className="rounded-[18px]"
                rows={5}
                placeholder="Write Your Text Here........."
              />
            </Form.Item>
          </div>
        </div>
        <div className="flex justify-end w-full">
          <Button
            htmlType="submit"
            className="flex justify-center items-center  text-[18px] font-[500] !text-white hover:!text-white bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] "
          >
            Save
          </Button>
        </div>
      </div>
    </Col>
  );
}

export default UnitInformation;

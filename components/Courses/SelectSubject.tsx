/* eslint-disable no-nested-ternary */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  Button, Empty, Form, message, Select,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import { getSubjects } from '../../services/subjects';
import { ErrorResponse } from '../Users/UserTable.interface';
import useDebounce from '../../utils/debounce';

export default function SelectSubject({
  initialValues,
  setIsFlowise,
  form,
}: any) {
  const router = useRouter();
  const { query } = router;
  const { id } = query;
  const parsedId = id ? Number(id) : null;
  const { subject } = query;

  const [searchString, setSearchString] = useState<string | null>('');
  const debouncedSubjSearchTerm = useDebounce(searchString, 300);

  const {
    data: getSubjectsData,
    isLoading: getSubjectsIsLoading,
    isFetching: getSubjectsIsFetching,
    hasNextPage: getSubjectsHasNextPage,
    fetchNextPage: getSubjectsFetchNextPage,
  } = useInfiniteQuery(
    ['get-all-subjects', debouncedSubjSearchTerm],
    ({ pageParam = 0 }) => getSubjects({
      skip: pageParam,
      take: 10,
      search: debouncedSubjSearchTerm,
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

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (getSubjectsHasNextPage) {
      getSubjectsFetchNextPage();
    }
  };

  const allSubjects: any[] = [
    ...(getSubjectsData?.pages?.flatMap((page: any) => page?.subjects?.map((subj: any) => ({
      label: `${subj?.title}`,
      value: subj?.id,
      level: subj?.type === 'FLOWISE',
    }))) || []),
    ...(getSubjectsHasNextPage
      ? [
        {
          key: 'loadMore',
          label: (
            <div className="flex justify-start items-start w-full">
              <Button
                type="link"
                disabled={getSubjectsIsLoading || getSubjectsIsFetching}
                onClick={(event) => handleLoadMoreOption(event)}
                className="w-full"
              >
                {getSubjectsIsLoading || getSubjectsIsFetching
                  ? 'Loading...'
                  : 'Load More'}
              </Button>
            </div>
          ),
        },
      ]
      : []),
  ];

  useEffect(() => {
    if (!initialValues) return;

    setIsFlowise(initialValues?.Subject?.type === 'FLOWISE');

    form?.setFieldsValue({
      description: initialValues?.description,
      title: initialValues?.title,
      diffRating: initialValues?.difficultyRate,
      subjectId: Number(initialValues?.Subject?.id),
      level: Number(initialValues?.level),
      recAge: initialValues?.recAge,
      durationType: initialValues?.durationType,
      costPerMonth: initialValues?.costPerMonth,
      preReqCourseId: initialValues?.PreReqCourse?.id
        ? Number(initialValues?.PreReqCourse?.id) : undefined,
    });
  }, [initialValues, form]);

  useEffect(() => {
    if (!parsedId || !subject || allSubjects.length === 0) return;

    const initialSubject = allSubjects.find((sub) => sub?.value === parsedId);

    if (initialSubject) {
      setIsFlowise(!!initialSubject?.level);
      form?.setFieldsValue({
        subjectId: parsedId,
      });
    }
  }, [parsedId, subject, allSubjects, form]);

  const handleSubjectChange = (value: any) => {
    const selectedSubject = allSubjects?.find((sub) => sub?.value === value);
    setIsFlowise(selectedSubject?.level);
    setSearchString('');
  };

  return (
    <div className="w-full">

      <Form.Item
        label="Subject:"
        name="subjectId"
        className="w-full input h-full"
        // initialValue={
        //   initialValues
        //     ? Number(initialValues?.Subject?.id)
        //     : parsedId && subject
        //       ? parsedId
        //       : undefined
        // }
        rules={[
          {
            required: true,
            message: 'Select your subject!',
          },
        ]}
      >
        <Select
          showSearch
          placeholder="Exp. Quran"
          optionFilterProp="label"
          onSearch={(val) => setSearchString(val)}
          options={allSubjects}
          allowClear
          onChange={handleSubjectChange}
          notFoundContent={(
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No Subjects"
            />
          )}
        />
      </Form.Item>
    </div>
  );
}

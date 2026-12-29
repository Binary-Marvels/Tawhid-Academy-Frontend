/* eslint-disable no-nested-ternary */
/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, Form, Image, message, Select,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import { getSubjects } from '../../services/subjects';
import { ErrorResponse } from '../Users/UserTable.interface';
import useDebounce from '../../utils/debounce';

export default function SelectSubjectDropdown({
 initialValues, setIsFlowise, form, isEdit,
}: any) {
  const router = useRouter();
  const { query } = router;
  const { id } = query;
  const parsedId = id ? Number(id) : null;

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
                  {getSubjectsIsLoading || getSubjectsIsFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (!initialValues || !isEdit) return;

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
        ? Number(initialValues?.PreReqCourse?.id)
        : undefined,
    });
  }, [initialValues, form, isEdit]);

  // Handle URL params when isEdit is false (for add-course scenario)
  useEffect(() => {
    if (isEdit || !parsedId || allSubjects?.length === 0) return;

    const urlSubject = allSubjects?.find((sub) => sub?.value === parsedId);

    if (urlSubject) {
      setIsFlowise(!!urlSubject?.level);
      form?.setFieldsValue({
        subjectId: parsedId,
      });
    }
  }, [parsedId, allSubjects, form, isEdit]);

  const handleSubjectChange = (value: any) => {
    const selectedSubject = allSubjects?.find((sub) => sub?.value === value);
    setIsFlowise(selectedSubject?.level);
    setSearchString('');
  };

  return (
    <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
      {/* Icon + Label */}
      <div className="flex items-center w-[450px] tablet:w-[260px]">
        <Image
          alt="subject"
          src="/assets/icons/subject_icon.svg"
          loading="lazy"
          width={30}
          height={30}
          preview={false}
        />
        <div className="text-[12px] font-medium">Subject</div>
      </div>

      {/* Select Dropdown */}
      <Form.Item
        name="subjectId"
        className="m-0 w-full"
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
          className="!min-w-[150px] h-full !text-[14px] subjectSelect"
          allowClear
          onChange={handleSubjectChange}
          notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Subjects" />}
        />
      </Form.Item>
    </div>
  );
}

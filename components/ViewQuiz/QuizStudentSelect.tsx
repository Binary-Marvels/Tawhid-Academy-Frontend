/* eslint-disable no-console */
import {
 Button, Col, Image, message, Row, Select,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { useRouter } from 'next/router';
import { getQuizStudents } from '../../services/quiz';
import useDebounce from '../../utils/debounce';

function QuizStudentSelect() {
  const router = useRouter();
  const { id }: any = router.query;
  const [selectedStudentId, setSelectedStudentId] = useState<any>(null);
  const [studentSearchString, setStudentSearchString] = useState<string>('');
  const debouncedSearchTermStudent = useDebounce(studentSearchString, 300);

  const {
    data,
    isLoading,
    fetchNextPage: NextPageStudent,
    hasNextPage: hasNextPageStudent,
  }: any = useInfiniteQuery(
    ['get-quiz-students', debouncedSearchTermStudent],
    ({ pageParam = 0 }) => getQuizStudents({
        skip: pageParam,
        take: 10,
        quizId: id,
        search: debouncedSearchTermStudent,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      enabled: !!id,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.quizAttempts)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const handleLoadMoreOptionStudent = (event: any) => {
    event.stopPropagation();
    if (hasNextPageStudent) {
      NextPageStudent();
    }
  };

  const studentOptions = [
    ...(data?.pages?.map((item: any) => ({
      key: item?.id,
      label: `${item?.Student?.firstName} ${item?.Student?.lastName}`,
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
                  {isLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  // set first student as default when data arrives
  useEffect(() => {
    if (data?.pages?.length > 0 && !selectedStudentId) {
      setSelectedStudentId(data.pages[0].id);
    }
  }, [data, selectedStudentId]);

  // find full student object
  const selectedStudent = data?.pages?.find((item: any) => item.id === selectedStudentId);

  if (isLoading) {
    return null;
  }

  if (data?.pages?.length === 0) {
    return null;
  }

  const takeQuiz = () => {
    if (selectedStudent?.retake) {
      router.push(
        `/quizzes/attempt-quiz?id=${id}&attemptId=${selectedStudent?.id}&r=${selectedStudent?.retake}`,
      );
    } else {
      router.push(`/quizzes/attempt-quiz?id=${id}&attemptId=${selectedStudent?.id}`);
    }
  };

  return (
    <div className="w-full py-3">
      <Row
        gutter={[12, 12]}
        className="my-2 p-4 border-[1px] border-solid border-[#8E8E93] rounded-[5px]"
      >
        <Col
          xxl={7}
          xl={7}
          lg={7}
          md={7}
          sm={7}
          xs={8}
          className="flex justify-start items-center gap-2"
        >
          {selectedStudent?.Student?.User?.File?.url ? (
            <Image
              height={45}
              width={45}
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${selectedStudent?.Student?.User?.File?.url}`}
              preview={false}
              style={{
                width: 45,
                height: 45,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div className="h-[45px] w-[45px] aspect-square bg-primary_color rounded-full text-white text-[18px] font-bold flex justify-center items-center">
              {selectedStudent?.Student?.firstName?.charAt(0)}
            </div>
          )}
          <Select
            defaultValue={studentOptions?.[0]?.value}
            className="w-[200px]"
            allowClear
            showSearch
            filterOption={false}
            options={studentOptions}
            onChange={(val) => setSelectedStudentId(val)}
            onSearch={(value: any) => {
              setStudentSearchString(value);
            }}
          />
        </Col>
        <Col
          xxl={6}
          xl={6}
          lg={6}
          md={6}
          sm={6}
          xs={8}
          className="flex justify-center items-center gap-2"
        >
          <div className="py-2 px-3 rounded-[8px] text-white bg-[#FFAA32] text-[14px] leading-[18px] font-medium">
            {selectedStudent?.obtainMarks || '0'}
            {' '}
            /
            {selectedStudent?.totalMarks}
          </div>
        </Col>
        <Col
          xxl={5}
          xl={5}
          lg={5}
          md={5}
          sm={5}
          xs={8}
          className="flex justify-start items-center gap-2"
        >
          <div className="py-2 px-3 rounded-[8px] text-white bg-[#FF6633] text-[12px] leading-[100%] font-medium truncate">
            {selectedStudent?.Quiz?.Unit[0]?.title}
          </div>
        </Col>

        <Col
          xxl={6}
          xl={6}
          lg={6}
          md={6}
          sm={6}
          xs={8}
          className="flex justify-end items-center gap-2"
        >
          <Button
            onClick={takeQuiz}
            className="flex justify-center items-center border-[1px] border-[#979797] rounded-[5px] !text-[12px] !leading-[100%] !font-medium !text-[#8E8E93]"
          >
            {selectedStudent?.retake ? 'Retake Quiz' : 'Take Quiz'}
          </Button>
        </Col>
      </Row>
    </div>
  );
}

export default QuizStudentSelect;

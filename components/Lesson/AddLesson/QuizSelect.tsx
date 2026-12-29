/* eslint-disable react/require-default-props */
import React from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, Select, message } from 'antd';
import { getQuizzes } from '../../../services/quiz';

interface QuizSelectProps {
  value?: string[]; // Allow multiple quiz selection
  onChange?: (value: string[]) => void;
  placeholder?: string;
}

function QuizSelect({ value, onChange, placeholder }: QuizSelectProps) {
  const {
    data: quizData,
    isLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ['get-all-quizzes-lesson'],
    ({ pageParam = 0 }) => getQuizzes({
        skip: pageParam,
        take: 10,
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      onError: (err: any) => {
        message.error(
          err?.response?.data?.message || 'Failed to fetch quizzes',
        );
      },
    },
  );

  const flattenedQuizData = quizData?.pages?.flatMap((page) => page?.quizzes) || [];

  const handleLoadMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const quizOptions = [
    ...flattenedQuizData.map((quiz: any) => ({
      label: quiz?.title,
      value: quiz?.id,
    })),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMore} className="w-full">
                  {isLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  return (
    <Select
      showSearch
      mode="multiple"
      maxTagCount={3}
      placeholder={placeholder || 'Select quiz'}
      optionFilterProp="label"
      value={value}
      onChange={onChange}
      options={quizOptions}
    />
  );
}

export default QuizSelect;

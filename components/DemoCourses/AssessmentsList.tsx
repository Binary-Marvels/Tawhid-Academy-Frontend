import React, { useState } from 'react';
import { Button, message, Pagination } from 'antd';
import {
 DeleteFilled, EditFilled, EyeFilled, PlusOutlined,
} from '@ant-design/icons';
import { useInfiniteQuery, useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { deleteDemoCourseAssessment, getDemoCourseAssessments } from '../../services/assessment';

function AssessmentsList({
  demoCourseId,
  demoCourseName,
}: {
  demoCourseId: number;
  demoCourseName: string;
}) {
  const router = useRouter();
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const rawData = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(rawData);

  const { data, isLoading, refetch } = useInfiniteQuery(
    ['demo-assessment', demoCourseId, skip, take, pageSize],
    () => getDemoCourseAssessments({
        skip,
        take,
        demoCourseId,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!demoCourseId,
    },
  );

  const { mutate, isLoading: deleteLoading } = useMutation(
    () => deleteDemoCourseAssessment(demoCourseId),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        refetch();
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        message.error({
          content: errorMessage,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const getQuestionNumberBgColor = (index: any) => {
    const colors = [
      'bg-orange-500',
      'bg-orange-400',
      'bg-orange-500',
      'bg-orange-400',
      'bg-orange-500',
      'bg-orange-400',
      'bg-orange-500',
      'bg-orange-400',
      'bg-orange-500',
      'bg-orange-400',
    ];
    return colors[index % colors.length];
  };

  const getRowBgColor = (index: any) => (index % 2 === 1 ? 'bg-orange-50' : 'bg-slate-50');

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };
  const totalItems = data?.pages?.[0]?.count || 0;
  const assessments = data?.pages?.flatMap((page) => page.assessment) || [];

  return (
    <div className="p-6">
      {parsedDataUser?.User?.role !== 'TEACHER' && (
        <div className="w-full flex justify-end items-center my-4">
          <Button
            icon={<PlusOutlined />}
            type="primary"
            disabled={assessments?.length > 0}
            href={`/demo-courses/add-assessment?i=${demoCourseId}&t=${demoCourseName}`}
          >
            Add Assessment
          </Button>
        </div>
      )}
      <div className="space-y-2">
        {assessments?.map((assessment: any, index: number) => (
          <div
            key={assessment?.id}
            className={`${getRowBgColor(
              index,
            )} rounded px-4 py-3 flex items-center justify-between border border-gray-400`}
          >
            <div className="flex items-center space-x-3 flex-1">
              <div
                className={`${getQuestionNumberBgColor(
                  index,
                )} text-white w-8 h-8 rounded flex items-center justify-center font-semibold text-sm`}
              >
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-700">{assessment?.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 ml-4">
              {parsedDataUser?.User?.role !== 'TEACHER' && (
                <Button
                  href={`/demo-courses/edit-assessment?i=${assessment?.id}&di=${demoCourseId}&t=${demoCourseName}`}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                >
                  <EditFilled className="w-4 h-4" />
                </Button>
              )}
              {parsedDataUser?.User?.role !== 'TEACHER' && (
                <Button
                  onClick={() => mutate()}
                  loading={isLoading || deleteLoading}
                  className="px-3 py-1.5 text-orange-500 hover:text-orange-700 text-sm font-medium flex items-center space-x-1 bg-white"
                >
                  <DeleteFilled className="w-4 h-4" />
                </Button>
              )}
              <Button
                onClick={() => router.push(`/demo-courses/assessment?i=${assessment?.id}`)}
                loading={isLoading || deleteLoading}
                className="px-3 py-1.5 text-orange-500 hover:text-orange-700 text-sm font-medium flex items-center space-x-1 bg-white"
              >
                <EyeFilled className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="w-full flex justify-end items-center pr-2">
        <Pagination
          className="mb-2 !mt-3"
          current={currentPage}
          pageSize={pageSize}
          total={totalItems}
          showSizeChanger
          showTotal={(total) => `${total} items`}
          onChange={handlePagination}
        />
      </div>
    </div>
  );
}

export default AssessmentsList;

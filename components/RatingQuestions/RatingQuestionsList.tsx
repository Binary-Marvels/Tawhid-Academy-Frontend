/* eslint-disable react/require-default-props */
import { DeleteFilled, EditFilled } from '@ant-design/icons';
import {
  Button, Empty, Input, message, Modal, Popconfirm, Spin,
} from 'antd';
import React, { useMemo, useState } from 'react';
import { useInfiniteQuery, useMutation } from 'react-query';
import { deleteRatingQuestion, getRatingQuestions, updateRatingQuestion } from '../../services/ratingQuestions';

interface Question {
  id: string;
  question: string;
}

function RatingQuestionsList() {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [editedText, setEditedText] = useState('');

  const { data, isLoading, refetch } = useInfiniteQuery(
    ['get-all-rating-questions'],
    () => getRatingQuestions(),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      select: (res) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const { mutate, isLoading: deleteLoading } = useMutation(
    (id: string) => deleteRatingQuestion(id),
    {
      onSuccess: async (response: any) => {
        const responseMessage = response?.message || 'Deleted successfully';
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

  const { mutate: editMutate, isLoading: editLoading } = useMutation(
    ({ id, text }: { id: string; text: string }) => updateRatingQuestion(id, text),
    {
      onSuccess: async (response: any) => {
        const responseMessage = response?.message || 'Updated successfully';
        setEditModalOpen(false);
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

  const flattenedData = data?.pages || [];

  const count: any = useMemo(
    () => (data?.pageParams ? data?.pageParams : data?.pages?.length),
    [data],
  );

  const openEditModal = (question: Question) => {
    setSelectedQuestion(question);
    setEditedText(question.question);
    setEditModalOpen(true);
  };

  const handleEditSave = () => {
    if (!editedText.trim()) {
      message.warning('Question cannot be empty');
      return;
    }

    if (!selectedQuestion?.id) {
      message.error('No question selected.');
      return;
    }

    editMutate({
      id: selectedQuestion.id,
      text: editedText,
    });
  };

  const getQuestionNumberBgColor = (index: number) => {
    if (index % 2 === 0) {
      return 'bg-orange-500';
    }
    return 'bg-orange-400';
  };

  const getRowBgColor = (index: number) => {
    if (index % 2 === 1) {
      return 'bg-orange-50';
    }
    return 'bg-slate-50';
  };

  return (
    <div className="bg-white py-5 px-2">
      <Spin spinning={isLoading}>
        {count > 0 ? (
          <div className="space-y-2">
            {flattenedData?.map((question: any, index: number) => (
              <div
                key={question?.id}
                className={`${getRowBgColor(index)} rounded px-4 py-3 flex items-center justify-between border border-gray-400`}
              >
                <div className="flex items-center space-x-3 flex-1">
                  <div
                    className={`${getQuestionNumberBgColor(index)} text-white w-8 h-8 rounded flex items-center justify-center font-semibold text-sm`}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">{question?.question}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 ml-4">
                  <Button
                    onClick={() => openEditModal(question)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  >
                    <EditFilled className="w-4 h-4" />
                  </Button>
                  <Popconfirm
                    title="Delete Question"
                    description="Are you sure you want to delete this question?"
                    okText="Yes"
                    cancelText="No"
                    okButtonProps={{ style: { boxShadow: 'none' } }}
                    onConfirm={() => {
    if (!question?.id) return;
    mutate(question.id);
  }}
                  >
                    <Button
                      disabled={deleteLoading}
                      className="px-3 py-1.5 text-orange-500 hover:text-orange-700 text-sm font-medium flex items-center space-x-1 bg-white"
                    >
                      <DeleteFilled className="w-4 h-4" />
                    </Button>
                  </Popconfirm>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty description="No Questions" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Spin>

      <Modal
        title={<span className="text-base font-semibold text-gray-800">Edit Question</span>}
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        footer={(
          <div className="flex justify-end space-x-2">
            <Button onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="primary"
              className="bg-orange-500 hover:!bg-orange-600 border-none"
              onClick={handleEditSave}
              disabled={editLoading}
            >
              Save
            </Button>
          </div>
        )}
      >
        <div className="py-3">
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label className="block text-sm text-gray-600 mb-1">
            Question
            <Input.TextArea
              rows={4}
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              placeholder="Enter your question..."
              className="w-full mt-1"
            />
          </label>
        </div>
      </Modal>
    </div>
  );
}

export default RatingQuestionsList;

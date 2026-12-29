import React, { useState } from 'react';
import {
  Button, Empty, Form, Input, InputNumber, Modal, Popconfirm, Radio, Rate, Select, Spin, Tag,
  Tooltip, message,
} from 'antd';
import {
  ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined, EditOutlined, PlusOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import {
  EvaluationQuestion,
  EvaluationQuestionType,
  EvaluationSection,
  createEvaluationQuestion,
  createEvaluationSection,
  deleteEvaluationQuestion,
  deleteEvaluationSection,
  getEvaluationQuestions,
  updateEvaluationQuestion,
  updateEvaluationSection,
} from '../../services/teacherEvaluation';

const { TextArea } = Input;

type SectionModalState = { section?: EvaluationSection } | null;
type QuestionModalState = { sectionId: number; question?: EvaluationQuestion } | null;

const errorMessage = (err: any) => err?.response?.data?.message || 'Something went wrong.';
const showError = (err: unknown) => {
  message.error(errorMessage(err));
};

function EvaluationQuestions() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [sectionModal, setSectionModal] = useState<SectionModalState>(null);
  const [questionModal, setQuestionModal] = useState<QuestionModalState>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [sectionForm] = Form.useForm();
  const [questionForm] = Form.useForm();

  const { data, isLoading, isFetching } = useQuery(
    ['evaluation-questions'],
    getEvaluationQuestions,
    { refetchOnWindowFocus: false },
  );
  const sections = data?.sections ?? [];
  const maxQuestionScore = data?.maxQuestionScore ?? 20;

  const refresh = () => queryClient.invalidateQueries(['evaluation-questions']);

  const { mutate: saveSection, isLoading: isSavingSection } = useMutation(
    (values: { title: string }) => (sectionModal?.section
      ? updateEvaluationSection(sectionModal.section.id, values)
      : createEvaluationSection(values)),
    {
      onSuccess: (res) => {
        message.success(res?.message || 'Saved.');
        setSectionModal(null);
        refresh();
      },
      onError: showError,
    },
  );

  const { mutate: saveQuestion, isLoading: isSavingQuestion } = useMutation(
    (values: {
      sectionId: number;
      title: string;
      description?: string;
      type: EvaluationQuestionType;
      maxScore?: number;
    }) => {
      // text questions have no stars
      const input = values.type === 'TEXT' ? { ...values, maxScore: undefined } : values;
      return questionModal?.question
        ? updateEvaluationQuestion(questionModal.question.id, input)
        : createEvaluationQuestion(input);
    },
    {
      onSuccess: (res) => {
        message.success(res?.message || 'Saved.');
        setQuestionModal(null);
        refresh();
      },
      onError: showError,
    },
  );

  const { mutate: removeSection } = useMutation(deleteEvaluationSection, {
    onSuccess: (res) => {
      message.success(res?.message || 'Deleted.');
      refresh();
    },
    onError: showError,
  });

  const { mutate: removeQuestion } = useMutation(deleteEvaluationQuestion, {
    onSuccess: (res) => {
      message.success(res?.message || 'Deleted.');
      refresh();
    },
    onError: showError,
  });

  /** Moves an item one place up or down, then renumbers the list 1, 2, 3... */
  const move = async <T extends { id: number; sequence: number }>(
    items: T[],
    index: number,
    direction: -1 | 1,
    update: (id: number, sequence: number) => Promise<unknown>,
  ) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setIsMoving(true);
    try {
      await Promise.all(
        reordered
          .map((item, i) => ({ item, sequence: i + 1 }))
          .filter(({ item, sequence }) => item.sequence !== sequence)
          .map(({ item, sequence }) => update(item.id, sequence)),
      );
      await refresh();
    } catch (err) {
      message.error(errorMessage(err));
    } finally {
      setIsMoving(false);
    }
  };

  const openSectionModal = (section?: EvaluationSection) => {
    sectionForm.setFieldsValue({ title: section?.title ?? '' });
    setSectionModal({ section });
  };

  const openQuestionModal = (sectionId: number, question?: EvaluationQuestion) => {
    questionForm.setFieldsValue({
      sectionId,
      title: question?.title ?? '',
      description: question?.description ?? '',
      type: question?.type ?? 'RATING',
      maxScore: question?.type === 'TEXT' ? 5 : (question?.maxScore ?? 5),
    });
    setQuestionModal({ sectionId, question });
  };

  const iconButton = (
    title: string,
    icon: React.ReactNode,
    onClick: () => void,
    disabled = false,
  ) => (
    <Tooltip title={title}>
      <Button size="small" icon={icon} onClick={onClick} disabled={disabled || isMoving} />
    </Tooltip>
  );

  return (
    <div className="w-full bg-white">
      <div className="flex justify-between items-center gap-3 flex-wrap border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3 py-2">
        <div>
          <h1 className="text-[15px] font-bold leading-[25px] text-[#029385]">
            Evaluation Questions
          </h1>
          <div className="text-[12px] text-[#6E6E73]">
            Total:
            {' '}
            <span className="font-semibold text-[#2F2F2F]">{data?.maxTotal ?? 0}</span>
            {' '}
            marks. Changes apply to new evaluations; past evaluations keep the questions
            they were scored on.
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => router.push('/teacher-evaluations')}>Back to Evaluations</Button>
          <Button
            type="primary"
            className="!bg-[#029385]"
            icon={<PlusOutlined />}
            onClick={() => openSectionModal()}
          >
            Add Section
          </Button>
        </div>
      </div>

      <div className="p-3">
        <Spin spinning={isLoading || isFetching || isMoving}>
          {!sections.length && !isLoading && (
            <Empty description="No sections yet" className="py-10" />
          )}
          {sections.map((section, sectionIndex) => {
            const sectionMax = section.Questions
              .filter((q) => q.type !== 'TEXT')
              .reduce((sum, q) => sum + q.maxScore, 0);
            return (
              <div key={section.id} className="border border-solid border-[#E5E5EA] rounded-[10px] mb-3">
                <div className="flex justify-between items-center gap-2 flex-wrap px-3 py-2 bg-[#FAFAFA] rounded-t-[10px]">
                  <span className="font-semibold text-[14px]">
                    {sectionIndex + 1}
                    .
                    {' '}
                    {section.title}
                    <span className="ml-2 text-[12px] font-normal text-[#6E6E73]">
                      (
                      {sectionMax}
                      {' '}
                      marks)
                    </span>
                  </span>
                  <div className="flex gap-1">
                    {iconButton('Move up', <ArrowUpOutlined />, () => move(
                      sections,
                      sectionIndex,
                      -1,
                      (id, sequence) => updateEvaluationSection(id, { sequence }),
                    ), sectionIndex === 0)}
                    {iconButton('Move down', <ArrowDownOutlined />, () => move(
                      sections,
                      sectionIndex,
                      1,
                      (id, sequence) => updateEvaluationSection(id, { sequence }),
                    ), sectionIndex === sections.length - 1)}
                    {iconButton('Edit section', <EditOutlined />, () => openSectionModal(section))}
                    <Popconfirm
                      title="Delete this section and its questions?"
                      description="Past evaluations keep them."
                      okText="Delete"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => removeSection(section.id)}
                    >
                      <Tooltip title="Delete section">
                        <Button size="small" danger icon={<DeleteOutlined />} disabled={isMoving} />
                      </Tooltip>
                    </Popconfirm>
                    <Button
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => openQuestionModal(section.id)}
                    >
                      Question
                    </Button>
                  </div>
                </div>

                {!section.Questions.length && (
                  <div className="px-3 py-3 text-[13px] text-[#6E6E73] border-0 border-t border-solid border-[#F0F0F0]">
                    No questions in this section yet.
                  </div>
                )}
                {section.Questions.map((question, questionIndex) => (
                  <div
                    key={question.id}
                    className="flex justify-between items-center gap-3 px-3 py-2 border-0 border-t border-solid border-[#F0F0F0] tablet:flex-col tablet:items-start"
                  >
                    <div className="text-[13px]">
                      <span className="font-semibold">
                        {question.title}
                        :
                      </span>
                      {' '}
                      {question.description && (
                        <span className="text-[#6E6E73]">{question.description}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {question.type === 'TEXT' ? (
                        <Tooltip title="Answered in writing, no rating. Not part of the score.">
                          <Tag color="blue" className="!mr-1">Text feedback</Tag>
                        </Tooltip>
                      ) : (
                        <Tooltip title={`Rated out of ${question.maxScore} stars`}>
                          <span className="flex items-center gap-2 mr-1">
                            <Rate
                              disabled
                              count={question.maxScore}
                              value={question.maxScore}
                              style={{ fontSize: 12, color: '#F5A623' }}
                              className="whitespace-normal [&_.ant-rate-star]:!me-[2px]"
                            />
                            <span className="text-[13px] font-semibold text-[#029385]">
                              {question.maxScore}
                              {' '}
                              {question.maxScore === 1 ? 'star' : 'stars'}
                            </span>
                          </span>
                        </Tooltip>
                      )}
                      {iconButton('Move up', <ArrowUpOutlined />, () => move(
                        section.Questions,
                        questionIndex,
                        -1,
                        (id, sequence) => updateEvaluationQuestion(id, { sequence }),
                      ), questionIndex === 0)}
                      {iconButton('Move down', <ArrowDownOutlined />, () => move(
                        section.Questions,
                        questionIndex,
                        1,
                        (id, sequence) => updateEvaluationQuestion(id, { sequence }),
                      ), questionIndex === section.Questions.length - 1)}
                      {iconButton('Edit question', <EditOutlined />, () => openQuestionModal(section.id, question))}
                      <Popconfirm
                        title="Delete this question?"
                        description="Past evaluations keep it."
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => removeQuestion(question.id)}
                      >
                        <Tooltip title="Delete question">
                          <Button size="small" danger icon={<DeleteOutlined />} disabled={isMoving} />
                        </Tooltip>
                      </Popconfirm>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </Spin>
      </div>

      <Modal
        open={!!sectionModal}
        title={sectionModal?.section ? 'Edit Section' : 'Add Section'}
        okText="Save"
        okButtonProps={{ className: '!bg-[#029385]', loading: isSavingSection }}
        onOk={() => sectionForm.submit()}
        onCancel={() => setSectionModal(null)}
        destroyOnClose
      >
        <Form form={sectionForm} layout="vertical" onFinish={saveSection} preserve={false}>
          <Form.Item
            name="title"
            label="Section title"
            rules={[{ required: true, whitespace: true, message: 'Please enter a title' }]}
          >
            <Input maxLength={200} placeholder="e.g. Tajweed & Recitation Mastery" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={!!questionModal}
        title={questionModal?.question ? 'Edit Question' : 'Add Question'}
        okText="Save"
        okButtonProps={{ className: '!bg-[#029385]', loading: isSavingQuestion }}
        onOk={() => questionForm.submit()}
        onCancel={() => setQuestionModal(null)}
        destroyOnClose
      >
        <Form form={questionForm} layout="vertical" onFinish={saveQuestion} preserve={false}>
          <Form.Item name="sectionId" label="Section" rules={[{ required: true }]}>
            <Select options={sections.map((s) => ({ value: s.id, label: s.title }))} />
          </Form.Item>
          <Form.Item
            name="title"
            label="Question"
            rules={[{ required: true, whitespace: true, message: 'Please enter the question' }]}
          >
            <Input maxLength={200} placeholder="e.g. Fluency" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <TextArea
              rows={2}
              maxLength={1000}
              placeholder="e.g. Smooth recitation without hesitation or errors."
            />
          </Form.Item>
          <Form.Item name="type" label="Answer type">
            <Radio.Group
              options={[
                { value: 'RATING', label: 'Star rating' },
                { value: 'TEXT', label: 'Text feedback (no rating)' },
              ]}
            />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prev, next) => prev.type !== next.type}>
            {({ getFieldValue }) => (getFieldValue('type') === 'TEXT' ? (
              <div className="-mt-2 mb-2 text-[12px] text-[#6E6E73]">
                The evaluator writes feedback for this question. It has no stars and is not
                part of the score.
              </div>
            ) : (
              <Form.Item
                name="maxScore"
                label="Number of stars"
                extra={`Rated from 1 star up to this many stars (max ${maxQuestionScore}).`}
                rules={[{ required: true, message: 'Please enter the number of stars' }]}
              >
                <InputNumber min={1} max={maxQuestionScore} precision={0} className="w-[140px]" />
              </Form.Item>
            ))}
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prev, next) => (
              prev.maxScore !== next.maxScore || prev.type !== next.type
            )}
          >
            {({ getFieldValue }) => {
              if (getFieldValue('type') === 'TEXT') return null;
              const stars = Math.min(Number(getFieldValue('maxScore')) || 0, maxQuestionScore);
              return stars > 0 ? (
                <div className="-mt-2 mb-2">
                  <div className="text-[12px] text-[#6E6E73] mb-1">Preview</div>
                  <Rate
                    disabled
                    count={stars}
                    value={0}
                    style={{ fontSize: 18 }}
                    className="whitespace-normal"
                  />
                </div>
              ) : null;
            }}
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default EvaluationQuestions;

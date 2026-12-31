/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
import React, { useEffect, useMemo, useState } from 'react';
import {
 Button, DatePicker, Input, Modal, Select, Spin, message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import { DayjsType as Dayjs } from '../../store/teacherStore.interface';
import {
  EvaluationAnswer,
  TeacherEvaluation,
  createTeacherEvaluation,
  getEvaluationClassOptions,
  getEvaluationQuestions,
  updateTeacherEvaluation,
} from '../../services/teacherEvaluation';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import StarRating from './StarRating';
import {
  // FIVE_POINT_SCALE,
  evaluationMonth,
  groupAnswers,
  isTextAnswer,
  scoreColor,
  sectionsToAnswers,
  userDisplayName,
} from './evaluationUtils';

const { TextArea } = Input;
const BACKLOG_MONTHS = 3;

// course picker values: "course-<id>" or "mushaf-<id>"
const courseValue = (type: 'COURSE' | 'MUSHAF', id: number) => `${type === 'MUSHAF' ? 'mushaf' : 'course'}-${id}`;
const pickedIds = (values: string[], prefix: 'course' | 'mushaf') => values
    .filter((value) => value.startsWith(`${prefix}-`))
    .map((value) => Number(value.slice(prefix.length + 1)));

interface TeacherEvaluationFormProps {
  open: boolean;
  // amending an existing evaluation; otherwise a new one
  evaluation?: TeacherEvaluation | null;
  // a new evaluation for this teacher (e.g. the one selected in the list's filter)
  defaultTeacher?: { userId: number; teacherId?: number | null; name: string } | null;
  onClose: () => void;
  onSaved: (evaluation: TeacherEvaluation) => void;
}

// the shared TeacherSelect, sized and bordered like the antd fields beside it
const TEACHER_SELECT_CLASS = [
  '!p-0 !h-[40px] rounded-[8px] border-[#d9d9d9] hover:border-[#F1AB16]',
  '[&_.ant-select-selector]:!h-[38px] [&_.ant-select-selector]:!items-center',
  '[&_.ant-select-selector]:!px-[11px] [&_.ant-select-selector]:!text-[16px]',
  '[&_.ant-select-selection-placeholder]:!text-[16px] [&_.ant-select-selection-item]:!text-[16px]',
].join(' ');

// the header fields: an even 2-column grid, selected values in the same dark text
const FIELDS_CLASS = [
  'grid grid-cols-2 gap-x-4 gap-y-3 tablet:grid-cols-1 mb-4 p-4',
  'rounded-[10px] border border-solid border-[#E5E5EA] bg-[#FAFAFA]',
  '[&_.ant-select-selection-item]:!text-[rgba(0,0,0,0.88)]',
].join(' ');

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[6px] min-w-0">
      <span className="text-[13px] font-medium text-[#2F2F2F]">
        {label}
        <span className="text-[#D92D20] ml-[2px]">*</span>
      </span>
      {children}
    </div>
  );
}

function TeacherEvaluationForm({
  open,
  evaluation,
  defaultTeacher,
  onClose,
  onSaved,
}: TeacherEvaluationFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!evaluation;

  const [teacherId, setTeacherId] = useState<number | null>(null);
  const [teacherName, setTeacherName] = useState<string>('');
  const [teacherUserId, setTeacherUserId] = useState<number | null>(null);
  const [month, setMonth] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [pickedCourses, setPickedCourses] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<number, number>>({});
  // written feedback of the text questions
  const [texts, setTexts] = useState<Record<number, string>>({});
  const [keyStrength, setKeyStrength] = useState('');
  const [areaForImprovement, setAreaForImprovement] = useState('');
  const [showMissing, setShowMissing] = useState(false);

  // a new evaluation is scored on the current questions
  const { data: questionData, isLoading: isLoadingQuestions } = useQuery(
    ['evaluation-questions'],
    getEvaluationQuestions,
    { enabled: open && !isEdit, refetchOnWindowFocus: false },
  );
  const backlogMonths = questionData?.backlogMonths ?? BACKLOG_MONTHS;

  // amending keeps the questions it was scored on
  const questions: EvaluationAnswer[] = useMemo(
    () => (isEdit ? evaluation!.answers : sectionsToAnswers(questionData?.sections ?? [])),
    [isEdit, evaluation, questionData],
  );
  const sections = useMemo(() => groupAnswers(questions), [questions]);

  // subjects, and the courses of the selected subject, once a teacher is chosen
  const { data: classOptions, isLoading: isLoadingClass } = useQuery(
    ['evaluation-class-options', teacherUserId],
    () => getEvaluationClassOptions(teacherUserId),
    { enabled: open && !!teacherUserId, refetchOnWindowFocus: false },
  );

  // a new evaluation starts on the default subject (Quran)
  useEffect(() => {
    if (open && !subjectId && classOptions?.defaultSubjectId) {
      setSubjectId(classOptions.defaultSubjectId);
    }
  }, [open, subjectId, classOptions]);

  const courseOptions = useMemo(() => {
    const ofSubject = (classOptions?.courses ?? []).filter((c) => c.subjectId === subjectId);
    const toOption = (course: { id: number; title: string }) => ({
      label: course.title,
      value: courseValue('COURSE', course.id),
    });
    // courses this evaluation already has but no longer offered (deleted or moved)
    const kept = (evaluation?.courses ?? [])
      .filter((c) => c.type === 'COURSE' && evaluation?.subjectId === subjectId)
      .filter((c) => !ofSubject.some((course) => course.id === c.id))
      .map(toOption);
    const groups = [
      { label: "Teacher's courses", options: ofSubject.filter((c) => c.assigned).map(toOption) },
      {
        label: 'Other courses',
        options: [...ofSubject.filter((c) => !c.assigned).map(toOption), ...kept],
      },
      // the teacher's assigned Mushaf, if any, whatever the subject
      {
        label: 'Mushaf',
        options: (classOptions?.mushafs ?? []).map((mushaf) => ({
          label: mushaf.title,
          value: courseValue('MUSHAF', mushaf.id),
        })),
      },
    ];
    return groups.filter((group) => group.options.length);
  }, [classOptions, subjectId, evaluation]);

  const subjectOptions = (classOptions?.subjects ?? []).map((subject) => ({
    label: subject.title,
    value: subject.id,
  }));

  const changeSubject = (value: number) => {
    setSubjectId(value);
    // courses belong to a subject; the Mushaf stays
    setPickedCourses((prev) => prev.filter((picked) => picked.startsWith('mushaf-')));
  };

  // fill the form each time it opens
  useEffect(() => {
    if (!open) return;
    setShowMissing(false);
    if (evaluation) {
      setTeacherId(null);
      setTeacherName(userDisplayName(evaluation.Teacher));
      setTeacherUserId(evaluation.teacherUserId);
      setMonth(dayjs(evaluationMonth(evaluation.month).format('YYYY-MM-01')));
      setSubjectId(evaluation.subjectId ?? null);
      setPickedCourses((evaluation.courses ?? []).map((c) => courseValue(c.type, c.id)));
      setScores(Object.fromEntries(
        evaluation.answers.filter((a) => !isTextAnswer(a)).map((a) => [a.questionId, a.score]),
      ));
      setTexts(Object.fromEntries(
        evaluation.answers.filter(isTextAnswer).map((a) => [a.questionId, a.text || '']),
      ));
      setKeyStrength(evaluation.keyStrength || '');
      setAreaForImprovement(evaluation.areaForImprovement || '');
    } else {
      setTeacherId(defaultTeacher?.teacherId ?? null);
      setTeacherName(defaultTeacher?.name ?? '');
      setTeacherUserId(defaultTeacher?.userId ?? null);
      setMonth(dayjs().startOf('month'));
      setSubjectId(null);
      setPickedCourses([]);
      setScores({});
      setTexts({});
      setKeyStrength('');
      setAreaForImprovement('');
    }
  }, [open, evaluation, defaultTeacher]);

  const setScore = (questionId: number, value: number) => {
    setScores((prev) => ({ ...prev, [questionId]: value }));
  };

  const isScored = (q: EvaluationAnswer) => {
    const value = scores[q.questionId];
    return Number.isInteger(value) && value >= 1 && value <= q.maxScore;
  };
  // text questions need no rating (their feedback is optional) and have no score
  const ratedQuestions = questions.filter((q) => !isTextAnswer(q));
  const missing = ratedQuestions.filter((q) => !isScored(q));
  const maxTotal = ratedQuestions.reduce((sum, q) => sum + q.maxScore, 0);
  const total = ratedQuestions.reduce((sum, q) => sum + (isScored(q) ? scores[q.questionId] : 0), 0);
  // const hasFivePointQuestions = questions.some((q) => q.maxScore === 5);

  // the current month and the backlog months before it
  const earliestMonth = dayjs().startOf('month').subtract(backlogMonths, 'month');
  const latestMonth = dayjs().startOf('month');
  const isMonthDisabled = (current: Dayjs) => {
    const value = current.startOf('month');
    // amending: the evaluation's own month stays selectable even if it is now closed
    if (
      evaluation
      && value.isSame(dayjs(evaluationMonth(evaluation.month).format('YYYY-MM-01')), 'month')
    ) {
      return false;
    }
    return value.isBefore(earliestMonth) || value.isAfter(latestMonth);
  };

  const { mutate: save, isLoading: isSaving } = useMutation(
    () => {
      const payload = {
        month: month!.format('YYYY-MM'),
        subjectId: subjectId!,
        courseIds: pickedIds(pickedCourses, 'course'),
        mushafIds: pickedIds(pickedCourses, 'mushaf'),
        // only the rated questions' scores
        scores: Object.fromEntries(
          ratedQuestions.map((q) => [q.questionId, scores[q.questionId]]),
        ),
        texts: Object.fromEntries(
          questions.filter(isTextAnswer).map((q) => [q.questionId, texts[q.questionId]?.trim() || null]),
        ),
        keyStrength: keyStrength.trim() || null,
        areaForImprovement: areaForImprovement.trim() || null,
      };
      return isEdit
        ? updateTeacherEvaluation(evaluation!.id, payload)
        : createTeacherEvaluation({ ...payload, teacherUserId: teacherUserId! });
    },
    {
      onSuccess: (res) => {
        message.success(isEdit ? 'Evaluation updated.' : 'Evaluation submitted.');
        queryClient.invalidateQueries(['teacher-evaluations']);
        queryClient.invalidateQueries(['teacher-evaluation']);
        onSaved(res?.evaluation);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Could not save the evaluation.');
      },
    },
  );

  const handleSubmit = () => {
    if (!teacherUserId) {
      message.error('Please select a teacher.');
      return;
    }
    if (!month) {
      message.error('Please select the month.');
      return;
    }
    if (!subjectId) {
      message.error('Please select a subject.');
      return;
    }
    if (!pickedCourses.length) {
      message.error('Please select at least one course.');
      return;
    }
    if (!questions.length) {
      message.error('No evaluation questions have been set up yet.');
      return;
    }
    if (missing.length) {
      setShowMissing(true);
      message.error(`Please rate every question (${missing.length} left).`);
      return;
    }
    save();
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={820}
      destroyOnClose
      maskClosable={false}
      title={(
        <span className="text-[18px] font-semibold text-[#F1AB16]">
          {isEdit ? 'Amend Monthly Evaluation' : 'New Monthly Evaluation'}
        </span>
      )}
      footer={(
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="text-[15px] font-semibold">
            {maxTotal > 0 && (
              <>
                Total Score:
                {' '}
                <span style={{ color: scoreColor(total, maxTotal) }}>
                  {total}
                  {' '}
                  /
                  {maxTotal}
                </span>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button
              type="primary"
              className="!bg-[#F1AB16]"
              loading={isSaving}
              disabled={!questions.length}
              onClick={handleSubmit}
            >
              {isEdit ? 'Save Changes' : 'Submit Evaluation'}
            </Button>
          </div>
        </div>
      )}
    >
      <Spin spinning={!isEdit && isLoadingQuestions}>
        <div className="max-h-[68vh] overflow-y-auto pr-2">
          <div className={FIELDS_CLASS}>
            <Field label="Teacher">
              {isEdit ? (
                <Input size="large" value={teacherName} disabled />
              ) : (
                <TeacherSelect
                  teacherId={teacherId}
                  setTeacherId={(value) => setTeacherId(value ?? null)}
                  teacherName={teacherName}
                  setTeacherName={(value) => setTeacherName(value ?? '')}
                  setUserId={(value) => setTeacherUserId(value ? Number(value) : null)}
                  autoSelectFirst={false}
                  className={TEACHER_SELECT_CLASS}
                />
              )}
            </Field>
            <Field label="Month">
              <DatePicker
                picker="month"
                size="large"
                className="w-full"
                format="MMMM YYYY"
                allowClear={false}
                value={month}
                onChange={(value) => setMonth(value ? value.startOf('month') : null)}
                disabledDate={isMonthDisabled}
              />
            </Field>
            <Field label="Subject">
              <Select
                size="large"
                className="w-full"
                placeholder={teacherUserId ? 'Select subject' : 'Select a teacher first'}
                disabled={!teacherUserId}
                loading={isLoadingClass}
                value={subjectId ?? undefined}
                onChange={changeSubject}
                showSearch
                optionFilterProp="label"
                options={subjectOptions}
              />
            </Field>
            <Field label="Course">
              <Select
                mode="multiple"
                size="large"
                className="w-full"
                maxTagCount="responsive"
                placeholder={teacherUserId ? 'Select courses' : 'Select a teacher first'}
                disabled={!teacherUserId || !subjectId}
                loading={isLoadingClass}
                value={pickedCourses}
                onChange={setPickedCourses}
                optionFilterProp="label"
                options={courseOptions}
                notFoundContent="No courses in this subject"
              />
            </Field>
          </div>

          {/* {hasFivePointQuestions && (
            <div className="rounded-[10px] bg-[#F4FBFA] px-3 py-2 mb-4 text-[12px] text-[#555]">
              <span className="font-semibold text-[#2F2F2F]">Rating Scale (5-star questions): </span>
              {FIVE_POINT_SCALE.map((s) => `${s.value}: ${s.label}`).join('   ·   ')}
            </div>
          )} */}

          {!questions.length && !isLoadingQuestions && (
            <div className="text-center text-[#6E6E73] py-8">
              No evaluation questions have been set up yet.
            </div>
          )}

          {sections.map((section, index) => {
            const score = section.answers.reduce(
              (sum, q) => sum + (isScored(q) ? scores[q.questionId] : 0),
              0,
            );
            return (
              <div
                key={section.sectionId}
                className="border border-solid border-[#E5E5EA] rounded-[10px] mb-3"
              >
                <div className="flex justify-between items-center px-3 py-2 bg-[#FAFAFA] rounded-t-[10px]">
                  <span className="font-semibold text-[14px]">
                    {index + 1}
                    .
                    {section.title}
                  </span>
                  {section.maxScore > 0 && (
                    <span
                      className="font-semibold text-[13px]"
                      style={{ color: scoreColor(score, section.maxScore) }}
                    >
                      {score}
                      {' '}
                      /
                      {section.maxScore}
                    </span>
                  )}
                </div>
                {section.answers.map((question) => (isTextAnswer(question) ? (
                  <div
                    key={question.questionId}
                    className="px-3 py-2 border-0 border-t border-solid border-[#F0F0F0]"
                  >
                    <div className="text-[13px] mb-1">
                      <span className="font-semibold">
                        {question.title}
                        :
                      </span>
                      {' '}
                      {question.description && (
                        <span className="text-[#6E6E73]">{question.description}</span>
                      )}
                    </div>
                    <TextArea
                      rows={2}
                      maxLength={2000}
                      placeholder="Write your feedback"
                      value={texts[question.questionId] ?? ''}
                      onChange={(e) => setTexts((prev) => ({ ...prev, [question.questionId]: e.target.value }))}
                    />
                  </div>
                ) : (
                  <div
                    key={question.questionId}
                    className={`flex justify-between items-center gap-3 px-3 py-2 border-0 border-t border-solid border-[#F0F0F0] tablet:flex-col tablet:items-start ${showMissing && !isScored(question) ? 'bg-[#FEF3F2]' : ''}`}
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
                    <StarRating
                      count={question.maxScore}
                      value={scores[question.questionId]}
                      onChange={(value) => setScore(question.questionId, value)}
                    />
                  </div>
                )))}
              </div>
            );
          })}

          <div className="mt-4">
            <div className="text-[13px] font-medium mb-1">Key Strength</div>
            <TextArea
              rows={2}
              maxLength={2000}
              value={keyStrength}
              onChange={(e) => setKeyStrength(e.target.value)}
            />
          </div>
          <div className="mt-3">
            <div className="text-[13px] font-medium mb-1">Area for Improvement</div>
            <TextArea
              rows={2}
              maxLength={2000}
              value={areaForImprovement}
              onChange={(e) => setAreaForImprovement(e.target.value)}
            />
          </div>
        </div>
      </Spin>
    </Modal>
  );
}

export default TeacherEvaluationForm;

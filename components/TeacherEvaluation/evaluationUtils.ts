import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  EvaluationAnswer,
  EvaluationSection,
  EvaluationUser,
} from '../../services/teacherEvaluation';

dayjs.extend(utc);

/** Roles that create, amend and download evaluations and manage the questions. */
export const EVALUATION_STAFF_ROLES = ['ADMIN', 'LMS_MANAGER', 'HR'];

/** Labels for questions scored out of 5, as on the client's evaluation form. */
export const FIVE_POINT_SCALE = [
  { value: 1, label: 'Poor (Needs Urgent Action)' },
  { value: 2, label: 'Below Average' },
  { value: 3, label: 'Satisfactory' },
  { value: 4, label: 'Very Good' },
  { value: 5, label: 'Exceptional' },
];

/** The label of a score, for questions out of 5 only. */
export const scoreLabel = (score: number | undefined, maxScore: number) => {
  if (maxScore !== 5 || !score) return undefined;
  return FIVE_POINT_SCALE.find((s) => s.value === score)?.label;
};

/** A text-feedback question: answered in writing, no stars, not part of the score. */
export const isTextAnswer = (answer: { type?: string }) => answer.type === 'TEXT';

export const userDisplayName = (user?: EvaluationUser | null) => {
  if (!user) return '--';
  const person = user.Teacher || user.Admin || user.LmsManager || user.Hr;
  const name = `${person?.firstName ?? ''} ${person?.lastName ?? ''}`.replace(/\s+/g, ' ').trim();
  return name || user.username || '--';
};

/** The evaluated month: stored as its first day (UTC). */
export const evaluationMonth = (month: string) => dayjs.utc(month);

export const formatEvaluationMonth = (month: string) => evaluationMonth(month).format('MMMM YYYY');

/** Score colour: red for poor, amber for middling, green for good. */
export const scoreColor = (score: number, max: number) => {
  const ratio = max ? score / max : 0;
  if (ratio < 0.5) return '#D92D20';
  if (ratio < 0.75) return '#DC8A00';
  return '#067460';
};

/** Amended after it was first saved (createdAt and updatedAt differ by a few ms on create). */
export const wasAmended = (evaluation: { createdAt: string; updatedAt: string }) => {
  const seconds = dayjs(evaluation.updatedAt).diff(dayjs(evaluation.createdAt), 'second');
  return seconds > 5;
};

export interface AnswerSection {
  sectionId: number;
  title: string;
  answers: EvaluationAnswer[];
  score: number;
  maxScore: number;
}

/** An evaluation's answers grouped back into their sections, in order. */
export const groupAnswers = (answers: EvaluationAnswer[] = []): AnswerSection[] => {
  const sections: AnswerSection[] = [];
  answers.forEach((answer) => {
    let section = sections.find((s) => s.sectionId === answer.sectionId);
    if (!section) {
      section = {
        sectionId: answer.sectionId,
        title: answer.sectionTitle,
        answers: [],
        score: 0,
        maxScore: 0,
      };
      sections.push(section);
    }
    section.answers.push(answer);
    if (!isTextAnswer(answer)) {
      section.score += Number(answer.score) || 0;
      section.maxScore += answer.maxScore;
    }
  });
  return sections;
};

/** The current questions in the same shape, for a new evaluation (scores left empty). */
export const sectionsToAnswers = (sections: EvaluationSection[]): EvaluationAnswer[] => (
  sections.flatMap((section) => section.Questions.map((question) => ({
    questionId: question.id,
    sectionId: section.id,
    sectionTitle: section.title,
    title: question.title,
    description: question.description,
    type: question.type,
    maxScore: question.maxScore,
    score: 0,
    text: null,
  }))));

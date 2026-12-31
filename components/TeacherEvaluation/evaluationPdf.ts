import dayjs from 'dayjs';
import { TeacherEvaluation } from '../../services/teacherEvaluation';
import {
  FIVE_POINT_SCALE,
  formatEvaluationMonth,
  groupAnswers,
  isTextAnswer,
  userDisplayName,
  wasAmended,
} from './evaluationUtils';

const BRAND: [number, number, number] = [241, 171, 22];
const TEXT: [number, number, number] = [47, 47, 47];
const MUTED: [number, number, number] = [110, 110, 115];
const STAR_FILLED: [number, number, number] = [245, 166, 35];
const STAR_EMPTY: [number, number, number] = [205, 205, 210];
const STAR_RADIUS = 4.6;
const STAR_STEP = 11;
const SCORE_TEXT_WIDTH = 42;

/**
 * The PDF's built-in font only has Latin-1 characters plus a few Windows-1252
 * ones (bullet, dashes, curly quotes, ellipsis, euro). Anything else (such as
 * the ✅ in some course names) breaks the line's spacing, so it is left out.
 */
const pdfSafe = (text: string) => text
  // the character and the space before it ("Qaida ✅, ..." -> "Qaida, ...")
  .replace(/ ?[^\n\x20-\x7E\xA0-\xFF\u2022\u2013\u2014\u2018\u2019\u201C\u201D\u2026\u20AC]+/g, '')
  .trim();

/** The 10 corners of a five-pointed star, as moves from its top point. */
const starPath = (radius: number) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    return [r * Math.cos(angle), r * Math.sin(angle)];
  });
  return {
    start: points[0],
    moves: points.slice(1).map((point, i) => [
      point[0] - points[i][0],
      point[1] - points[i][1],
    ]),
  };
};

/**
 * Builds and downloads the evaluation as a PDF laid out like the client's
 * "Quran Teacher Monthly Evaluation" form, with the questions it was scored on.
 */
const downloadEvaluationPdf = async (evaluation: TeacherEvaluation) => {
  // loaded on click only: jsPDF needs the browser
  const { jsPDF: JsPDF } = await import('jspdf');
  const doc = new JsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (height: number) => {
    if (y + height > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const write = (
    text: string,
    {
      size = 10,
      bold = false,
      color = TEXT,
      x = margin,
      width = contentWidth,
      gap = 4,
    }: {
      size?: number;
      bold?: boolean;
      color?: [number, number, number];
      x?: number;
      width?: number;
      gap?: number;
    } = {},
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines: string[] = doc.splitTextToSize(pdfSafe(text) || '--', width);
    const lineHeight = size * 1.3;
    ensureSpace(lines.length * lineHeight);
    doc.text(lines, x, y + size);
    y += lines.length * lineHeight + gap;
  };

  const heading = { bold: true, color: BRAND };
  const teacherName = userDisplayName(evaluation.Teacher);
  const month = formatEvaluationMonth(evaluation.month);
  const sections = groupAnswers(evaluation.answers);

  const star = starPath(STAR_RADIUS);
  /** Draws `count` stars ending at the right margin, the first `score` filled. */
  const drawStars = (score: number, count: number, top: number) => {
    const cy = top + 6;
    const left = pageWidth - margin - SCORE_TEXT_WIDTH - count * STAR_STEP;
    for (let i = 0; i < count; i += 1) {
      const cx = left + i * STAR_STEP + STAR_RADIUS;
      const color = i < score ? STAR_FILLED : STAR_EMPTY;
      doc.setFillColor(...color);
      doc.lines(star.moves, cx + star.start[0], cy + star.start[1], [1, 1], 'F', true);
    }
  };

  write('Quran Teacher Monthly Evaluation', { ...heading, size: 20, gap: 10 });
  write(
    `Teacher: ${teacherName}   |   Level/Class: ${evaluation.levelClass || '--'}   |   Month: ${month}`,
    { size: 11, bold: true, gap: 10 },
  );

  // the 1-5 labels, when some questions are scored out of 5
  if (evaluation.answers.some((answer) => answer.maxScore === 5)) {
    write('Rating Scale (5-star questions):', { size: 11, bold: true, gap: 2 });
    write(FIVE_POINT_SCALE.map((s) => `${s.value}: ${s.label}`).join('     '), {
      size: 9,
      color: MUTED,
      gap: 14,
    });
  }

  sections.forEach((section, index) => {
    ensureSpace(60);
    write(`${index + 1}. ${section.title}`, { ...heading, size: 13, gap: 6 });

    section.answers.forEach((answer) => {
      // text feedback: the question, then the written answer (no stars)
      if (isTextAnswer(answer)) {
        ensureSpace(30);
        write(`•  ${answer.title}:`, { bold: true, gap: 0 });
        if (answer.description) {
          write(answer.description, {
            x: margin + 12,
            width: contentWidth - 12,
            color: MUTED,
            gap: 2,
          });
        }
        write(answer.text || '--', { x: margin + 12, width: contentWidth - 12, gap: 8 });
        return;
      }
      const scoreText = `${answer.score} / ${answer.maxScore}`;
      const scoreWidth = SCORE_TEXT_WIDTH + answer.maxScore * STAR_STEP;
      ensureSpace(30);
      const top = y;
      drawStars(answer.score, answer.maxScore, top);
      write(`•  ${answer.title}:`, { bold: true, width: contentWidth - scoreWidth - 20, gap: 0 });
      if (answer.description) {
        write(answer.description, {
          x: margin + 12,
          width: contentWidth - scoreWidth - 32,
          color: MUTED,
          gap: 6,
        });
      } else {
        y += 6;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...TEXT);
      doc.text(scoreText, pageWidth - margin, top + 10, { align: 'right' });
    });

    if (section.maxScore > 0) {
      write(`Score: ${section.score} / ${section.maxScore}`, { size: 11, bold: true, gap: 12 });
    } else {
      y += 6;
    }
  });

  ensureSpace(90);
  doc.setDrawColor(...BRAND);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;
  write('Final Summary', { ...heading, size: 13, gap: 6 });
  if (evaluation.maxTotal > 0) {
    write(`Total Score: ${evaluation.totalScore} / ${evaluation.maxTotal}`, {
      size: 11,
      bold: true,
      gap: 8,
    });
  }
  write('Key Strength:', { size: 11, bold: true, gap: 2 });
  write(evaluation.keyStrength || '--', { gap: 8 });
  write('Area for Improvement:', { size: 11, bold: true, gap: 2 });
  write(evaluation.areaForImprovement || '--', { gap: 14 });

  const evaluatedOn = dayjs(evaluation.createdAt).format('DD MMM YYYY');
  const amendedOn = wasAmended(evaluation)
    ? `  (last updated ${dayjs(evaluation.updatedAt).format('DD MMM YYYY')})`
    : '';
  write(`Evaluated by ${userDisplayName(evaluation.CreatedBy)} on ${evaluatedOn}${amendedOn}`, {
    size: 9,
    color: MUTED,
  });

  const fileName = `${teacherName} - ${month} Evaluation.pdf`.replace(/[\\/:*?"<>|]/g, '');
  doc.save(fileName);
};

export default downloadEvaluationPdf;

import { AttendanceStatus, ClassType } from './attendanceReport.interface';
import slotColors from '../../utils/slotTypeColors';

interface TagColor {
  color: string;
  borderColor: string;
  backgroundColor: string;
}

function buildTagColor(hex: string): TagColor {
  return {
    color: hex,
    borderColor: hex,
    backgroundColor: `${hex}1A`,
  };
}

export const classTypeColors: Record<ClassType, TagColor> = {
  COVER_UP: buildTagColor(slotColors.COVER_UP),
  DEMO: buildTagColor(slotColors.DEMO),
  REGULAR: buildTagColor(slotColors.REGULAR),
  STUDENT_ON_LEAVE: buildTagColor(slotColors.STUDENT_ON_LEAVE),
};

export const attendanceStatusColors: Record<AttendanceStatus, TagColor> = {
  PRESENT: buildTagColor('#13B23B'),
  ABSENT: buildTagColor('#FF383C'),
  LATE: buildTagColor('#F79029'),
  PENDING: buildTagColor('#595959'),
  RESHEDULED: buildTagColor('#722ED1'),
};

export default attendanceStatusColors;

const slotColors = {
  REGULAR: '#cc7429',
  DEMO: '#29cc39',
  COVER_UP: '#005C53',
  'USER CREATED': '#0755ba',
  TRAINING: '#D6D58E',
  INTERVIEW: '#0FC2C0',
  MEETING: '#A6BC09',
  TEACHER_ON_LEAVE: '#A60303',
  STUDENT_ON_LEAVE: '#506266',
  BREAK: '#590202',
  RAMADAN_BREAK: '#AEB877',
  LEAVE: '#260101',
  NOT_AVAILABLE: '#7d8fb3ba',
  DEFAULT: '#000',
  DELETED: '#FF0000',
} as const;

export default slotColors;
export const STATUS_META = {
  COMPLETE: { label: 'Complete', color: '#029385' },
  STUDENT_NO_SHOW: { label: 'Student No Show', color: '#FF6633' },
  TEACHER_NO_SHOW: { label: 'Teacher No Show', color: '#FFCC00' },
  UNAVAILABLE: { label: 'Unavailable', color: '#FF9500' },
  INCOMPLETE: { label: 'Incomplete', color: '#00C7BE' },
  DEMO: { label: 'Demo', color: '#29cc39' },
  COVER_UP: { label: 'Coverup', color: '#005C53' },
};

export const statusColors = {
  SCHEDULED: '#0755ba',
  COMPLETE: '#D363FF',
  STUDENT_NO_SHOW: '#506266',
  TEACHER_NO_SHOW: '#A60303',
  INCOMPLETE: '#F28705',
  UNAVAILABLE: '#45214A',
  DEFAULT: '#000',
} as const;

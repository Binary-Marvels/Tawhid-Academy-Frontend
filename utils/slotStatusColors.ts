const statusColors = {
  SCHEDULED: {
    borderColor: '#0755ba',
    statusBackgroundColor: '#0755ba1A',
  },
  COMPLETE: {
    borderColor: '#D363FF',
    statusBackgroundColor: '#D363FF1A',
  },
  STUDENT_NO_SHOW: {
    borderColor: '#506266',
    statusBackgroundColor: '#5062661A',
  },
  TEACHER_NO_SHOW: {
    borderColor: '#A60303',
    statusBackgroundColor: '#A603031A',
  },
  INCOMPLETE: {
    borderColor: '#F28705',
    statusBackgroundColor: '#F287051A',
  },
  UNAVAILABLE: {
    borderColor: '#45214A',
    statusBackgroundColor: '#45214A1A',
  },
  RAMADAN_BREAK: {
    borderColor: '#AEB877',
    statusBackgroundColor: '#45214A1A',
  },
  RAMADAN_OFF: {
    borderColor: '#F22E52',
    statusBackgroundColor: '#fbc1cc',
  },
  FREE: {
    borderColor: 'rgb(250, 250, 250)',
    statusBackgroundColor: 'rgba(250, 250, 250,0.05)',
  },
} as const;

export default statusColors;

export const getBgColorEmailLog = (text: string) => {
  switch (text) {
    case 'SENT':
      return '#AF52DE';
    case 'FAILED':
      return '#FF9500';
    case 'PENDING':
      return '#00C7BE';
    default:
      return '#029385';
  }
};

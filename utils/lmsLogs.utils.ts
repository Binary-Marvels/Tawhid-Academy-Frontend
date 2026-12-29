const getLmsRoleBgColor = (role: string): string => {
  switch (role) {
    case 'ADMIN':
      return 'bg-[#AF52DE]';
    case 'SCHEDULER':
      return 'bg-[#00C7BE]';
    case 'MAIN_SCHEDULER':
      return 'bg-[#FF9500]';
    case 'HR':
      return 'bg-[#FF6633]';
    case 'AGENT':
      return 'bg-[#029385]';
    case 'TEACHER':
      return 'bg-[#0755ba]';
    default:
      return 'bg-gray-400';
  }
};

export default getLmsRoleBgColor;

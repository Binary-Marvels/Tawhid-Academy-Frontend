const getAssessmentCardStyle = (rating: number) => {
  if (rating === 0) return { backgroundColor: '#E5E7EB66', borderColor: '#8E8E93' };
  if (rating === 1) return { backgroundColor: '#FF3B3026', borderColor: '#FF3B30' };
  if (rating === 2) return { backgroundColor: '#FFC70026', borderColor: '#FFC700' };
  if (rating === 3) return { backgroundColor: '#45A6CC26', borderColor: '#45A6CC' };
  if (rating === 4) return { backgroundColor: '#00C7BE26', borderColor: '#00C7BE' };
  if (rating === 5) return { backgroundColor: '#00D20026', borderColor: '#00D200' };
  return {};
};

export default getAssessmentCardStyle;

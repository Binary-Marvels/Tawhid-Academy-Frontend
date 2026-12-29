import React from 'react';
import StudentQuizHeader from './StudentQuizHeader';
import StudentQuizTable from './StudentQuizTable';

function StudentQuiz() {
  return (
    <div className="bg-white p-4 flex flex-col gap-4">
      <StudentQuizHeader />
      <StudentQuizTable />
    </div>
  );
}

export default StudentQuiz;

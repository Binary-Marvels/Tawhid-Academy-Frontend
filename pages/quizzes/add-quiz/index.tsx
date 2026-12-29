import React from 'react';
import Layout from '../../../components/Shared/Layout/Layout';
import AddQuizForm from '../../../components/Quiz/AddQuiz/AddQuizForm';
import LmsFormHeader from '../../../components/Shared/LmsFormHeader/LmsFormHeader';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

export default function Quizzes() {
  return (
    <Layout>
      <div className="w-full  relative overflow-y-hidden rounded-br-lg rounded-bl-lg">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        {/* Header with Select Dropdown */}
        <LmsFormHeader title="Quiz Information" />

        {/* Content */}
        <div className="w-full bg-white overflow-y-auto h-[calc(100vh-220px)] pb-2 rounded-bl-[20px] rounded-br-[20px]">
          <AddQuizForm />
        </div>
      </div>
    </Layout>
  );
}

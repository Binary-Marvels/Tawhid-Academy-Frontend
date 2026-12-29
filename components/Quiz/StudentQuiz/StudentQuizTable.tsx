/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-nested-ternary */
import React, { useEffect } from 'react';
import { Tabs, Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import useQuizStore from '../../../store/quizStore';
import AllQuizzes from './AllQuizzes';
import CompletedQuizzes from './CompletedQuizzes';
import InProgressQuizzes from './InProgressQuizzes';
import { getLoginUser } from '../../../utils/loginUser';

function StudentQuizTable() {
  const { loginUserRole } = getLoginUser();
  const activeTab = useQuizStore((state: any) => state.quizTab);
  const setActiveTab = useQuizStore((state: any) => state.setQuizTab);
  const searchText = useQuizStore((state: any) => state.quizSearch);
  const setSearchText = useQuizStore((state: any) => state.setQuizSearch);

  useEffect(() => {
    if (loginUserRole === 'STUDENT') {
      setActiveTab('completed');
    }
  }, [loginUserRole]);

  const tabItems = [{ key: 'completed', label: 'Completed' }];

  if (loginUserRole !== 'STUDENT') {
    tabItems.unshift({ key: 'all', label: 'All Quizzes' });
    tabItems.push({ key: 'in_progress', label: 'In Progress' });
  }

  return (
    <div className="bg-white rounded-[12px] border border-solid border-[#EDEDED] overflow-hidden">
      <div className="flex justify-between items-center mobile:items-start mobile:flex-col px-4 pt-2">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} className="quizTabs" />
        <Input
          placeholder="Search Quizzes..."
          prefix={<SearchOutlined className="text-[#8E8E93]" />}
          className="!rounded-[8px] !max-w-[220px]"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      {activeTab === 'all' && <AllQuizzes />}
      {activeTab === 'completed' && <CompletedQuizzes />}
      {activeTab === 'in_progress' && <InProgressQuizzes />}
    </div>
  );
}

export default StudentQuizTable;

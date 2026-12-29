import React from 'react';

export type QuizTabKey = 'review' | 'question-list' | 'performance';

interface QuizTabsProps {
  active: QuizTabKey;
  onChange: (key: QuizTabKey) => void;
}

const TABS: { key: QuizTabKey; label: string }[] = [
  { key: 'review', label: 'Review' },
  { key: 'question-list', label: 'Question List' },
  // { key: 'performance', label: 'Performance' },
];

function QuizTabs({ active, onChange }: QuizTabsProps) {
  return (
    <div className="w-full bg-white px-[20px] flex items-center gap-6 border-0 border-b border-solid border-[#EEEFEF] mobile:px-[15px]">
      {TABS.map((tab) => (
        <button
          type="button"
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`py-3 text-[14px] font-medium bg-transparent border-0 border-b-2 border-solid cursor-pointer ${
            active === tab.key
              ? 'text-[#029385] border-[#029385]'
              : 'text-text_color_secondary border-transparent'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default QuizTabs;

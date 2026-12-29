/* eslint-disable react/react-in-jsx-scope */
import AddQuestionsForm from './AddQuestionsForm';

function AddQuestions() {
  return (
    <div className="bg-white h-full w-full p-5 rounded-[10px] flex flex-col">
      <div className="pb-7 flex justify-between items-center w-full mobile:flex-col mobile:items-start mobile:gap-y-2">
        <h2 className="text-[22px] leading-[25px] font-medium">Add Rating Questions</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <AddQuestionsForm />
      </div>
    </div>
  );
}

export default AddQuestions;

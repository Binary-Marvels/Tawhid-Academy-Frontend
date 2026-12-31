/* eslint-disable react/react-in-jsx-scope */
import StudentLibraryList from '../StudentLibrary/StudentLibraryList';

function CurrentLibrary() {
  return (
    <>
      <div className="flex justify-between items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3">
        <h1 className="text-[15px] font-bold leading-[25px] text-[#F1AB16]">Current Library</h1>
      </div>

      <StudentLibraryList libraryType="current" />

    </>
  );
}

export default CurrentLibrary;

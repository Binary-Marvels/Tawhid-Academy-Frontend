/* eslint-disable react/react-in-jsx-scope */
import { useRouter } from 'next/router';
import { Button } from 'antd';
import StudentLibraryList from './StudentLibraryList';

function StudentLibrary() {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;

  return (
    <>
      <div className="flex justify-between items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3">
        <h1 className="text-[15px] font-bold leading-[25px] text-[#F1AB16]">Student Library</h1>
        {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
          <Button
            className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
            onClick={() => router.push('/student-library/add-book')}
          >
            Add New Book
          </Button>
        )}

      </div>

      <StudentLibraryList />

    </>
  );
}

export default StudentLibrary;

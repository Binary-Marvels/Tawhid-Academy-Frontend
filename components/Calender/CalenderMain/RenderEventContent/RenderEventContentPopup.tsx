import React from 'react';

const ContentPopup = React.memo(({ users }: { users: any }) => {
  const student = users?.find((user: any) => user?.role === 'STUDENT');

  return student ? (
    <div className="flex flex-col justify-start items-start text-start">
      <div className="flex">
        <b>Username: </b>
        <p className="pl-1">{student?.name}</p>
      </div>
      {student.email && (
        <div className="flex">
          <b>Email: </b>
          <p className="pl-1">{student?.email}</p>
        </div>
      )}
      {/* {student.phone && (
        <div className="flex">
          <b>Phone: </b>
          <p className="pl-1">{student?.phone}</p>
        </div>
      )} */}
    </div>
  ) : null;
});

export default ContentPopup;

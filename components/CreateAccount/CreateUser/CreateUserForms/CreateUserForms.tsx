/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from 'antd';
import React, { MutableRefObject } from 'react';
import CreateBasicInformationUserFrom from '../../../Shared/Forms/CreateForm/CreateBasicInformationUserForm/CreateBasicInformationUserFrom';
import CreateAgentForm from '../../../Shared/Forms/CreateForm/CreateAgentForm/CreateAgentForm';
import CreateStudentForm from '../../../Shared/Forms/CreateForm/CreateStudentForm/CreateStudentForm';
import CreateSchedularForm from '../../../Shared/Forms/CreateForm/CreateSchedularForm/CreateSchedularForm';
import CreateTeacherForm from '../../../Shared/Forms/CreateForm/CreateTeacherForm/CreateTearcherForm';
import CreateMainSchedularForm from '../../../Shared/Forms/CreateForm/CreateMainSchedularForm/CreateMainSchedularForm';
import CreateAdminForm from '../../../Shared/Forms/CreateForm/CreateAdminForm/CreateAdminForm';
import { useStore } from '../../../../store/store';

function CreateUserForms({
  userRole,
  setUserRole,
  formRef,
  Loading,
  getUserRoleParams,
}: {
  userRole: string;
  setUserRole: (value: string) => void;
  formRef: MutableRefObject<any>;
  Loading: boolean;
  getUserRoleParams: string;
}) {
  const isFormComplete = useStore((state: any) => state.isFormComplete);

  return (
    <div className="flex justify-center items-center w-full flex-col">
      {getUserRoleParams !== 'ADMIN' && (
        <div className="flex justify-center items-center w-full flex-col">
          <div className="w-full">
            <CreateBasicInformationUserFrom
              setUserRole={setUserRole}
              selectedUserRole={userRole}
              formRef={formRef}
            />
          </div>
        </div>
      )}

      {(userRole || getUserRoleParams) && (
        <div className="flex justify-center items-center w-full flex-col mb-[20px] ">
          <div className="flex justify-center items-center w-full flex-col">
            {userRole === 'AGENT' && <CreateAgentForm />}
            {userRole === 'STUDENT' && <CreateStudentForm />}
            {userRole === 'HR' && <CreateAgentForm />}
            {userRole === 'TEACHER' && <CreateTeacherForm />}
            {userRole === 'SCHEDULER' && <CreateSchedularForm />}
            {userRole === 'MAIN_SCHEDULER' && <CreateMainSchedularForm />}
            {(userRole === 'ADMIN'
              || userRole === 'LMS_MANAGER'
              || getUserRoleParams === 'ADMIN') && <CreateAdminForm />}

            <div className="flex justify-end w-full gap-x-[20px]  ">
              <div className="flex justify-end items-center mt-3">
                <Button
                  disabled={!isFormComplete || Loading}
                  htmlType="submit"
                  className={
                    !isFormComplete
                      ? 'flex justify-center items-center  text-[18px] font-[500] !text-white border-hidden  hover:!text-white  !bg-[#8584867d] py-[20px] rounded-[21px] px-[20px] hover:!bg-[#8584867d] '
                      : 'flex justify-center items-center  text-[18px] font-[500] !text-white border-hidden  hover:!text-white  bg-primary_color py-[20px] rounded-[21px] px-[20px] hover:!bg-primary_color '
                  }
                >
                  {Loading ? 'Save...' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateUserForms;

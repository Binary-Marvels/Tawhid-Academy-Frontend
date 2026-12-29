import { Checkbox, Tooltip } from 'antd';
import React from 'react';
import { CheckboxChangeEvent } from 'antd/es/checkbox';
import { useStore } from '../../../../../store/store';

const Archive = React.memo(() => {
  const setIgnoreSummaryArcUsers = useStore((state: any) => state.setIgnoreSummaryArcUsers);
  const ignoreSummaryArcUsers = useStore((state: any) => state.ignoreSummaryArcUsers);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const multipleTimeRows = useStore((state: any) => state.multipleTimeRows);
  const setMultipleTimeRows = useStore((state: any) => state.setMultipleTimeRows);

  const ignoreArcUserHandler = React.useCallback(
    (e: CheckboxChangeEvent) => {
      setIgnoreSummaryArcUsers(e.target.checked);
    },
    [setIgnoreSummaryArcUsers],
  );

  const handleClick = React.useCallback(
    (e: CheckboxChangeEvent) => {
      setIsWorkingHours(e.target.checked);
      if (multipleTimeRows?.length > 0) {
        // setMtrToServer([]);
        setMultipleTimeRows([
          {
            day: undefined,
            time: [undefined],
          },
        ]);
      }
    },
    [setIsWorkingHours, multipleTimeRows, setMultipleTimeRows],
  );

  return (
    <div className="flex justify-start items-center px-[5px] gap-x-[20px] w-full">
      <div className="text-text_color font-[500]">
        <Checkbox onChange={ignoreArcUserHandler} checked={ignoreSummaryArcUsers}>
          Ignore Archived Users
        </Checkbox>
      </div>
      <div className="text-text_color font-[500]">
        <Tooltip title="Working Hours">
          <Checkbox onChange={handleClick} checked={isWorkingHours}>
            Daily Report
          </Checkbox>
        </Tooltip>
      </div>
    </div>
  );
});

export default Archive;

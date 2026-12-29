import { Button } from 'antd';
import React, { useCallback } from 'react';
import { status } from '../../../../../utils/calenderDropdownOptions.utils';
import { useStore } from '../../../../../store/store';

// Pure component using React.memo and useCallback
const Status: React.FC = React.memo(() => {
  const statuses = useStore((state: any) => state.statuses);
  const setStatuses = useStore((state: any) => state.setStatuses);

  // Memoized handleStatus function using useCallback
  const handleStatus = useCallback((value: string) => {
    if (statuses.includes(value)) {
      const updatedSelectedSlot = statuses.filter((slot: string) => slot !== value);
      setStatuses(updatedSelectedSlot);
    } else {
      const updatedSelectedSlot = [...statuses, value];
      setStatuses(updatedSelectedSlot);
    }
  }, [statuses, setStatuses]);

  return (
    <div className="flex justify-start items-center flex-col w-full gap-y-[10px] px-[5px]  ">
      <div className="flex justify-start items-center w-full text-[#334466] text-[16px] font-[700]">
        Status
      </div>
      <div className="flex justify-start items-center w-full gap-[5px] flex-wrap">
        {status?.map((item) => (
          <Button
            onClick={() => handleStatus(item?.value)}
            type={statuses.includes(item?.value) ? 'primary' : 'default'}
            key={item?.value}
            className="flex justify-center px-[10px] text-[12px] items-center h-[40px] rounded-full font-medium"
          >
            {item?.label}
          </Button>
        ))}
      </div>
    </div>
  );
});

export default Status;

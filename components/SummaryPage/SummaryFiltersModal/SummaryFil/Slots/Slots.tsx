import { Button } from 'antd';
import React, { useCallback } from 'react';
import { summarySlotType as slotType } from '../../../../../utils/calenderDropdownOptions.utils';
import { useStore } from '../../../../../store/store';

const Slots: React.FC = React.memo(() => {
  const slotTypes = useStore((state: any) => state.slotTypes);
  const setSlotTypes = useStore((state: any) => state.setSlotTypes);

  // Memoized handleSlot function using useCallback
  const handleSlot = useCallback((value: string) => {
    if (slotTypes.includes(value)) {
      const updatedSelectedSlot = slotTypes.filter((slot: string) => slot !== value);
      setSlotTypes(updatedSelectedSlot);
    } else {
      const updatedSelectedSlot = [...slotTypes, value];
      setSlotTypes(updatedSelectedSlot);
    }
  }, [slotTypes, setSlotTypes]);

  return (
    <div className="flex justify-start items-center flex-col w-full gap-y-[10px] px-[5px]">
      <div className="flex justify-start items-center w-full text-[#334466] text-[16px] font-[700]">
        Slots
      </div>
      <div className="flex justify-start items-center w-full gap-[5px] flex-wrap">
        {slotType?.map((item) => (
          <Button
            onClick={() => handleSlot(item?.value)}
            type={slotTypes.includes(item?.value) ? 'primary' : 'default'}
            key={item?.value}
            className="flex w-full justify-center max-w-[100px] text-[12px] items-center h-[40px] rounded-full font-medium"
          >
            {item?.label}
          </Button>
        ))}
      </div>
    </div>
  );
});

export default Slots;

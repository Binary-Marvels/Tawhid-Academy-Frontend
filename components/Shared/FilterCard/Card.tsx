import { Button } from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { useStore } from '../../../store/store';
import { getUserMe } from '../../../services/viewProfile';

interface ItemData {
  id: number;
  title: string;
  machingTag: string;
  mainTitle?: string;
  sameKey: string;
  number: number;
  color: string;
  type: string;
}

function Card({
  item,
  active,
  setActive,
  isDashboard,
}: {
  item: ItemData;
  active?: any;
  setActive?: any;
  isDashboard?: boolean;
}) {
  const slotTypes = useStore((state: any) => state.slotTypes);
  const statuses = useStore((state: any) => state.statuses);
  const setSlotTypes = useStore((state: any) => state.setSlotTypes);
  const setStatuses = useStore((state: any) => state.setStatuses);
  const allFilterSummary = useStore(
    (state: any) => state.allFilterSummary,
  );
  const setAllFilterSummary = useStore(
    (state: any) => state.setAllFilterSummary,
  );

  const router = useRouter();

  const activeHandler = ({ type, value }: { type: string; value: string }) => {
    if (active) {
      const alreadyActive = active?.find((ac: any) => +ac === +item.id);
      if (!alreadyActive) {
        setActive((prevActive: any) => [...prevActive, item.id]);
      }
    }
    if (type === 'slot') {
      if (slotTypes) {
        setSlotTypes([...slotTypes, ...[value]]);
        setAllFilterSummary({
          ...allFilterSummary,
          slotTypes: [...slotTypes, value],
        });
      } else {
        setSlotTypes([value]);
        setAllFilterSummary(
          {
            slotTypes: [value],
          },
        );
      }
    } else if (type === 'status') {
      if (statuses) {
        setStatuses([...statuses, ...[value]]);
        setAllFilterSummary({
          ...allFilterSummary,
          statuses: [...statuses, value],
        });
      } else {
        setStatuses([value]);
        setAllFilterSummary(
          {
            statuses: [value],
          },
        );
      }
    }
    if (isDashboard) {
      router.push('/summary');
    }
  };

  const clearHandler = ({ type, value }: { type: string; value: string }) => {
    if (active) {
      const alreadyActive = active?.find((ac: any) => +ac === +item.id);
      if (alreadyActive) {
        const newActive = active?.filter((ac: any) => +ac !== +item.id);
        setActive(newActive);
      }
    }
    if (type === 'slot') {
      if (allFilterSummary && allFilterSummary?.slotTypes?.length > 0) {
        const isValueInStatuses = allFilterSummary?.slotTypes?.includes(value);
        if (isValueInStatuses) {
          setSlotTypes(slotTypes.filter((sType: string) => sType !== value));
          setAllFilterSummary({
            ...allFilterSummary,
            slotTypes: allFilterSummary?.slotTypes?.filter((sType: string) => sType !== value),
          });
        }
      }
    } else if (type === 'status') {
      if (allFilterSummary && allFilterSummary?.statuses?.length > 0) {
        const isValueInStatuses = statuses.includes(value);
        if (isValueInStatuses) {
          setStatuses(statuses.filter((status: string) => status !== value));
          setAllFilterSummary({
            ...allFilterSummary,
            statuses: allFilterSummary?.statuses?.filter((status: string) => status !== value),
          });
        }
      }
    }
  };

  /// /BY WISAL////////////
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  return (
    <div>
      {getMe?.role && (
        <div
          className="flex justify-center items-center w-full h-[160px] p-[20px] rounded-[21px] flex-col gap-y-[15px]"
          style={{
            backgroundColor: item?.color,
            color: '#ffffff',
            outline: active.includes(item?.id) ? `3px solid  #4D5E80 ` : '',
          }}
        >
          <div className={`flex justify-center items-center w-full font-[700] ${isDashboard ? "text-[18px]" : "text-[14px]"}`}>
            {item?.title}
          </div>
          <div className={`flex justify-center items-center w-full font-[700] ${isDashboard ? "text-[22px]" : "text-[18px]"}`}>
            {item?.number}
          </div>
          {!isDashboard && (
            <div className="flex justify-center items-center w-full gap-x-[15px]">
              {getMe?.role !== 'TEACHER' && getMe?.role !== 'STUDENT' ? (
                <div>
                  {active.includes(item?.id) ? (
                    <Button
                      className={`flex justify-center items-center w-full max-w-[60px] hover:!text_color py-[5px] px-[15px] font-[700] bg-white rounded-[21px] cursor-pointer !border-none ${isDashboard ? "text-[12px]" : "text-[10px]"}`}
                      style={{ color: item?.color }}
                      disabled={
                        getMe?.role === 'TEACHER' && getMe?.role === 'STUDENT'
                      }
                      onClick={() => clearHandler({ type: item.type, value: item.sameKey })}
                    >
                      Clear
                    </Button>
                  ) : (
                    <Button
                      className={`flex justify-center items-center text-white hover:!text-white font-[700] py-[5px] px-[15px] bg-[#0000001d]  rounded-[21px] cursor-pointer hover:!bg-[#0000001d] !border-none ${isDashboard ? "text-[12px]" : "text-[10px]"}`}
                      onClick={() => activeHandler({ type: item.type, value: item.sameKey })}
                      disabled={
                        getMe?.role === 'TEACHER' && getMe?.role === 'STUDENT'
                      }
                    >
                      Apply
                    </Button>
                  )}
                </div>
              ) : (
                ''
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

Card.defaultProps = {
  active: [],
  setActive: () => { },
  isDashboard: false,
};

export default Card;

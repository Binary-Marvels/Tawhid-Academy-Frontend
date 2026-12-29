import React, { useEffect, useState } from 'react';
import { Col, Row } from 'antd';
import dayjs from 'dayjs';
import Card from './Card';
import { useStore } from '../../../store/store';
import { FilterTotalStats } from '../../../store/store.interface';
// import useSummary from '../../../hooks/useSummary';

function FilterCard({
  md,
  lg,
  xl,
  xxl,
  sm,
  xs,
  isDashboard,
}: {
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  sm: number;
  xs: number;
  isDashboard?: boolean;
}) {
  const [active, setActive] = useState<number[]>([]);

  const filterTotalStats: FilterTotalStats[] = useStore(
    (state: any) => state.filterTotalStats,
  );
  const statuses = useStore((state: any) => state.statuses);
  const slotTypes = useStore((state: any) => state.slotTypes);
  const summaryDateRange = useStore((state: any) => state.summaryDateRange);
  const setSummaryDateRange = useStore((state: any) => state.setSummaryDateRange);
  const allFilterSummary = useStore(
    (state: any) => state.allFilterSummary,
  );
  useEffect(() => {
    if (!summaryDateRange || summaryDateRange?.length === 0) {
      const currentDate = dayjs();
      const startDate = currentDate.startOf('day');
      const endDate = currentDate.endOf('day');
      setSummaryDateRange([startDate, endDate]);
    }
    return () => { };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (slotTypes || statuses) {
      if (slotTypes) {
        let statusIds = [];
        if (statuses) {
          statusIds = filterTotalStats
            ?.map((stat: any) => {
              const status = allFilterSummary?.statuses?.find((s: any) => s === stat.sameKey);
              if (status) {
                return stat.id;
              }
              return null;
            })
            .filter((s: any) => s !== null);
        }
        const slotIds = filterTotalStats
          ?.map((stat: any) => {
            const slot = allFilterSummary?.slotTypes?.find((s: any) => s === stat.sameKey);
            if (slot) {
              return stat.id;
            }
            return null;
          })
          .filter((s: any) => s !== null);
        setActive([...statusIds, ...slotIds]);
      }

      if (statuses) {
        let slotIds = [];
        if (slotTypes) {
          slotIds = filterTotalStats
            ?.map((stat: any) => {
              const slot = allFilterSummary?.slotTypes?.find((s: any) => s === stat.sameKey);
              if (slot) {
                return stat.id;
              }
              return null;
            })
            .filter((s: any) => s !== null);
        }
        const statusIds = filterTotalStats
          ?.map((stat: any) => {
            const status = allFilterSummary?.statuses?.find((s: any) => s === stat.sameKey);
            if (status) {
              return stat.id;
            }
            return null;
          })
          .filter((s: any) => s !== null);
        setActive([...slotIds, ...statusIds]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFilterSummary?.statuses, allFilterSummary?.slotTypes]);

  return (
    <div className="w-full">
      <Row className="flex justify-between" gutter={[8, 8]}>
        {isDashboard
          ? filterTotalStats
            ?.filter((item: any) => item.isDashboard)
            ?.map((item: any) => (
              <Col
                key={item?.id}
                xs={xs}
                sm={sm}
                md={md}
                lg={lg}
                xl={xl}
                xxl={xxl}
              >
                <Card
                  item={item}
                  active={active}
                  setActive={setActive}
                  isDashboard={isDashboard}
                />
              </Col>
            ))
          : filterTotalStats?.map((item: any) => (
            <Col
              key={item?.id}
              xs={xs}
              sm={sm}
              md={md}
              lg={lg}
              xl={xl}
              xxl={xxl}
            >
              <Card item={item} active={active} setActive={setActive} isDashboard={false} />
            </Col>
          ))}
      </Row>
    </div>
  );
}

FilterCard.defaultProps = {
  isDashboard: false,
};

export default FilterCard;

// import React, { useEffect, useState } from 'react';
// import Card from './Card';
// import { useStore } from '../../../store/store';
// import { FilterTotalStats } from '../../../store/store.interface';

// function FilterCard({
//   isDashboard,
// }: {
//   isDashboard?: boolean;
// }) {
//   const [active, setActive] = useState<number[]>([]);
//   const {
//     filterTotalStats,
//     statuses,
//     slotTypes,
//   }: {
//     filterTotalStats: FilterTotalStats[];
//     slotTypes: any;
//     statuses: any;
//   } = useStore();

//   useEffect(() => {
//     if (slotTypes || statuses) {
//       if (slotTypes) {
//         let statusIds = [];
//         if (statuses) {
//           statusIds = filterTotalStats
//             ?.map((stat: any) => {
//               const status = statuses?.find((s: any) => s === stat.sameKey);
//               if (status) {
//                 return stat.id;
//               }
//               return null;
//             })
//             .filter((s: any) => s !== null);
//         }
//         const slotIds = filterTotalStats
//           ?.map((stat: any) => {
//             const slot = slotTypes?.find((s: any) => s === stat.sameKey);
//             if (slot) {
//               return stat.id;
//             }
//             return null;
//           })
//           .filter((s: any) => s !== null);
//         setActive([...statusIds, ...slotIds]);
//       }

//       if (statuses) {
//         let slotIds = [];
//         if (slotTypes) {
//           slotIds = filterTotalStats
//             ?.map((stat: any) => {
//               const slot = slotTypes?.find((s: any) => s === stat.sameKey);
//               if (slot) {
//                 return stat.id;
//               }
//               return null;
//             })
//             .filter((s: any) => s !== null);
//         }
//         const statusIds = filterTotalStats
//           ?.map((stat: any) => {
//             const status = statuses?.find((s: any) => s === stat.sameKey);
//             if (status) {
//               return stat.id;
//             }
//             return null;
//           })
//           .filter((s: any) => s !== null);
//         setActive([...slotIds, ...statusIds]);
//       }
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [slotTypes, statuses]);

//   return (
//     <div className="flex justify-start items-start w-full">
//       <div
//         className="flex justify-center items-center gap-[10px]
//  w-full flex-wrap border-black  border-solid  "
//       >
//         {isDashboard
//           ? filterTotalStats
//             ?.filter((item: any) => item.isDashboard)
//             ?.map((item: any) => (
//               <div
//                 className="flex justify-start items-center w-full max-w-[200px]   "
//                 key={item?.id}
//               >
//                 <Card item={item} active={active} setActive={setActive} />
//               </div>
//             ))
//           : filterTotalStats?.map((item: any) => (
//             <div
//               key={item?.id}
//               className="flex justify-start items-center w-full max-w-[200px]  "
//             >
//               <Card item={item} active={active} setActive={setActive} />
//             </div>
//           ))}
//       </div>
//     </div>
//   );
// }

// FilterCard.defaultProps = {
//   isDashboard: false,
// };

// export default FilterCard;

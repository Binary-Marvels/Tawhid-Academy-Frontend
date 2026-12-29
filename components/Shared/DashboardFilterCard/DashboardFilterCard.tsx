/* eslint-disable newline-per-chained-call */
import React, { useState } from 'react';
import { Col, Row } from 'antd';
import { useQuery } from 'react-query';
import moment from 'moment-timezone';
import Card from '../FilterCard/Card';
import { getDashboardFilters } from '../../../services/dashboard';
import { useStore } from '../../../store/store';

function DashboardFilterCard({
  md,
  lg,
  xl,
  xxl,
  sm,
  xs,
}: {
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  sm: number;
  xs: number;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const [active, setActive] = useState<number[]>([]);
  const [dashboardFilters, setDashboardFilters] = useState<any>([
    {
      id: 1,
      title: 'Regular',
      machingTag: 'REGULAR',
      sameKey: 'REGULAR',
      number: 0,
      color: '#cc7429',
      type: 'slot',
    },
    {
      id: 2,
      title: 'Demo',
      machingTag: 'DEMO',
      sameKey: 'DEMO',
      number: 0,
      color: '#29cc39',
      type: 'slot',
      isDashboard: true,
    },
    {
      id: 3,
      title: 'Cover Up',
      machingTag: 'COVER_UP',
      sameKey: 'COVER_UP',
      number: 0,
      color: '#005C53',
      type: 'slot',
      isDashboard: true,
    },
    {
      id: 7,
      title: 'Scheduled',
      machingTag: 'scheduled',
      sameKey: 'SCHEDULED',
      mainTitle: 'TOTAL',
      number: 0,
      color: '#0755ba',
      type: 'status',
      isDashboard: true,
    },
    {
      id: 8,
      title: 'Complete',
      machingTag: 'complete',
      sameKey: 'COMPLETE',
      mainTitle: 'TOTAL',
      number: 0,
      color: '#D363FF',
      type: 'status',
      isDashboard: true,
    },
    {
      id: 11,
      title: 'Incomplete',
      machingTag: 'incomplete',
      sameKey: 'INCOMPLETE',
      mainTitle: 'TOTAL',
      number: 0,
      color: '#F28705 ',
      type: 'status',
      isDashboard: true,
    },
  ]);
  useQuery(
    ['dashboard-filters', selectedTimezone],
    () => getDashboardFilters({
      selectedTimezone,
      startDate: moment()
        .tz(selectedTimezone)
        .startOf('day')
        .utc()
        .format(),
      endDate: moment().tz(selectedTimezone).endOf('day').utc().format(),
    }),
    {
      onSuccess: (response: any) => {
        setDashboardFilters(
          dashboardFilters?.map((filter: any) => {
            // eslint-disable-next-line max-len
            const newData = response?.slots?.find((slot: any) => (filter?.sameKey === slot.sameKey));
            if (newData) {
              return {
                ...filter,
                // eslint-disable-next-line no-underscore-dangle
                number: newData?.number,
              };
            }
            return filter;
          }),
        );
      },
      // staleTime: Infinity,
      enabled: !!selectedTimezone,
    },
  );

  return (
    <div className="flex justify-start items-start w-full ">
      <Row className="flex justify-between items-center w-full">
        {
          dashboardFilters?.map((item: any) => (
            <Col key={item?.id} xs={xs} sm={sm} md={md} lg={lg} xl={xl} xxl={xxl} className="px-[10px] pb-[10px] mobilelg:!pt-[10px] pt-[3px] ">
              <Card
                item={item}
                active={active}
                setActive={setActive}
                isDashboard
              />
            </Col>
          ))
        }
      </Row>
    </div>
  );
}

export default DashboardFilterCard;

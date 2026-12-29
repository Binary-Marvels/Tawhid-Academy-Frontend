import { Col, message, Row } from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import GraphsCard from '../Graphs/GraphsCard/GraphsCard';
import { activeUsers } from '../../services/graph';

function ActiveUsersCards() {
  const { data } = useQuery(
    ['dashboard-active-users'],
    () => activeUsers({ isDashboard: true }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  return (
    <div className="w-full">
      <h2 className="text-text_color pl-[10px]">Users</h2>
      <Row gutter={[16, 16]} className="flex junstify-center w-full items-center">
        {/* Title */}
        <Col span={24} />

        {/* Active Users */}
        <Col xs={24} sm={24} md={12} lg={4} xl={4}>
          <GraphsCard
            title="Active Students"
            count={data?.counts?.students}
            backgroundColor="#038C65"
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={4} xl={4}>
          <GraphsCard
            title="Active Teachers"
            count={data?.counts?.teachers}
            backgroundColor="#02735E"
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={4} xl={4}>
          <GraphsCard
            title="Active Other Staff"
            count={data?.counts?.otherusers}
            backgroundColor="#025959"
          />
        </Col>

        {/* Inactive Users */}
        <Col xs={24} sm={24} md={12} lg={4} xl={4}>
          <GraphsCard
            title="In-Active Students"
            count={data?.inActiveUsersCounts?.students}
            backgroundColor="#34495E"
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={4} xl={4}>
          <GraphsCard
            title="In-Active Teachers"
            count={data?.inActiveUsersCounts?.teachers}
            backgroundColor="#012E40"
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={5} xl={4}>
          <GraphsCard
            title="In-Active Other Staff"
            count={data?.inActiveUsersCounts?.otherusers}
            backgroundColor="#011526"
          />
        </Col>
      </Row>
    </div>
  );
}

export default ActiveUsersCards;

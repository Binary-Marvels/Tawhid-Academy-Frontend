import { Col, Row } from 'antd';
import React from 'react';

function ActiveUsers() {
  return (
    <div className="flex justify-center items-center flex-col h-full">
      <h1 className="text-center h-[100px]">Active Users</h1>
      <Row className="flex justify-center">
        <Col className="flex flex-col justify-center items-center h-[80px] max-w-[200px] w-[150px]">
          <div className="w-full p-[20px] bg-[#2288FE]">
            <h3 className="text-center h-[20px]">1000</h3>
          </div>
          <h3 className="text-center py-2">
            Teachers
          </h3>
        </Col>
        <Col className="flex flex-col justify-center items-center h-[80px] max-w-[200px] w-[150px]">
          <div className="w-full p-[20px] bg-[#0CCBCB]">
            <h3 className="text-center h-[20px]">1000</h3>
          </div>
          <h3 className="text-center py-2">
            Students
          </h3>
        </Col>
      </Row>
    </div>
  );
}

export default ActiveUsers;

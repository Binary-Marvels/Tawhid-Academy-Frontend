import React from 'react';
import { useQuery } from 'react-query';
import {
 Button, Col, Image, message, Row, Spin,
} from 'antd';
import { getTopPerformingStudents } from '../../../services/graphs';

const rankImage = [
  '/assets/icons/rankOne.svg',
  '/assets/icons/rankTwo.svg',
  '/assets/icons/rankThree.svg',
  '/assets/icons/rankFour.svg',
  '/assets/icons/rankFive.svg',
];

function TopRankedStudentGraph() {
  const { data, isLoading } = useQuery(['top-performing-students'], getTopPerformingStudents, {
    onError: (err: any) => {
      message.error(err?.response?.data);
    },
  });

  return (
    <div className="h-[300px] w-full bg-white rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93] overflow-hidden">
      <Row
        className="bg-[#F2F2F7] w-full px-[20px] py-[20px] text-[14px] leading-[100%] font-medium text-[#202224]"
        justify="space-between"
      >
        <Col span={4} className="pl-1">
          Rank
        </Col>
        <Col span={14}>Top Students</Col>
        <Col span={6} className="h-full w-full text-start">
          XP Point
        </Col>
      </Row>
      {isLoading ? (
        <div className="w-full h-full flex justify-center items-center">
          <Spin />
        </div>
      ) : (
        <div className="h-full overflow-y-auto">
          {data?.topStudents?.map((item: any, index: number) => (
            <React.Fragment key={item?.id}>
              <Row
                className="w-full py-[5px] pl-[20px] pr-[11px] flex items-center"
                justify="space-between"
              >
                <Col span={4} className="h-full w-full">
                  <div className="w-full h-full">
                    <Image
                      height={36}
                      width={36}
                      src={rankImage[index % rankImage.length]}
                      preview={false}
                      style={{
                        width: 36,
                        height: 36,
                      }}
                    />
                  </div>
                </Col>
                <Col
                  span={14}
                  className="flex flex-row gap-3 justify-center items-center h-full w-full"
                >
                  <div>
                    {item?.File?.url ? (
                      <Image
                        height={30}
                        width={30}
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item?.File?.url}`}
                        preview={false}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <div className="flex justify-center items-center bg-primary_color rounded-full !h-[30px] !w-[30px] text-[14px] font-bold text-white">
                        {item?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="w-full h-full text-[13px] leading-[100%] font-medium text-text_black_70">
                    {item?.name}
                  </div>
                </Col>
                <Col span={6} className="h-full w-full">
                  <div className="flex flex-row justify-between items-center gap-2">
                    <div className="text-[14px] leading-[17px] font-medium text-[#4A5660]">
                      5,323 XP
                    </div>
                    <Button className="w-[30px] flex justify-center items-center h-[23px] border-[1px] border-[#E5E5EA] rounded-[5px] !p-0">
                      <Image
                        height={8.9}
                        width={15}
                        src="/assets/icons/blackEye.svg"
                        preview={false}
                      />
                    </Button>
                  </div>
                </Col>
              </Row>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

export default TopRankedStudentGraph;

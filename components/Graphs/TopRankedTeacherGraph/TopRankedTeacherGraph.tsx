import React from 'react';
import { useQuery } from 'react-query';
import {
  Button, Col, Image, message, Row, Spin,
} from 'antd';
import { getTopPerformingTeachers } from '../../../services/graphs';

const rankImage = [
  '/assets/icons/rankOne.svg',
  '/assets/icons/rankTwo.svg',
  '/assets/icons/rankThree.svg',
  '/assets/icons/rankFour.svg',
  '/assets/icons/rankFive.svg',
];

function TopRankedTeacherGraph() {
  const { data, isLoading } = useQuery(
    ['top-performing-teachers'],
    getTopPerformingTeachers,
    {
      onError: (err: any) => {
        message.error(err?.response?.data);
      },
    },
  );

  const dummyData = [...(data?.topTeachers || []), ...(data?.topTeachers || [])].slice(0, 5);

  return (
    <div className="h-[300px] w-full bg-white rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93] overflow-hidden">
      <Row className="bg-[#F2F2F7] w-full py-[20px] px-[20px] text-[14px] leading-[100%] font-medium text-[#202224]">
        <Col span={4} className="tablet:text-[12px]">Rank</Col>
        <Col span={12} className="tablet:text-[12px]">Top Teachers</Col>
        <Col span={8} className="h-full w-full text-end tablet:text-[12px]">Class Completed</Col>
      </Row>
      {isLoading ? (
        <div className="w-full h-full flex justify-center items-center">
          <Spin />
        </div>
      ) : (
        <div className="h-full overflow-y-auto">
          {dummyData?.map((item: any, index: number) => (
            <React.Fragment key={item?.id}>
              <Row className="w-full py-[5px] px-[20px] flex items-center">
                <Col span={4} className="h-full w-full">
                  <div className="w-full h-full">
                    <Image
                      width={36}
                      height={36}
                      preview={false}
                      src={rankImage[index % rankImage.length]}
                      className="!h-[36px] !w-[36px] tablet:!h-[30px] tablet:!w-[30px]"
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
                        preview={false}
                        height={30}
                        width={30}
                        src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item?.File?.url}`}
                        className="rounded-full !h-[30px] !w-[30px] tablet:!h-[27px] tablet:!w-[27px]"
                      />
                    ) : (
                      <div className="flex justify-center items-center bg-primary_color rounded-full !h-[30px] !w-[30px] tablet:!h-[27px] tablet:!w-[27px] text-[14px] tablet:text-[12px] font-bold text-white">
                        {item?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="w-full h-full text-[13px] leading-[100%] font-medium text-text_black_70 mobile:text-[11px]">
                    {item?.name}
                  </div>
                </Col>
                <Col span={6} className="h-full w-full">
                  <div className="flex flex-row justify-end items-center gap-10">
                    <div className="text-[14px] leading-[17px] font-medium text-[#4A5660] mobile:text-[12px]">
                      {item?.completedClasses}
                    </div>
                    <Button
                      className="w-[30px] h-[23px] inline-flex justify-center items-center border-[1px] border-[#E5E5EA] rounded-[5px] !p-0 leading-none"
                    >
                      <Image
                        preview={false}
                        height={15}
                        width={15}
                        src="/assets/icons/blackEye.svg"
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

export default TopRankedTeacherGraph;

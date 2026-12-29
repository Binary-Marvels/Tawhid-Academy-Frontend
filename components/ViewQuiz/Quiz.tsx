/* eslint-disable no-nested-ternary */
import {
 Checkbox, Col, Image, Row,
} from 'antd';
import React from 'react';

function Quiz({ quiz }: { quiz: any }) {
  return (
    <div className="pb-7">
      <div className="flex justify-between flex-row w-full pb-3 gap-3">
        <div className="w-full flex flex-row">
          <div className="text-text_color_secondary">
            {quiz?.index}
            .
            {' '}
            {quiz?.ques}
          </div>
        </div>
        <div className="pr-3 flex flex-row gap-2">
          <div className="text-text_color_secondary">
            (
            {quiz?.marks !== null ? quiz?.marks : '-' }
            )
          </div>
        </div>
      </div>
      <div>
        <div>
          {!quiz?.ans ? (
            <div>
              <Checkbox.Group
                className="!w-full flex flex-col gap-[10px]"
                value={quiz?.options
                .filter((option: any) => option?.selected)
                .map((option: any) => option?.id)}
              >
                <Row gutter={[8, 12]} className="w-full">
                  {quiz?.options.map((option: any, idx: any) => (
                    <Col
                      xxl={option?.option ? 24 : 12}
                      xl={option?.option ? 24 : 12}
                      lg={option?.option ? 24 : 12}
                      md={option?.option ? 24 : 12}
                      sm={option?.option ? 24 : 12}
                      xs={option?.option ? 24 : 12}
                      key={option?.id || idx}
                    >
                      <Checkbox
                        value={option?.id}
                        checked={option?.selected}
                        className="!w-full quiz-option !cursor-not-allowed"
                      >
                        {option?.option ? (
                          <div
                            className={`!w-full px-2 py-0 border-solid border-2 border-[#EEEFEF] rounded-[5px] text-[20px] font-medium ${
                            option?.selected && option?.isCorrect
                              ? 'text-[#ffffff] bg-[#34C759]'
                              : option?.selected && !option?.isCorrect
                              ? 'text-[#ffffff] bg-[#FF3B30]'
                              : !option?.selected && option?.isCorrect
                              ? 'text-[#ffffff] bg-[#34C759]'
                              : 'text-[#777676] bg-[#EEEFEF]'
                          }`}
                          >
                            {option?.option}
                          </div>
                      ) : (
                        <div
                          className={`w-full rounded-[9px] border-[3px] border-solid ${
                            option?.selected && option?.isCorrect
                              ? 'border-[#34C759]'
                              : option?.selected && !option?.isCorrect
                              ? 'border-[#FF3B30]'
                              : !option?.selected && option?.isCorrect
                              ? 'border-[#34C759]'
                              : 'border-[#FFFFFF]'
                          }`}
                        >
                          <Image
                            className="!max-h-[250px] !h-full !w-full !rounded-[6px]"
                            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${option?.image}`}
                            preview={false}
                          />
                        </div>
                      )}
                      </Checkbox>
                    </Col>
                ))}
                </Row>
              </Checkbox.Group>
            </div>
        ) : (
          <div>
            <div className="w-full min-h-[30px] !text-[16px] !leading-[33px] font-normal text-[#202224] rounded-[10px] p-2 overflow-auto cursor-default">
              {quiz?.ans}
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

export default Quiz;

/* eslint-disable no-nested-ternary */
import {
 Checkbox, Col, Image, InputNumber, Row,
} from 'antd';
import React from 'react';

function QuizCheckCard({ quiz, onMarkChange }: { quiz: any; onMarkChange: any }) {
  const handleInputChange = (value: any) => {
    onMarkChange(quiz?.id, value);
  };

  return (
    <div className="pb-7">
      <div className="flex justify-between flex-col w-full pb-3 gap-3">
        <div className="w-full flex flex-row">
          <div className="text-text_color_secondary w-full flex justify-between items-center">
            <div>
              <span>
                Quesion No.
                {quiz?.index}
              </span>
            </div>
            <div className="mb-1">
              <span className="p-2 border-solid border-[2px] border-[#8E8E93] rounded-[8px]">
                {!quiz?.ans ? (
                  `${quiz?.obtainedNumber} / ${quiz?.totalNumber}`
                ) : (
                  <>
                    <InputNumber
                      placeholder="Marks"
                      className="!border-none !shadow-none !focus:!border-none !focus:!outline-none !focus:!shadow-none !hover:!border-none !max-w-[80px] !m-0"
                      min={0}
                      max={quiz?.totalNumber}
                      onChange={handleInputChange}
                    />
                    {' '}
                    /
                    {' '}
                    {quiz?.totalNumber}
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
        <Row gutter={[12, 12]} className="min-h-[30px]">
          <Col
            xxl={quiz?.img ? 16 : 24}
            xl={quiz?.img ? 16 : 24}
            lg={quiz?.img ? 16 : 24}
            md={quiz?.img ? 14 : 24}
            sm={quiz?.img ? 14 : 24}
            xs={24}
            className="w-full min-h-[30px] h-full !text-[15px] !leading-[18px] font-normal text-[#202224] p-2 !cursor-default overflow-auto"
          >
            {quiz?.ques}
          </Col>
          {quiz?.img && (
            <Col xxl={8} xl={8} lg={8} md={10} sm={10} xs={24} className="w-full h-[120px]">
              <div className="w-full h-full rounded-[10px] overflow-hidden flex items-center justify-center">
                <Image
                  preview={false}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${quiz?.img}`}
                  className="!h-full !w-full object-contain"
                />
              </div>
            </Col>
          )}
        </Row>
      </div>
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
                {quiz?.options.map((option: any, idx: any) => {
                  const {
                          id, option: optionValue, image: imageUrl, selected, isCorrect,
                        } = option;

                  return (
                    <Col
                      xxl={optionValue ? 24 : 12}
                      xl={optionValue ? 24 : 12}
                      lg={optionValue ? 24 : 12}
                      md={optionValue ? 24 : 12}
                      sm={optionValue ? 24 : 24}
                      xs={optionValue ? 24 : 24}
                      key={option?.id || idx}
                    >
                      <Checkbox
                        value={id}
                        checked={selected}
                        className="!w-full quiz-option !cursor-not-allowed"
                      >
                        {optionValue ? (
                          <div
                            className={`!w-full px-2 py-0 !border-none rounded-[5px] text-[20px] font-medium ${
                              selected && isCorrect
                                ? 'text-[#ffffff] bg-[#34C759]'
                                : selected && !isCorrect
                                ? 'text-[#777676] bg-[#ff9994]'
                                : !selected && isCorrect
                                ? 'text-[#ffffff] bg-[#34C759]'
                                : 'text-[#777676] bg-[#EEEFEF]'
                            }`}
                          >
                            {optionValue}
                          </div>
                        ) : (
                          <div
                            className={`w-full rounded-[9px] border-[3px] border-solid ${
                              selected && isCorrect
                                ? 'border-[#34C759]'
                                : selected && !isCorrect
                                ? 'border-[#FF3B30]'
                                : !selected && isCorrect
                                ? 'border-[#34C759]'
                                : 'border-[#FFFFFF]'
                            }`}
                          >
                            <Image
                              className="!max-h-[250px] !h-full !w-full !rounded-[6px]"
                              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageUrl}`}
                              preview={false}
                            />
                          </div>
                        )}
                      </Checkbox>
                    </Col>
                  );
                })}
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
  );
}

export default QuizCheckCard;

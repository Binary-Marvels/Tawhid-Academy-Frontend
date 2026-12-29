import { Form, Image, Input } from 'antd';
import React, { useEffect, useState } from 'react';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';

function EditEventCourse({
  editableEvent,
  SlotData,
  slotTypeValue,
}: {
  editableEvent: EventType;
  slotTypeValue: string;
  SlotData:any;
}) {
  const [data, setData] = useState<any>();
  useEffect(() => {
if (SlotData?.slot) {
setData(SlotData?.slot);
} else {
  setData(editableEvent?.extendedProps);
}
  }, [editableEvent, SlotData]);
  return (
    <div className="w-full">
      {editableEvent?.extendedProps?.slotType !== 'MEETING' && slotTypeValue !== 'MEETING' && (
        <div>
          <div
            className="flex justify-center items-center w-full px-[20px] py-[10px]"
            style={{ borderBottom: '2px solid #F5F6F7' }}
          >
            <div className="flex justify-center items-center w-[30px] h-[30px]">
              <Image
                src="/assets/icons/course.svg"
                alt="course"
                preview={false}
                width={30}
                height={30}
              />
            </div>
            <Form.Item
              name={`course_${data?.courses?.id ?? data?.demoCourse?.id ?? data?.mushafCourse?.id}`}
              className="w-full customSelecter !mb-[0px]"
              initialValue={
                editableEvent?.extendedProps?.courses?.title
                ?? editableEvent?.extendedProps?.demoCourse?.title
                ?? editableEvent?.extendedProps?.mushafCourse?.title
              }
            >
              <Input
                placeholder="Course"
                className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                style={{ border: 'none' }}
                defaultValue={
                  data?.courses?.title ?? data?.demoCourse?.title ?? data?.mushafCourse?.title
                }
                readOnly
              />
            </Form.Item>
          </div>
          {data?.LessonAttempt?.map((item: any, index: number) => {
            const hasShownUnitBefore = data?.LessonAttempt?.slice(
              0,
              index,
            )?.some((prev: any) => prev?.Unit?.id === item?.Unit?.id);
            return (
              <div key={item?.id} className="w-full">
                {/* Course */}
                {item?.Course && (
                  <div
                    className="flex justify-center items-center w-full px-[20px] py-[10px]"
                    style={{ borderBottom: '2px solid #F5F6F7' }}
                  >
                    <div className="flex justify-center items-center w-[30px] h-[30px]">
                      <Image
                        src="/assets/icons/course.svg"
                        alt="course"
                        preview={false}
                        width={30}
                        height={30}
                      />
                    </div>
                    <Form.Item
                      name={`course_${item?.Course?.id}`}
                      className="w-full customSelecter !mb-[0px]"
                      initialValue={item?.Course?.title}
                    >
                      <Input
                        placeholder="Course"
                        className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                        style={{ border: 'none' }}
                        defaultValue={item?.Course?.title}
                        readOnly
                      />
                    </Form.Item>
                  </div>
                )}

                {/* Unit */}
                {!hasShownUnitBefore && item?.Unit && (
                  <div
                    className="flex justify-center items-center w-full px-[20px] py-[10px]"
                    style={{ borderBottom: '2px solid #F5F6F7' }}
                  >
                    <div className="flex justify-center items-center w-[30px] h-[20px]">
                      <Image
                        src="/assets/icons/unit_slot.svg"
                        alt="unit"
                        preview={false}
                        width={30}
                        height={20}
                      />
                    </div>
                    <Form.Item
                      name={`unit_${item?.Unit?.id}`}
                      className="w-full !mb-[0px]"
                      initialValue={item?.Unit?.title}
                    >
                      <Input
                        placeholder="Unit"
                        className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                        style={{ border: 'none' }}
                        defaultValue={item?.Unit?.title}
                        readOnly
                      />
                    </Form.Item>
                  </div>
                )}

                {/* Lesson */}
                {item?.Lesson && (
                  <div
                    className="flex justify-center items-center w-full px-[20px] py-[10px]"
                    style={{ borderBottom: '2px solid #F5F6F7' }}
                  >
                    <div className="flex justify-center items-center w-[30px] h-[20px]">
                      <Image
                        src="/assets/icons/lesson_slot.svg"
                        alt="lesson"
                        preview={false}
                        width={30}
                        height={20}
                      />
                    </div>
                    <Form.Item
                      name={`lesson_${item?.Lesson.id}`}
                      className="w-full !mb-[0px]"
                      initialValue={item?.Lesson?.title}
                    >
                      <Input
                        placeholder="Lesson"
                        className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                        style={{ border: 'none' }}
                        defaultValue={item?.Lesson?.title}
                        readOnly
                      />
                    </Form.Item>
                  </div>
                )}
              </div>
            );
          })}

          <div className="w-full">
            {/* Unit */}
            {data?.unit && (
              <div
                className="flex justify-center items-center w-full px-[20px] py-[10px]"
                style={{ borderBottom: '2px solid #F5F6F7' }}
              >
                <div className="flex justify-center items-center w-[30px] h-[20px]">
                  <Image
                    src="/assets/icons/unit_slot.svg"
                    alt="unit"
                    preview={false}
                    width={30}
                    height={20}
                  />
                </div>
                <Form.Item
                  name={`unit_${data?.unit?.id}`}
                  className="w-full !mb-[0px]"
                  initialValue={data?.unit?.title}
                >
                  <Input
                    placeholder="Unit"
                    className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                    style={{ border: 'none' }}
                    defaultValue={data?.unit?.title}
                    readOnly
                  />
                </Form.Item>
              </div>
            )}

            {/* Lesson */}
            {data?.lesson && (
              <div
                className="flex justify-center items-center w-full px-[20px] py-[10px]"
                style={{ borderBottom: '2px solid #F5F6F7' }}
              >
                <div className="flex justify-center items-center w-[30px] h-[20px]">
                  <Image
                    src="/assets/icons/lesson_slot.svg"
                    alt="lesson"
                    preview={false}
                    width={30}
                    height={20}
                  />
                </div>
                <Form.Item
                  name={`lesson_${data?.lesson.id}`}
                  className="w-full !mb-[0px]"
                  initialValue={editableEvent?.extendedProps?.lesson?.title}
                >
                  <Input
                    placeholder="Lesson"
                    className="h-[40px] !shadow-none !outline-none !text-[#7a88a3] !bg-transparent cursor-not-allowed"
                    style={{ border: 'none' }}
                    defaultValue={data?.lesson?.title}
                    readOnly
                  />
                </Form.Item>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default EditEventCourse;

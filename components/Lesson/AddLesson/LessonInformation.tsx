/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useEffect } from 'react';
import {
 Button, Col, Form, Input, Rate,
} from 'antd';
import { useRouter } from 'next/router';
import InputField from '../../Shared/Forms/InputField/InputField';
import JobRoleEditor from '../../Shared/Editor/Editor';
import UnitSelect from './UnitSelect';
import PreRequisitesLesson from './PreRequisitesLesson';
import QuizSelect from './QuizSelect';
import LessonDocsForm from './LessonDocsForm';

const { TextArea } = Input;

function LessonInformation({
  initialValues,
  editorData,
  setEditorData,
  setIllustration,
  illustration,
  form,
  setvideo,
  video,
  refetch,
  teachersNotes,
  setTeachersNotes,
}: {
  initialValues?: any;
  editorData: string;
  setEditorData: React.Dispatch<React.SetStateAction<string>>;
  form: any;
  refetch?: any;
  setIllustration?: any;
  illustration?: any;
  setvideo?: any;
  video?: any;
  setTeachersNotes: React.Dispatch<React.SetStateAction<string>>;
  teachersNotes: string;
}) {
  const router = useRouter();
  const { query } = router;
  const { id }: any = query;
  const parsedId = id ? Number(id) : null;
  const { unit } = query;

  useEffect(() => {
    if (!initialValues && parsedId && unit) {
      form?.setFieldsValue({
        unitIds: [parsedId],
        title: initialValues?.title,
      });
    }
    form?.setFieldsValue({
      title: initialValues?.title,
      timeDuration: initialValues?.timeDuration,
    });
  }, [parsedId, unit, initialValues, form]);

  return (
    <Col
      xs={24}
      sm={24}
      md={24}
      lg={24}
      xl={24}
      xxl={24}
      className="flex justify-center items-center !h-full p-5"
    >
      <div className="flex flex-col gap-6 w-full max-w-[800px]">
        <div className="w-full">
          <InputField
            type="text"
            placeholder="Title"
            label="Title:"
            name="title"
            initialValue={initialValues?.title}
            require
            errorMessage="Enter add your time duration!"
          />
        </div>
        <div className="w-full">
          <Form.Item
            label="Units:"
            name="unitIds"
            initialValue={
              initialValues
                ? initialValues.Unit.map((item: any) => ({
                    value: item?.id,
                    label: item?.title,
                  }))
                : parsedId && unit
                ? parsedId
                : undefined
            }
            className="w-full input h-full"
            rules={[
              {
                required: true,
                message: 'Select your unit!',
              },
            ]}
          >
            <UnitSelect />
          </Form.Item>
        </div>
        <div className="w-full">
          <InputField
            type="text"
            placeholder="02 - 03 Hours"
            label="Time Duration:"
            name="timeDuration"
            initialValue={initialValues?.timeDuration}
            require
            errorMessage="Enter add your time duration!"
          />
        </div>
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Slide Deck:"
              name="slideDeck"
              initialValue={initialValues?.slideDeck}
              className="w-full input h-full"
              rules={[
                {
                  required: true,
                  message: 'Slide deck is required!',
                },
              ]}
            >
              <TextArea
                className="rounded-[18px]"
                rows={3}
                placeholder="Exp. Slide Deck"
              />
            </Form.Item>
          </div>
        </div>
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              name="preRequisitesLesson"
              label="Pre-Requisites Lesson:"
              initialValue={initialValues?.PreReqLesson?.id}
              className="w-full input h-full"
              rules={[
                {
                  required: false, // HAVE TO INTEGRATE API ON THE SELECT
                  message: 'Enter add your pre-requisites lesson!',
                },
              ]}
            >
              <PreRequisitesLesson />
            </Form.Item>
          </div>
        </div>
        <div className="w-full">
          <Form.Item
            label="Difficulty Rating:"
            name="difficulty"
            initialValue={initialValues?.diffRating}
            className="w-full h-full"
            rules={[
              {
                required: true,
                message: 'Select difficulty!',
              },
            ]}
          >
            <Rate />
          </Form.Item>
        </div>
        <LessonDocsForm
          form={form}
          illustration={illustration}
          setIllustration={setIllustration}
          video={video}
          setvideo={setvideo}
          initialValues={initialValues}
          refetch={refetch}
        />
        <div className="w-full">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Teacher's Notes"
              name="teacherNotes"
              initialValue={initialValues?.teacherNotes}
              className="w-full h-full"
            >
              <JobRoleEditor
                data={teachersNotes}
                setState={setTeachersNotes}
                calHeight={600}
                calWidth={802}
              />
            </Form.Item>
          </div>
        </div>
        <div className="w-full mt-14">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Description:"
              name="description"
              initialValue={initialValues?.description}
              className="w-full h-full"
              rules={[
                {
                  required: true,
                  message: 'Enter your description!',
                },
              ]}
            >
              <TextArea
                className="rounded-[18px]"
                rows={5}
                placeholder="Write Your Text Here........."
              />
            </Form.Item>
          </div>
        </div>
        <div className="w-full">
          <div className="flex  flex-col w-full h-full">
            <Form.Item
              label="Detail:"
              name="detail"
              rules={[
                {
                  required: !editorData,
                  message: 'Enter the detail!',
                },
              ]}
            >
              {/* SET INITIAL VALUE IN DATA FOR EDITOR */}
              <JobRoleEditor
                data={editorData}
                setState={setEditorData}
                calHeight={600}
                calWidth={802}
              />
            </Form.Item>
          </div>
        </div>
        <div className="w-full mt-14 mobilesm:mt-28">
          <div className="flex justify-center items-center w-full h-full">
            <Form.Item
              label="Quizes:"
              name="quizes"
              initialValue={initialValues?.Quiz?.map((item: any) => item?.id)}
              className="w-full input h-full"
              rules={[
                {
                  required: false,
                  message: 'Select your quiz link!',
                },
              ]}
            >
              <QuizSelect />
            </Form.Item>
          </div>
        </div>
        <div className="flex justify-end w-full">
          <Button
            htmlType="submit"
            className="flex justify-center items-center  text-[18px] font-[500] !text-white hover:!text-[#fff] !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] "
          >
            Save
          </Button>
        </div>
      </div>
    </Col>
  );
}

export default LessonInformation;

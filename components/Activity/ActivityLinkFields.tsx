/* eslint-disable react/require-default-props */
import { Alert, Form } from 'antd';
import React from 'react';
import LessonSelect from '../Quiz/LessonSelect/LessonSelect';
import DemoCourseMultiSelect from './DemoCourseMultiSelect/DemoCourseMultiSelect';

type Option = { label: string; value: number };

interface ActivityLinkFieldsProps {
  labelStyle?: React.CSSProperties;
  initialLesson?: Option;
  selectedLessons?: Option[];
  selectedDemoCourses?: Option[];
}

// An activity is either for lessons or for demo courses: choosing one locks the other.
function ActivityLinkFields({
  labelStyle, initialLesson, selectedLessons, selectedDemoCourses,
}: ActivityLinkFieldsProps) {
  const form = Form.useFormInstance();
  const hasLessons = !!Form.useWatch('lessonIds', form)?.length;
  const hasDemoCourses = !!Form.useWatch('demoCourseIds', form)?.length;
  // if both are somehow set, keep both open so one can be cleared
  const lessonLocked = hasDemoCourses && !hasLessons;
  const demoLocked = hasLessons && !hasDemoCourses;

  return (
    <>
      <Alert
        type="info"
        showIcon
        message="Choose either a Lesson or a Demo Course, not both. To switch, clear the selected one first."
      />

      <Form.Item
        label={<span style={labelStyle}>Lesson</span>}
        name="lessonIds"
        className="w-full !mb-0"
        dependencies={['demoCourseIds']}
        rules={[({ getFieldValue }) => ({
          validator: (_, value) => (value?.length || getFieldValue('demoCourseIds')?.length
            ? Promise.resolve()
            : Promise.reject(new Error('Please select at least one lesson or demo course'))),
        })]}
      >
        <LessonSelect
          placeholder={lessonLocked ? 'Not available: a demo course is selected' : 'Select Lesson(s)'}
          className="multi-select-auto-height"
          // the app's select styles hide antd's disabled grey
          style={{ width: '100%', opacity: lessonLocked ? 0.5 : 1 }}
          initialOption={initialLesson}
          selectedOptions={selectedLessons}
          disabled={lessonLocked}
        />
      </Form.Item>

      <Form.Item
        label={<span style={labelStyle}>Demo Courses</span>}
        name="demoCourseIds"
        className="w-full !mb-0"
      >
        <DemoCourseMultiSelect
          selectedOptions={selectedDemoCourses}
          disabled={demoLocked}
        />
      </Form.Item>
    </>
  );
}

export default ActivityLinkFields;

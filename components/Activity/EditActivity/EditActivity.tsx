import React, { useEffect, useRef, useState } from 'react';
import {
  Button, Form, Image as AntImage, Input, InputNumber, Spin, Upload, message,
} from 'antd';
import { CloudUploadOutlined, UploadOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  getActivityById, updateActivity, updateImage,
} from '../../../services/activity';
import ActivityLinkFields from '../ActivityLinkFields';

const { TextArea } = Input;
const { Dragger } = Upload;

interface ActivityFormValues {
  lessonIds?: number[];
  demoCourseIds?: number[];
  title: string;
  points?: number;
  tag?: string;
  description: string;
  html?: string;
}

const LABEL_STYLE: React.CSSProperties = {
  fontSize: '17px', fontWeight: 400, color: '#000', opacity: 0.9,
};

const INPUT_STYLE: React.CSSProperties = {
  background: '#FFF', border: '1px solid #D5D7E0', borderRadius: '5px', padding: '10px 15px', fontSize: '14px',
};

function EditActivity() {
  const router = useRouter();
  const activityId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;

  const [form] = Form.useForm<ActivityFormValues>();
  const [newFilePreview, setNewFilePreview] = useState<string | undefined>(undefined);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (newFilePreview) URL.revokeObjectURL(newFilePreview);
  }, [newFilePreview]);

  const queryClient = useQueryClient();

  const { data: activityData, isLoading } = useQuery(
    ['activity', activityId],
    () => getActivityById(activityId!),
    { enabled: !!activityId },
  );

  const selectedLessonOptions = activityData?.ActivitySequence
    ?.filter((sequence) => sequence.Lesson)
    .map((sequence) => ({ label: sequence.Lesson.title, value: sequence.Lesson.id }));

  const selectedDemoCourseOptions = activityData?.DemoCourse
    ?.map((demoCourse) => ({ label: demoCourse.title, value: demoCourse.id }));

  const existingImageUrl = activityData?.Image?.url;
  const existingImageId = activityData?.Image?.id ?? activityData?.imageId;

  useEffect(() => {
    if (activityData) {
      form.setFieldsValue({
        lessonIds: activityData.ActivitySequence?.map((s) => s.Lesson.id) ?? [],
        demoCourseIds: activityData.DemoCourse?.map((demoCourse) => demoCourse.id) ?? [],
        title: activityData.title,
        points: activityData.point,
        tag: activityData.tag,
        description: activityData.description,
        html: activityData.embeddedIframeHtml,
      });
    }
  }, [activityData, form]);

  const { mutate: mutateImage, isLoading: isImageUpdating } = useMutation(
    ({ imageId, file }: { imageId: number; file: File }) => updateImage(imageId, file),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['activity', activityId]);
        queryClient.invalidateQueries(['activities']);
        message.success('Image updated');
      },
      onError: (err: any) => {
        message.warning(err?.response?.data?.message || 'Image could not be updated');
      },
    },
  );

  const { mutate, isLoading: isUpdating } = useMutation(
    (values: ActivityFormValues) => updateActivity(activityId!, {
      title: values.title,
      description: values.description,
      lessonIds: values.lessonIds ?? [],
      demoCourseIds: values.demoCourseIds ?? [],
      ...(values.points !== undefined && { points: values.points }),
      ...(values.tag !== undefined && { tag: values.tag.trim() }),
      ...(values.html && { html: values.html }),
    }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['activity', activityId]);
        queryClient.invalidateQueries(['activities']);
        message.success('Activity updated successfully');
        router.push('/activities');
      },
      onError: (err: { response: { data: { message: string } } }) => {
        message.error(err?.response?.data?.message || 'Failed to update activity');
      },
    },
  );

  const onFinish = (values: ActivityFormValues) => {
    if (!newFilePreview && !existingImageUrl) {
      message.error('Please upload an image');
      return;
    }
    mutate(values);
  };

  const handleReplace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      message.error('Only image files are allowed');
      e.target.value = '';
      return;
    }
    if (newFilePreview) URL.revokeObjectURL(newFilePreview);
    setNewFilePreview(URL.createObjectURL(file));
    if (existingImageId) {
      mutateImage({ imageId: existingImageId, file });
    }
    e.target.value = '';
  };

  if (isLoading || !activityData) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto px-3 py-4 tabletminSm:px-6 tabletminSm:py-5">
      <div
        className="w-full rounded-[10px] px-4 py-5 tabletminSm:px-[35px] tabletminSm:py-[25px] flex flex-col gap-[25px]"
        style={{ background: 'rgba(239,241,249,0.6)', border: '1px solid #E5E5EA' }}
      >
        <h2 className="m-0 font-[500] leading-[30px]" style={{ fontSize: 22 }}>Edit Activity</h2>
        <p className="m-0 font-[400] leading-[22px]" style={{ fontSize: 20, color: '#202224', opacity: 0.9 }}>
          Activities Type
        </p>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="flex flex-col gap-[20px]"
        >

          <ActivityLinkFields
            labelStyle={LABEL_STYLE}
            selectedLessons={selectedLessonOptions}
            selectedDemoCourses={selectedDemoCourseOptions}
          />

          <div className="flex flex-col minTabletlg:flex-row minTabletlg:flex-wrap gap-[20px]">
            <Form.Item
              label={<span style={LABEL_STYLE}>Title</span>}
              name="title"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input placeholder="Enter activity title" style={{ ...INPUT_STYLE, height: 52 }} />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Points</span>}
              name="points"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
              rules={[{ type: 'number', min: 0, message: 'Points cannot be negative' }]}
            >
              <InputNumber
                placeholder="Enter your Points"
                style={{ ...INPUT_STYLE, height: 52, width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Tag</span>}
              name="tag"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
            >
              <Input placeholder="e.g. Game, Quiz, Cover Up" style={{ ...INPUT_STYLE, height: 52 }} />
            </Form.Item>
          </div>

          <Form.Item
            label={<span style={LABEL_STYLE}>Description</span>}
            name="description"
            className="!mb-0"
            rules={[{ required: true, message: 'Please enter a description' }]}
          >
            <TextArea rows={6} placeholder="Enter description" style={{ ...INPUT_STYLE, resize: 'none' }} />
          </Form.Item>

          <Form.Item label={<span style={LABEL_STYLE}>HTML</span>} name="html" className="!mb-0">
            <TextArea
              rows={4}
              placeholder='<iframe src="..." width="500" height="380"></iframe>'
              style={{
                ...INPUT_STYLE, fontSize: 13, fontFamily: 'monospace', resize: 'none',
              }}
            />
          </Form.Item>

          <Form.Item label={<span style={LABEL_STYLE}>Upload Image</span>} className="!mb-0">
            {(newFilePreview || existingImageUrl) ? (
              <div className="group relative w-full h-[200px] rounded-[8px] overflow-hidden bg-[#c3cad927] flex justify-center items-center">
                <AntImage
                  src={newFilePreview || `${process.env.NEXT_PUBLIC_BACKEND_URL}/${existingImageUrl?.replace(/\\/g, '/')}`}
                  alt="activity"
                  width="100%"
                  height="100%"
                  className="object-contain"
                  preview={false}
                />
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleReplace}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex justify-center items-center z-10">
                  <button
                    type="button"
                    title="Replace image"
                    disabled={isImageUpdating}
                    className="flex justify-center items-center cursor-pointer border-none bg-transparent"
                    onClick={() => replaceInputRef.current?.click()}
                  >
                    <UploadOutlined className="!text-white !text-[20px]" />
                  </button>
                </div>
              </div>
            ) : (
              <Dragger
                fileList={[]}
                showUploadList={false}
                disabled={isImageUpdating}
                beforeUpload={(file) => {
                  if (!file.type.startsWith('image/')) {
                    message.error('Only image files are allowed');
                    return Upload.LIST_IGNORE;
                  }
                  setNewFilePreview(URL.createObjectURL(file));
                  if (existingImageId) {
                    mutateImage({ imageId: existingImageId, file });
                  }
                  return false;
                }}
                maxCount={1}
                accept="image/*"
                style={{
                  background: '#FFF', borderRadius: 8, borderStyle: 'dashed', borderColor: '#D5D7E0',
                }}
              >
                <p className="ant-upload-drag-icon !mb-2">
                  <CloudUploadOutlined style={{ color: isImageUpdating ? '#ccc' : '#F5A623', fontSize: 36 }} />
                </p>
                <p style={{ fontSize: 14, color: '#595959', margin: 0 }}>
                  {isImageUpdating ? 'Uploading...' : (
                    <>
                      Drag your file(s) or
                      {' '}
                      <span style={{ color: '#F5A623', fontWeight: 500 }}>browse</span>
                    </>
                  )}
                </p>
              </Dragger>
            )}
          </Form.Item>

          <div className="flex justify-end">
            <Button
              htmlType="submit"
              loading={isUpdating}
              style={{
                background: '#F1AB16', color: '#FFFFFF', border: 'none', borderRadius: 8, height: 44, padding: '0 40px',
              }}
            >
              Update
            </Button>
          </div>

        </Form>
      </div>
    </div>
  );
}

export default EditActivity;

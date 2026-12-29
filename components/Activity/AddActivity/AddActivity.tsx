/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from 'react';
import {
  Button, Form, Image as AntImage, Input, InputNumber, Upload, message,
} from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import { CloudUploadOutlined, UploadOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useMutation } from 'react-query';
import { createActivity } from '../../../services/activity';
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
  fontSize: '17px',
  fontWeight: 400,
  color: '#000000',
  opacity: 0.9,
};

const INPUT_STYLE: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #D5D7E0',
  borderRadius: '5px',
  padding: '10px 15px',
  fontSize: '14px',
};

function AddActivity() {
  const router = useRouter();
  const [form] = Form.useForm<ActivityFormValues>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [preview, setPreview] = useState<string | undefined>(undefined);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const { lessonId, lessonTitle } = router.query;
  const preselectedLessonId = lessonId ? Number(lessonId) : undefined;

  useEffect(() => {
    if (preselectedLessonId) {
      form.setFieldsValue({ lessonIds: [preselectedLessonId] });
    }
  }, [preselectedLessonId]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const { mutate, isLoading } = useMutation(createActivity, {
    onSuccess: () => {
      message.success('Activity created successfully');
      router.push('/activities');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to create activity');
    },
  });

  const onFinish = (values: ActivityFormValues) => {
    if (!fileList[0]?.originFileObj) {
      message.error('Please upload an image');
      return;
    }
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('description', values.description);
    formData.append('lessonIds', JSON.stringify(values.lessonIds ?? []));
    formData.append('demoCourseIds', JSON.stringify(values.demoCourseIds ?? []));
    if (values.points !== undefined) formData.append('points', String(values.points));
    if (values.tag) formData.append('tag', values.tag.trim());
    if (values.html) formData.append('html', values.html);
    formData.append('illustration', fileList[0].originFileObj);
    mutate(formData);
  };

  const handleReplace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      message.error('Only image files are allowed');
      e.target.value = '';
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setFileList([{
      uid: `-${Date.now()}`, name: file.name, originFileObj: file as any, status: 'done',
    }]);
    e.target.value = '';
  };

  return (
    <div className="w-full h-full overflow-y-auto px-3 py-4 tabletminSm:px-6 tabletminSm:py-5">
      <div
        className="w-full rounded-[10px] px-4 py-5 tabletminSm:px-[35px] tabletminSm:py-[25px] flex flex-col gap-[25px]"
        style={{ background: 'rgba(239, 241, 249, 0.6)', border: '1px solid #E5E5EA' }}
      >
        <h2 className="m-0 font-[500]" style={{ fontSize: '22px', color: '#000' }}>
          Create New Activities
        </h2>

        <p className="m-0" style={{ fontSize: '20px', color: '#202224', opacity: 0.9 }}>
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
            initialLesson={preselectedLessonId ? {
              value: preselectedLessonId,
              label: typeof lessonTitle === 'string' ? lessonTitle : '',
            } : undefined}
          />

          <div className="flex flex-col minTabletlg:flex-row minTabletlg:flex-wrap gap-[20px]">
            <Form.Item
              label={<span style={LABEL_STYLE}>Title</span>}
              name="title"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input
                placeholder="Enter activity title"
                style={{ ...INPUT_STYLE, height: '52px' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Points</span>}
              name="points"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
              rules={[{ type: 'number', min: 0, message: 'Points cannot be negative' }]}
            >
              <InputNumber
                placeholder="Enter your Points"
                style={{ ...INPUT_STYLE, height: '52px', width: '100%' }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Tag</span>}
              name="tag"
              className="w-full minTabletlg:flex-1 minTabletlg:min-w-[220px] !mb-0"
            >
              <Input
                placeholder="e.g. Game, Quiz, Cover Up"
                style={{ ...INPUT_STYLE, height: '52px' }}
              />
            </Form.Item>
          </div>

          {/* Description */}
          <Form.Item
            label={<span style={LABEL_STYLE}>Description</span>}
            name="description"
            className="!mb-0"
            rules={[{ required: true, message: 'Please enter a description' }]}
          >
            <TextArea
              rows={6}
              placeholder="Enter description"
              style={{ ...INPUT_STYLE, resize: 'none' }}
            />
          </Form.Item>

          {/* HTML */}
          <Form.Item
            label={<span style={LABEL_STYLE}>HTML</span>}
            name="html"
            className="!mb-0"
          >
            <TextArea
              rows={4}
              placeholder='<iframe src="..." width="500" height="380"></iframe>'
              style={{
                ...INPUT_STYLE,
                fontSize: '13px',
                fontFamily: 'monospace',
                resize: 'none',
              }}
            />
          </Form.Item>

          {/* Upload */}
          <Form.Item label={<span style={LABEL_STYLE}>Upload Image</span>} className="!mb-0">
            {preview ? (
              <div className="group relative w-full h-[200px] rounded-[8px] overflow-hidden bg-[#c3cad927] flex justify-center items-center">
                <AntImage
                  src={preview}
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
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex justify-center items-center">
                  <button
                    type="button"
                    title="Replace image"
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
                beforeUpload={(file) => {
                  if (!file.type.startsWith('image/')) {
                    message.error('Only image files are allowed');
                    return Upload.LIST_IGNORE;
                  }
                  setPreview(URL.createObjectURL(file));
                  setFileList([{
                    uid: file.uid, name: file.name, originFileObj: file, status: 'done',
                  }]);
                  return false;
                }}
                maxCount={1}
                accept="image/*"
                style={{
                  background: '#FFFFFF', borderRadius: '8px', borderStyle: 'dashed', borderColor: '#D5D7E0',
                }}
              >
                <p className="ant-upload-drag-icon !mb-2">
                  <CloudUploadOutlined style={{ color: '#F5A623', fontSize: '36px' }} />
                </p>
                <p style={{ fontSize: '14px', color: '#595959', margin: 0 }}>
                  Drag your file(s) or
                  {' '}
                  <span style={{ color: '#F5A623', fontWeight: 500, cursor: 'pointer' }}>browse</span>
                </p>
              </Dragger>
            )}
          </Form.Item>

          {/* Submit */}
          <div className="flex justify-end">
            <Button
              htmlType="submit"
              loading={isLoading}
              style={{
                background: '#029385',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                height: '44px',
                padding: '0 40px',
                fontWeight: 500,
                fontSize: '14px',
              }}
            >
              Create
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}

export default AddActivity;

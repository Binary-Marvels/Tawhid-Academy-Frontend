import React, { useState, useEffect, useRef } from 'react';
import {
 Button, Form, Image as AntImage, Input, InputNumber, Upload, message,
} from 'antd';
import { CloudUploadOutlined, UploadOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import SupplicationExtraFields from './SupplicationExtraFields';

const { TextArea } = Input;
const { Dragger } = Upload;

interface FormValues {
  image: string;
  title: string;
  arabic: string;
  translation: string;
  points: string;
  subtitle?: string;
  transliteration?: string;
}

export interface SupplicationPayload {
  title: string;
  arabic: string;
  translation: string;
  points: string;
  image?: File;
}

interface SupplicationFormProps {
  type: "KALMA" | "DUA";
  heading: string;
  mutateFunction: (data: any) => Promise<void>;
  titlePlaceholder?: string;
  arabicPlaceholder?: string;
}

const FIELD_HEIGHT = 98;

const LABEL_STYLE: React.CSSProperties = {
  fontSize: '17px',
  fontWeight: 400,
  color: '#000',
  opacity: 0.9,
};

const INPUT_STYLE: React.CSSProperties = {
  background: '#FFF',
  border: '1px solid #D5D7E0',
  borderRadius: '5px',
  padding: '10px 15px',
  fontSize: '14px',
  resize: 'none',
  width: '100%',
  height: `${FIELD_HEIGHT}px`,
};

function SupplicationForm({
  type,
  heading,
  mutateFunction,
  titlePlaceholder = 'Title',
  arabicPlaceholder = 'Arabic text',
}: SupplicationFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<FormValues>();
  const [fileList, setFileList] = useState<any[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | undefined>(undefined);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const { mutate, isLoading: isSubmitting } = useMutation((data: any) => mutateFunction(data), {
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({
        queryKey: ['get-all-kalmas', 'get-all-duas'],
      });
      message.success(res?.message);
      form.resetFields();
      setFileList([]);
      setAudioFile(null);
      setPreview(undefined);
      if (type === 'KALMA') {
        router.push('/kalmas');
      } else {
        router.push('/duas');
      }
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (!file.type.startsWith('image/')) {
      message.error('Only image files are allowed');
      return Upload.LIST_IGNORE;
    }
    setPreview(URL.createObjectURL(file));
    setFileList([
      {
        uid: file.uid,
        name: file.name,
        status: 'done',
        originFileObj: file,
      },
    ]);
    return false;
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
      uid: `-${Date.now()}`, name: file.name, status: 'done', originFileObj: file,
    }]);
    e.target.value = '';
  };

  const handleSubmit = (values: FormValues) => {
    if (!fileList[0]?.originFileObj) {
      message.error('Please upload an image');
      return;
    }
    const formData = new FormData();
    formData.append('illustration', fileList[0].originFileObj);
    formData.append('title', values?.title);
    formData.append('points', values?.points);
    formData.append('translation', values?.translation);
    formData.append('arabic', values?.arabic);
    if (values?.subtitle?.trim()) formData.append('subtitle', values.subtitle.trim());
    if (values?.transliteration?.trim()) {
      formData.append('transliteration', values.transliteration.trim());
    }
    if (audioFile) formData.append('audio', audioFile);

    mutate(formData);
  };

  return (
    <div className="w-full h-full overflow-y-auto px-3 tabletminSm:px-6 py-5">
      <div
        className="w-full rounded-[10px] px-4 tabletminSm:px-[35px] py-[25px] tabletminSm:py-[32px] flex flex-col gap-[25px]"
        style={{ background: 'rgba(239, 241, 249, 0.6)', border: '1px solid #E5E5EA' }}
      >
        <h2 className="m-0 font-[500] leading-[25px]" style={{ fontSize: '22px', color: '#000' }}>
          {heading}
        </h2>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          className="flex flex-col gap-[20px]"
        >
          <div className="flex flex-wrap gap-[20px]">
            {/* Left column */}
            <div className="flex flex-col gap-[20px] w-full tabletminSm:flex-1 tabletminSm:min-w-[280px]">
              <Form.Item
                label={<span style={LABEL_STYLE}>Title</span>}
                name="title"
                className="!mb-0"
                rules={[{ required: true, message: 'Please enter a title' }]}
              >
                <Input
                  placeholder={titlePlaceholder}
                  style={{ ...INPUT_STYLE, height: '52px' }}
                />
              </Form.Item>

              <Form.Item
                label={<span style={LABEL_STYLE}>Translation</span>}
                name="translation"
                className="!mb-0"
                rules={[{ required: true, message: 'Please enter translation' }]}
              >
                <TextArea
                  className="kalma-textarea"
                  placeholder="Translation"
                  rows={6}
                  style={{
                      resize: 'none',
                      fontSize: '16px',
                    }}
                />
              </Form.Item>
            </div>

            {/* Right column */}
            <div className="flex flex-col gap-[20px] w-full tabletminSm:flex-1 tabletminSm:min-w-[280px]">
              <Form.Item
                label={<span style={LABEL_STYLE}>Points</span>}
                name="points"
                className="!mb-0"
                rules={[
                    { required: true, message: 'Please enter points' },
                    { type: 'number', min: 0, message: 'Points cannot be negative' },
                  ]}
              >
                <InputNumber placeholder="Points" style={{ ...INPUT_STYLE, height: '52px' }} />
              </Form.Item>

              <Form.Item
                label={<span style={LABEL_STYLE}>Arabic</span>}
                name="arabic"
                className="!mb-0"
                rules={[{ required: true, message: 'Please enter Arabic text' }]}
              >
                <TextArea
                  className="kalma-textarea"
                  placeholder={arabicPlaceholder}
                  rows={6}
                  style={{
                      resize: 'none',
                      fontFamily: 'Amiri, serif',
                      fontSize: '16px',
                      direction: 'rtl',
                      textAlign: 'right',
                    }}
                />
              </Form.Item>
            </div>
          </div>

          <SupplicationExtraFields
            audioFile={audioFile}
            onAudioChange={setAudioFile}
            subtitlePlaceholder={type === 'KALMA' ? 'e.g. Kalima-e-Tayyiba' : 'e.g. Before eating'}
          />

          <Form.Item label={<span style={LABEL_STYLE}>Upload Image</span>} className="!mb-0">
            {preview ? (
              <div className="group relative w-full h-[200px] rounded-[8px] overflow-hidden bg-[#c3cad927] flex justify-center items-center">
                <AntImage
                  src={preview}
                  alt="upload preview"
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
                  className="custom-upload"
                  fileList={[]}
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  maxCount={1}
                  accept="image/*"
                  style={{
                    background: '#FFF',
                    borderRadius: '5px',
                    borderStyle: 'dashed',
                    borderColor: '#979797',
                  }}
                >
                  <CloudUploadOutlined
                    style={{ color: '#FFC700', fontSize: 30, marginBottom: 8 }}
                  />
                  <p
                    style={{
                      fontSize: 14,
                      color: '#8E8E93',
                      margin: 0,
                      textAlign: 'center',
                      lineHeight: '20px',
                    }}
                  >
                    Drag your file(s) or
                    {' '}
                    <span style={{ color: '#FFC700', fontWeight: 600 }}>browse</span>
                  </p>
                </Dragger>
              )}
          </Form.Item>

          <div className="flex justify-end">
            <Button
              htmlType="submit"
              loading={isSubmitting}
              style={{
                  background: '#F1AB16',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '4.5px',
                  height: '36px',
                  padding: '0 30px',
                  fontWeight: 500,
                  fontSize: '17px',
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

SupplicationForm.defaultProps = {
  titlePlaceholder: 'Title',
  arabicPlaceholder: 'Arabic text',
};

export default SupplicationForm;

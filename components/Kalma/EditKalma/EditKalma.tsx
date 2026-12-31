import React, { useEffect, useRef, useState } from 'react';
import {
 Button, Form, Image as AntImage, Input, InputNumber, Spin, Upload, message,
} from 'antd';
import { CloudUploadOutlined, UploadOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { getKalmaById, updateKalma } from '../../../services/kalma.service';
import { updateImage } from '../../../services/activity';
import SupplicationExtraFields from '../../Shared/SupplicationForm/SupplicationExtraFields';

const { TextArea } = Input;
const { Dragger } = Upload;

interface KalmaFormValues {
  title: string;
  points: number;
  translation: string;
  arabic: string;
  subtitle?: string;
  transliteration?: string;
}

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
};

function EditKalma() {
  const router = useRouter();
  const kalmaId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;

  const [form] = Form.useForm<KalmaFormValues>();
  const [newFilePreview, setNewFilePreview] = useState<string | undefined>(undefined);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [removeAudio, setRemoveAudio] = useState(false);

  useEffect(
    () => () => {
      if (newFilePreview) URL.revokeObjectURL(newFilePreview);
    },
    [newFilePreview],
  );

  const queryClient = useQueryClient();

  const { data: kalmaData, isLoading } = useQuery(
    ['kalma-edit', kalmaId],
    () => getKalmaById(Number(kalmaId)),
    { enabled: !!kalmaId, refetchOnWindowFocus: false },
  );

  const existingImageUrl = kalmaData?.Image?.url;
  const existingImageId = kalmaData?.imageId ?? kalmaData?.Image?.id;
  const existingSequence = kalmaData?.sequence;

  useEffect(() => {
    if (kalmaData) {
      form.setFieldsValue({
        title: kalmaData.title,
        points: kalmaData.point,
        translation: kalmaData.translation,
        arabic: kalmaData.arabic,
        subtitle: kalmaData.subtitle ?? '',
        transliteration: kalmaData.transliteration ?? '',
      });
    }
  }, [kalmaData, form]);

  const invalidateAll = () => {
    queryClient.invalidateQueries(['kalma-edit', kalmaId]);
  };

  const { mutate: mutateImage, isLoading: isImageUpdating } = useMutation(
    ({ imageId, file }: { imageId: number; file: File }) => updateImage(imageId, file),
    {
      onSuccess: () => {
        invalidateAll();
        message.success('Image updated');
      },
      onError: (err: any) => {
        message.warning(err?.response?.data?.message || 'Image could not be updated');
      },
    },
  );

  const { mutate, isLoading: isUpdating } = useMutation(
    (data: any) => updateKalma({ kalmaId: Number(kalmaId), data }),
    {
      onSuccess: (res: any) => {
        invalidateAll();
        message.success(res?.message || 'Kalma updated successfully');
        router.push('/kalmas');
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to update Kalma');
      },
    },
  );

  const onFinish = (values: KalmaFormValues) => {
    if (!newFilePreview && !existingImageUrl) {
      message.error('Please upload an image');
      return;
    }
    // form data, so a new audio file can go with it
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('arabic', values.arabic);
    formData.append('translation', values.translation);
    formData.append('points', String(values.points));
    if (existingSequence !== undefined) formData.append('sequence', String(existingSequence));
    formData.append('subtitle', values.subtitle?.trim() ?? '');
    formData.append('transliteration', values.transliteration?.trim() ?? '');
    if (audioFile) formData.append('audio', audioFile);
    else if (removeAudio) formData.append('removeAudio', 'true');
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
    if (newFilePreview) URL.revokeObjectURL(newFilePreview);
    setNewFilePreview(URL.createObjectURL(file));
    if (existingImageId) {
      mutateImage({ imageId: existingImageId, file });
    }
    e.target.value = '';
  };

  if (isLoading || !kalmaData) {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto px-6 py-5">
      <div
        className="w-full rounded-[10px] px-[35px] py-[25px] flex flex-col gap-[25px]"
        style={{ background: 'rgba(239,241,249,0.6)', border: '1px solid #E5E5EA' }}
      >
        <h2 className="m-0 font-[500] leading-[30px]" style={{ fontSize: 22 }}>
          Edit Kalma
        </h2>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="flex flex-col gap-[20px]"
        >
          <div className="flex flex-wrap gap-[20px]">
            <Form.Item
              label={<span style={LABEL_STYLE}>Title</span>}
              name="title"
              className="flex-1 mobile:flex-none mobile:w-full !mb-0"
              rules={[{ required: true, message: 'Please enter a title' }]}
            >
              <Input placeholder="Enter title" style={{ ...INPUT_STYLE, height: 52 }} />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Points</span>}
              name="points"
              className="flex-1 mobile:flex-none mobile:w-full !mb-0"
              rules={[
                { required: true, message: 'Please enter points' },
                { type: 'number', min: 0, message: 'Points cannot be negative' },
              ]}
            >
              <InputNumber
                placeholder="Points"
                style={{ ...INPUT_STYLE, height: 52, width: '100%' }}
              />
            </Form.Item>
          </div>

          <div className="flex flex-wrap gap-[20px]">
            <Form.Item
              label={<span style={LABEL_STYLE}>Translation</span>}
              name="translation"
              className="flex-1 mobile:flex-none mobile:w-full !mb-0"
              rules={[{ required: true, message: 'Please enter translation' }]}
            >
              <TextArea
                placeholder="Translation"
                rows={6}
                style={{
                  resize: 'none',
                  fontSize: '16px',
                }}
              />
            </Form.Item>

            <Form.Item
              label={<span style={LABEL_STYLE}>Arabic</span>}
              name="arabic"
              className="flex-1 mobile:flex-none mobile:w-full !mb-0"
              rules={[{ required: true, message: 'Please enter Arabic text' }]}
            >
              <TextArea
                placeholder="Arabic text"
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

          <SupplicationExtraFields
            audioFile={audioFile}
            onAudioChange={setAudioFile}
            existingAudioUrl={
              !removeAudio && kalmaData?.Audio?.url
                ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${kalmaData.Audio.url.replace(/\\/g, '/')}`
                : null
            }
            onRemoveExisting={() => setRemoveAudio(true)}
            subtitlePlaceholder="e.g. Kalima-e-Tayyiba"
          />

          <Form.Item label={<span style={LABEL_STYLE}>Upload Image</span>} className="!mb-0">
            {newFilePreview || existingImageUrl ? (
              <div className="group relative w-full h-[200px] rounded-[8px] overflow-hidden bg-[#c3cad927]">
                <AntImage
                  src={
                    newFilePreview
                    || `${process.env.NEXT_PUBLIC_BACKEND_URL}/${existingImageUrl?.replace(/\\/g, '/')}`
                  }
                  alt="kalma"
                  wrapperStyle={{ display: 'block', width: '100%', height: '100%' }}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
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
                  background: '#FFF',
                  borderRadius: 8,
                  borderStyle: 'dashed',
                  borderColor: '#D5D7E0',
                }}
              >
                <p className="ant-upload-drag-icon !mb-2">
                  <CloudUploadOutlined
                    style={{ color: isImageUpdating ? '#ccc' : '#F5A623', fontSize: 36 }}
                  />
                </p>
                <p style={{ fontSize: 14, color: '#595959', margin: 0 }}>
                  {isImageUpdating ? (
                    'Uploading...'
                  ) : (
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
                background: '#F1AB16',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 8,
                height: 44,
                padding: '0 40px',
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

export default EditKalma;

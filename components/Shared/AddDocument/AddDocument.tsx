import { CloseOutlined, PlusOutlined } from '@ant-design/icons';
import {
 Button, Form, Image, message, Upload,
} from 'antd';
import React, { useRef } from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { deleteFile } from '../../../services/units';
import { updateLessonDoc } from '../../../services/lesson';
import { getFileName } from '../../../utils/getFileName';

function AddDocument({
  uploadedFiles,
  setUploadedFiles,
  refetch,
  isEdit = false,
  existingDocs,
  setExistingDocs,
 }: any) {
  const [form] = Form.useForm();
  const router = useRouter();
  const processedFilesRef = useRef(new Set()); // Track processed files by their uid

  const { id: lessonId } = router.query;
  // Mutation for deleting student note files
  const { mutate: onDeleteDoc, isLoading: isDeleting } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: (res, fileId) => {
        message.success(res?.message);
        // Remove from existing files
        setExistingDocs((prev: any) => prev.filter((file: any) => file?.id !== fileId));
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to delete file');
      },
    },
  );
  // Mutation for uploading new student note files (one at a time)
  const { mutate: onUploadNewDoc, isLoading: isUploading } = useMutation(
    (formData: FormData) => updateLessonDoc({ id: Number(lessonId), data: formData }),
    {
      onSuccess: (res) => {
        message.success(res?.message);
        refetch(); // Refetch to get updated data
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to upload file');
      },
    },
  );
  const onDocumentChange = (value: any) => {
    const currentFileList = value?.fileList || [];

    // Filter out files that have already been processed
    const newFiles = currentFileList.filter((file: any) => {
      const fileId = file.uid;
      if (processedFilesRef.current.has(fileId)) {
        return false; // Already processed
      }

      // Only process files that have originFileObj (newly selected files)
      if (file.originFileObj) {
        processedFilesRef.current.add(fileId);
        return true;
      }
      return false;
    });

    if (newFiles.length > 0) {
      if (isEdit && lessonId) {
        // Upload each new file
        newFiles?.forEach((file: any) => {
          const formData = new FormData();
          formData.append('document', file?.originFileObj);
          onUploadNewDoc(formData);
        });
      } else {
        // For add mode, just update the state
        const allFiles = currentFileList
          .map((item: any) => item?.originFileObj)
          .filter(Boolean);
        form.setFieldsValue({ document: currentFileList });
        setUploadedFiles(allFiles);
      }
    }
  };

  const getUploadFileList = (): any => uploadedFiles?.map((file: any, index: number) => ({
      uid: String(index),
      name: file?.name,
      status: 'done',
      originFileObj: file,
    }));
  const removeDocument = (index: number) => {
    const newFiles = uploadedFiles?.filter((_: any, i: any) => i !== index);
    setUploadedFiles(newFiles);
    // Also remove from processed files tracking
    const fileList = getUploadFileList();
    if (fileList[index]) {
      processedFilesRef.current.delete(fileList[index].uid);
    }
  };

  const tagColors = [
    'bg-orange-500',
    'bg-yellow-400',
    'bg-green-400',
    'bg-blue-400',
    'bg-purple-400',
    'bg-pink-400',
    'bg-red-400',
  ];

  const getRandomColor = (index: number) => tagColors[index % tagColors.length];

  return (
    <div className="px-3 pb-3 w-full flex justify-between items-center gap-4">
      {/* Fixed-width Icon + Label */}
      <div className="flex items-center w-[200px] tablet:w-[150px] shrink-0">
        <Image
          alt="document"
          src="/assets/icons/document.svg"
          preview={false}
          width={30}
          height={30}
        />
        <span className="text-[12px] font-medium whitespace-nowrap">Document</span>
      </div>

      {/* Upload + Chips */}
      <Form.Item
        name="document"
        className="w-full"
        style={{ marginBottom: 0 }}
      >
        <div className="flex flex-wrap gap-2 w-full">
          <Upload
            multiple
            onChange={onDocumentChange}
            fileList={getUploadFileList()}
            showUploadList={false}
            className="cursor-pointer"
          >
            <Button
              className="flex justify-center items-center text-[14px] font-[500] !text-text_color border-hidden bg-[#C7C7CC] py-[10px] rounded-[21px] px-[15px] hover:!bg-[#C7C7CC] !min-w-fit"
              loading={isDeleting || isUploading}
            >
              {isDeleting || isUploading ? 'Loading...' : 'Add'}
              {!(isDeleting || isUploading) && <PlusOutlined />}
            </Button>
          </Upload>

          {/* Existing files */}
          {isEdit
        && existingDocs?.map((file: any, index: number) => (
          <div
            key={`existing-${file?.id}`}
            className={`flex items-center text-black px-3 py-1 rounded-full ${getRandomColor(index)} gap-2`}
          >
            <span
              className="truncate font-medium max-w-[40px] overflow-hidden whitespace-nowrap block cursor-pointer"
              title={getFileName(file?.url)}
            >
              {getFileName(file?.url)}
            </span>
            <CloseOutlined
              onClick={() => onDeleteDoc(file?.id)}
              className="cursor-pointer"
            />
          </div>
        ))}

          {/* New files */}
          {uploadedFiles?.map((file: any, index: number) => (
            <div
              key={file?.uid || `new-${index}`}
              className={`flex items-center text-black px-3 py-1 rounded-full ${getRandomColor(
            (existingDocs?.length || 0) + index,
          )} gap-2`}
            >
              <span
                className="truncate font-medium max-w-[80px] whitespace-nowrap overflow-hidden block"
                title={file?.name}
              >
                {file?.name}
              </span>
              <CloseOutlined
                onClick={() => removeDocument(index)}
                className="cursor-pointer"
              />
            </div>
      ))}
        </div>
      </Form.Item>
    </div>
  );
}

export default AddDocument;

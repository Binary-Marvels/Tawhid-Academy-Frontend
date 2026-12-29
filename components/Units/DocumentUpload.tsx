import { CloseOutlined } from '@ant-design/icons';
import { Image, message } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { deleteFile, updateUnitDocs } from '../../services/units';
import SingleDocument from '../Courses/SingleDocument';

function UnitDocumentUpload({ initialValues, refetch }: any) {
  const { mutate: deleteDoc } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success(responseMessage);
        refetch();
      },
      onError: (err: any) => {
        message.error(err?.response?.data.message);
      },
    },
  );

  const { mutate: addDoc, isLoading: AddDocLoading } = useMutation(
    (data: any) => updateUnitDocs({ unitId: initialValues?.id, data }),
    {
      onSuccess: (res) => {
        refetch();
        message.success(res?.message);
      },
      onError: (err: any) => {
        message.error(err?.response?.data.message);
      },
    },
  );

  const removeFileArrayDelete = (fileId: number) => {
    deleteDoc(fileId);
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

  function getRandomColor(index: number) {
    return tagColors[index % tagColors.length];
  }

  return (
    <div className="px-3 pb-3 w-full flex items-start gap-4">
      {/* Icon + Label */}
      <div className="flex items-center w-[200px] tablet:w-[150px] shrink-0">
        <Image
          alt=""
          src="/assets/icons/document.svg"
          loading="lazy"
          width={30}
          height={30}
          preview={false}
        />
        <div className="text-[12px] font-medium">Document</div>
      </div>

      {/* Document Upload + List */}
      <div className="flex-1 flex flex-wrap items-start gap-2">
        <SingleDocument
          title="document"
          AddDocLoading={AddDocLoading}
          addDoc={addDoc}
          mutate
        />
        {initialValues?.Document?.map((file: any, index: number) => (
          <div
            key={file?.id}
            className={`flex items-center text-black px-3 py-1 rounded-full ${getRandomColor(
                index,
              )} gap-2`}
          >
            <span className="truncate font-medium max-w-[80px] whitespace-nowrap overflow-hidden block">
              {file?.url}
            </span>
            <CloseOutlined
              onClick={() => removeFileArrayDelete(file?.id)}
              className="cursor-pointer hover:text-red-600"
            />
          </div>
          ))}
      </div>
    </div>
  );
}

export default UnitDocumentUpload;

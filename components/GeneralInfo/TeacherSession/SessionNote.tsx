import {
 Button, Image, message as antdMessage, Popconfirm,
} from 'antd';
import React from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useMutation } from 'react-query';
import { DeleteFilled } from '@ant-design/icons';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { deleteSessionNote } from '../../../services/session';

dayjs.extend(relativeTime);
export default function SessionNote({
  type,
  title,
  desc,
  time,
  onEdit,
  color,
  id,
  refetch,
}: {
  type: string;
  title: string;
  desc: string;
  time: string | undefined;
  onEdit: any;
  color: string;
  refetch: any;
  id: number | undefined;
}) {
  const formattedTime = dayjs(time)?.fromNow();
  const { mutate, isLoading } = useMutation(deleteSessionNote, {
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      antdMessage.success(responseMessage);
      refetch();
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error(errorMessage);
    },
  });

  return (
    <div className="w-[236px] h-[103px] rounded-[10px] border-[1px] border-solid border-[#D5D5D5] bg-[#fff] p-[10px] py-[6px] relative ">
      <div className="flex flex-col justify-between gap-[7px]">
        {/* Header */}
        <div className="flex items-center justify-between pb-1">
          <span
            className="text-white text-[12px] px-[6px] py-[3px] leading-[14px] rounded-[4.5px] font-normal"
            style={{ backgroundColor: color }}
          >
            {type}
          </span>
          <div className="flex itecms-center gap-1">
            <Popconfirm
              title="Are you sure you want to delete this note?"
              onConfirm={() => mutate(id)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                disabled={isLoading}
                className="!w-[20px] !p-0 px-2px !h-[20px] rounded-[2px] !cursor-pointer bg-[#C7C7CC] hover:!bg-[#C7C7CC]"
                aria-label="Delete subject"
              >
                <DeleteFilled className="text-[10px] !text-[#ffffff]" />
              </Button>
            </Popconfirm>
            <Button
              onClick={onEdit}
              icon={(
                <div className="flex justify-center items-center">
                  <Image
                    width={12}
                    height={12}
                    src="/assets/icons/pencil.svg"
                    alt="edit"
                    preview={false}
                  />
                </div>
              )}
              className="!w-[20px] !h-[20px] rounded-[2px] !cursor-pointer bg-[#C7C7CC] hover:!bg-[#C7C7CC]"
            />
          </div>
        </div>

        {/* Title */}
        <p className="font-[400] text-[14px] text-[#000] leading-[14px] line-clamp-1">{title}</p>

        {/* Description */}
        <p className="font-[400] text-[12px] text-[#000] leading-[12px] line-clamp-2">{desc}</p>

        {/* Footer (time) */}
        <p className="font-[400] text-[10px] text-[#8E8E93] leading-[12px] absolute right-[10px] bottom-[3px]">
          {formattedTime}
        </p>
      </div>
    </div>
  );
}

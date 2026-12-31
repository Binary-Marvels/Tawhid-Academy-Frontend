import React from 'react';
import {
  CheckCircleFilled, DeleteOutlined, EditOutlined, MoreOutlined,
} from '@ant-design/icons';
import {
  Button, Image, message, Popconfirm, Popover,
} from 'antd';
import { useRouter } from 'next/router';
import { useMutation, useQueryClient } from 'react-query';
import { deleteDua, DuaItem } from '../../../services/dua.service';
import { getLoginUser } from '../../../utils/loginUser';

function DuaCard({ dua }: { dua: DuaItem }) {
  const router = useRouter();
  const isCompleted = dua.DuaAttempts?.[0]?.status === 'COMPLETED';
  const { loginUserRole } = getLoginUser();
  const queryClient = useQueryClient();

  const imageSrc = dua.Image?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${dua.Image.url.replace(/\\/g, '/')}`
    : '/assets/icons/dua.svg';

  const { mutate: handleDelete } = useMutation(
    () => deleteDua(dua.id),
    {
      onSuccess: (res: any) => {
        queryClient.invalidateQueries({ queryKey: ['get-all-duas'] });
        message.success(res?.message || 'Dua deleted successfully');
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'An error occurred');
      },
    },
  );

  const popoverContent = (
    <div style={{ minWidth: '150px' }}>
      <Button
        type="text"
        icon={<EditOutlined className="!text-[#F1AB16] !text-[14px]" />}
        className="!flex !items-center !gap-[10px] !w-full !text-left !rounded-lg hover:!bg-[#FDF3DC]"
        style={{
          color: '#F1AB16', fontSize: 13, fontWeight: 500, padding: '9px 12px', height: 'auto',
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          router.push(`/duas/edit-dua?id=${dua.id}`);
        }}
      >
        Edit Dua
      </Button>

      <div className="mx-2 my-1" style={{ height: '1px', background: '#F0F0F0' }} />

      <Popconfirm
        title="Are you sure you want to delete this Dua?"
        onConfirm={(e) => {
          e?.stopPropagation();
          handleDelete();
        }}
        onCancel={(e) => e?.stopPropagation()}
        okText="Yes"
        cancelText="No"
        okButtonProps={{ danger: true }}
      >
        <Button
          type="text"
          icon={<DeleteOutlined className="!text-red-500 !text-[14px]" />}
          className="!flex !items-center !gap-[10px] !w-full !text-left !rounded-lg hover:!bg-red-50"
          style={{
            color: '#ef4444', fontSize: 13, fontWeight: 500, padding: '9px 12px', height: 'auto',
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          Delete Dua
        </Button>
      </Popconfirm>
    </div>
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/duas/view-dua?id=${dua.id}`)}
      onKeyDown={(e) => e.key === 'Enter' && router.push(`/duas/view-dua?id=${dua.id}`)}
      className="relative flex items-center gap-3 w-full h-[74px] px-[15px] py-3 rounded-[10px] cursor-pointer transition-opacity duration-200 hover:opacity-80"
      style={{ background: 'rgba(255, 183, 37, 0.07)', border: '1px solid #FFB725' }}
    >
      <Image
        src={imageSrc}
        alt={dua.title}
        width={48}
        height={48}
        preview={false}
        className="rounded-full object-cover shrink-0"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-[14px] font-[500] text-black truncate m-0">
          {dua.title}
        </h3>
        <p className="text-[11px] text-[#5C5E64] truncate m-0">
          {dua.arabic}
        </p>
      </div>

      {isCompleted && (
        <CheckCircleFilled
          title="Completed"
          aria-label="Completed"
          className="!text-[#16a34a] !text-[22px] shrink-0"
        />
      )}

      {(loginUserRole === 'ADMIN' || loginUserRole === 'LMS_MANAGER') && (
      <Popover
        content={popoverContent}
        placement="bottomRight"
        overlayInnerStyle={{ padding: '6px', borderRadius: '10px', minWidth: '160px' }}
        overlayStyle={{ zIndex: 1050 }}
      >
        <Button
          className="flex justify-center cursor-pointer items-center w-[20px] h-[20px] !border-none !bg-transparent !shadow-none shrink-0"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          icon={<MoreOutlined className="!text-[#5C5E64] !text-[18px]" />}
        />
      </Popover>
)}
    </div>
  );
}

export default DuaCard;

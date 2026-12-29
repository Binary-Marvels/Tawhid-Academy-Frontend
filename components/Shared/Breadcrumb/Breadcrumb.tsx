import React from 'react';
import { Breadcrumb, Tooltip } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useHistoryStore from '../../../store/breadcrums.store';

function Breadcrumbs() {
  const router = useRouter();
  const history = useHistoryStore((state) => state?.history);

  const currentPath = (() => {
    const pathWithoutQuery = router?.asPath?.split('?')[0];
    const id = router?.query?.id;
    return id ? `${pathWithoutQuery}?id=${id}` : pathWithoutQuery;
  })();

  const formatBreadcrumbLabel = (label?: string) => {
    if (!label) return '';

    return label
      ?.split(' ')
      ?.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      ?.join(' ');
  };

  return (
    <div className="px-4 py-2">
      <Breadcrumb
        items={history
          ?.filter((item) => !item?.label?.toLowerCase()?.includes('create')) // 🚀 remove create routes
          ?.map((item) => ({
            title: (
              <Tooltip title={item?.label}>
                <span className="cursor-pointer">
                  <Link href={item?.href}>
                    <span
                      className={`inline-block max-w-[150px] truncate ${
                        item?.href === currentPath ? 'text-primary_color' : ''
                      }`}
                    >
                      {formatBreadcrumbLabel(item?.label)}
                    </span>
                  </Link>
                </span>
              </Tooltip>
            ),
          }))}
      />
    </div>
  );
}

export default Breadcrumbs;

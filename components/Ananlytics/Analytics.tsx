import React, { useEffect } from 'react';
import { Tabs, TabsProps } from 'antd';
import { useRouter } from 'next/router';
import Stats from './Stats/Stats';
import Report from './Report/Report';
import PerformanceReport from './Performance/PerformanceReport';
import DemoReport from './DemoReport/DemoReport';

function Analytics() {
  const router = useRouter();
  const { key } = router.query;
  const { asPath } = router;

  const tabsItems: TabsProps['items'] = [
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <div>Salary</div>
        </div>
      ),
      key: 'salary',
      children: <Report />,
    },
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <div>Stats</div>
        </div>
      ),
      key: 'stats',
      children: <Stats />,
    },
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <div>Demo</div>
        </div>
      ),
      key: 'demoReport',
      children: <DemoReport />,
    },
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <div>Performance</div>
        </div>
      ),
      key: 'performance',
      children: <PerformanceReport />,
    },
  ];

  const handleOnChange = (e: string) => {
    router.replace({
      pathname: router.pathname,
      query: `key=${e}`,
    });
  };

  useEffect(() => {
    if (asPath === '/analytics') {
      router.push('/analytics?key=salary');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asPath]);

  return (
    <div className="w-full pl-[10px]">
      {/* <Report /> */}
      <Tabs
        onChange={(e) => handleOnChange(e)}
        activeKey={String(key)}
        items={tabsItems}
        className="px-[10px]"
      />
    </div>
  );
}

export default Analytics;

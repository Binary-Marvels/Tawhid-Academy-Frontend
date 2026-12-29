import type { TabsProps } from 'antd';
import { TabInterface } from '../UserTable.interface';

export const userTabs: TabsProps['items'] = [
  {
    key: '',
    label: 'All User',
  },
  {
    key: 'HR',
    label: 'HR',
  },
  {
    label: 'Students',
    key: 'STUDENT',
  },
  {
    label: 'Teachers',
    key: 'TEACHER',
  },
  {
    label: 'Agents',
    key: 'AGENT',
  },
  {
    label: 'Schedulers',
    key: 'SCHEDULER',
  },
  {
    key: 'ADMIN',
    label: 'Admin',
  },
];

export const TabsUserSelect: TabInterface[] = [
  {
    label: 'All User',
    value: '',
  },
  {
    label: 'HR',
    value: 'HR',
  },
  {
    label: 'Students',
    value: 'STUDENT',
  },
  {
    label: 'Teachers',
    value: 'TEACHER',
  },
  {
    label: 'Agents',
    value: 'AGENT',
  },
  {
    label: 'Schedulers',
    value: 'SCHEDULER',
  },
  {
    value: 'ADMIN',
    label: 'Admin',
  },
];

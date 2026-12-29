import React from 'react';
import { useQuery } from 'react-query';
import { Form, Select } from 'antd';
import { getMushaf } from '../../../../services/mushaf';

function MushafCourseField({ initialValue }: { initialValue?: number }) {
  const { data, isLoading } = useQuery(['getMushaf'], () => getMushaf(), {
    refetchOnWindowFocus: false,
  });

  const mushafOptions = data?.mushaf?.map((item: any) => ({
    key: item?.id,
    label: item?.title,
    value: item?.id,
  })) || [];

  return (
    <Form.Item
      label="Mushaf Course"
      name="mushaf"
      initialValue={initialValue}
      className="w-full input h-full"
    >
      <Select
        placeholder="Mushaf Course"
        loading={isLoading}
        allowClear
        showSearch
        optionFilterProp="label"
        style={{ width: '100%', height: '30px' }}
        options={mushafOptions}
      />
    </Form.Item>
  );
}

MushafCourseField.defaultProps = {
  initialValue: undefined,
};

export default MushafCourseField;

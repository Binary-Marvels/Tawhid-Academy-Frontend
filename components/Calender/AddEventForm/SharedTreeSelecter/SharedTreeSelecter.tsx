import {
 Button, Form, TreeSelect, message,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import { useStore } from '../../../../store/store';
import { TotalCountsUsersAvailable } from '../AddEventInterface';
import { TimeZoneOption } from '../../../../utils/calenderDropdownOptions.utils';

function SharedTreeSelector({
  name,
  treeData,
  teacherId,
  placeholder,
  handleSearch,
  // maxTagCount,
  multiple,
  loading,
  counts,
  updateRowField,
  rowIndex,
  initialTimezone,
  isTimezone,
  form,
  disabled,
  slotTypeValue,
}: {
  disabled: boolean;
  name: string;
  multiple: boolean;
  // maxTagCount?: number;
  placeholder: string;
  treeData: TimeZoneOption[] | null;
  teacherId?: number;
  rowIndex?: number;
  loading: boolean;
  handleSearch?: (value: string) => void | undefined;
  counts?: TotalCountsUsersAvailable;
  updateRowField?: (index: number, field: any, value: any) => void;
  initialTimezone?: string;
  isTimezone?: boolean;
  form?: any;
  slotTypeValue?: string | null;
}) {
  const [value, setValue] = useState<any>();
  const [presistTreeData, setPresistTreeData] = useState<any>();
  const [roleSelections, setRoleSelections] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>();

  const setTimezone = useStore((state: any) => state.setTimezone);
  const setOffset = useStore((state: any) => state.setOffset);

  const handleSearchDefault = (res: string) => {
    if (handleSearch) {
      handleSearch(res);
    }
  };

  const getRoleForValue = (val: any, data: any) => {
    // eslint-disable-next-line max-len
    const foundItem = data.find((item: any) => item.children?.some((child: any) => child.value === val));

    return foundItem ? foundItem.value : null;
  };

  const handleLoadMore = async (nodeValue: string, nextFrom: number) => {
    setIsLoading(true);

    setTimeout(() => {
      if (Array.isArray(treeData)) {
        const foundItem: any = treeData.find((item) => item.value === nodeValue);

        if (foundItem?.children?.length > 0) {
          setOffset({
            role: nodeValue?.toLocaleUpperCase(),
            skip: nextFrom,
            take: 10,
          });
        }
      }
      setIsLoading(false);
    }, 2000);
  };
  const deduplicateByValue = (arr: any[]) => {
    const seen = new Set();
    return arr?.filter((item) => {
      if (seen?.has(item?.value)) {
        return false;
      }
      seen?.add(item?.value);
      return true;
    });
  };
  const renderTreeNodes = (data: any) => data?.map((item: any) => {
      if (item.children) {
        const childrenToShow = item.children.map((child: any) => {
          const isDisabled = roleSelections
            && roleSelections[item?.value]
            && roleSelections[item?.value] !== child?.value;
          return {
            ...child,
            disabled:
              slotTypeValue === 'MEETING'
              || slotTypeValue === 'TRAINING'
              || slotTypeValue === 'INTERVIEW'
                ? false
                : isDisabled,
          };
        });

        const roleCounts = counts?.find((c: any) => c.role.toLowerCase() === item?.value);
        const deduplicatedChildren = deduplicateByValue([
          ...renderTreeNodes(childrenToShow),
          ...(roleCounts?.nextFrom
            ? [
                {
                  title: (
                    <Button
                      loading={isLoading}
                      disabled={isLoading}
                      type="link"
                      onClick={() => handleLoadMore(item?.value, roleCounts?.nextFrom)}
                    >
                      {isLoading ? 'Loading...' : 'Load More'}
                    </Button>
                  ),
                  value: `load-more-${item?.value}`,
                  selectable: false,
                },
              ]
            : []),
        ]);

        return {
          ...item,
          children: deduplicatedChildren,
        };
      }
      return item;
    });

  const onChange = (newValue: any) => {
    if (name === 'timeZone') {
      setTimezone(newValue);
    }
    const newValues = Array.isArray(newValue) ? newValue : [newValue];
    let isValidSelection = true;
    let newRoleSelections = { ...roleSelections };

    newValues.forEach((val) => {
      const role = getRoleForValue(val, treeData);

      if (role) {
        if (
          newRoleSelections[role]
          && newRoleSelections[role] !== val
          && slotTypeValue !== 'MEETING'
          && slotTypeValue !== 'INTERVIEW'
          && slotTypeValue !== 'TRAINING'
        ) {
          message.error({
            content: 'Only one user can be selected from each role',
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
          isValidSelection = false;
        } else {
          newRoleSelections = { ...newRoleSelections, [role]: val };
        }
      }
    });

    Object.keys(newRoleSelections).forEach((role) => {
      if (!newValues.includes(newRoleSelections[role])) {
        newRoleSelections[role] = null;
      }
    });
    if (isValidSelection) {
      setRoleSelections(newRoleSelections);
      setValue(newValues);
      setPresistTreeData(renderTreeNodes(treeData));
    } else {
      setValue(value);
    }
  };

  useEffect(() => {
    if (treeData) {
      setPresistTreeData(renderTreeNodes(treeData));
    }
    return () => {
      setPresistTreeData([]);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [treeData, roleSelections, isLoading]);

  useEffect(() => {
    if (updateRowField && rowIndex != null && value != null) {
      updateRowField(rowIndex, 'users', value);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, rowIndex]);

  useEffect(() => {
    if (isTimezone && initialTimezone) {
      setTimezone(initialTimezone);
      form.setFieldsValue({
        timeZone: initialTimezone || null,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, initialTimezone]);

  // Functions to modify the _ in the titles
  const modifyTitles = (data: any) => data?.map((item: any) => {
      if (item.value !== 'load-more-teacher') {
        // Replace underscores with spaces in the title
        item.title = item?.title?.replaceAll('_', ' ');
        // If there are children, recursively modify their titles
        if (item?.children && item?.children?.length > 0) {
          item.children = modifyTitles(item?.children);
        }

        return item;
      }
      return item;
    });

  const modifiedData = modifyTitles(presistTreeData);

  return (
    <div className="w-full">
      <Form.Item
        name={name}
        key={rowIndex}
        className={
          multiple
            ? 'w-full customSelecter !mb-[0px]'
            : 'w-full maxWidthSelecter customSelecter !mb-[0px]'
        }
        rules={[{ required: true, message: `Please enter your ${name}!` }]}
        initialValue={
          !isTimezone && treeData?.some((child: any) => Number(child?.value) === Number(teacherId))
            ? [teacherId]
            : undefined
        }
      >
        <TreeSelect
          key={rowIndex}
          style={{
            width: '100%',
            padding: '0px',
          }}
          dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
          placeholder={placeholder}
          allowClear
          onSearch={(e) => handleSearchDefault(e)}
          showSearch
          labelInValue
          multiple={multiple}
          // maxTagCount={maxTagCount}
          treeExpandAction="click"
          filterTreeNode={false}
          className="userTreeSelector !shadow-none !outline-none"
          treeData={modifiedData}
          value={value}
          onChange={onChange}
          loading={loading}
          suffixIcon={
            loading ? <LoadingOutlined style={{ color: 'blue' }} /> : <DownOutlined /> // Change the color here
          }
          disabled={disabled}
        />
      </Form.Item>
    </div>
  );
}

// Add defaultProps to satisfy ESLint rule //
SharedTreeSelector.defaultProps = {
  // maxTagCount: 0,
  teacherId: 0,
  rowIndex: 0,
  handleSearch: () => {},
  updateRowField: () => {},
  counts: [],
  initialTimezone: null,
  isTimezone: false,
  form: false,
  slotTypeValue: null,
};

export default SharedTreeSelector;

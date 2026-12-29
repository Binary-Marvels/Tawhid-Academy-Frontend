import { CloseOutlined } from '@ant-design/icons';
import {
  Button,
  Form,
  Image,
  DatePicker,
  Select,
  message,
  TimePicker,
} from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { updateBulk } from '../../../services/slot.utils';
import {
  status,
  timeZoneOptionModel,
} from '../../../utils/calenderDropdownOptions.utils';
import { tzToUtcConvertor } from '../../../utils/calender.utils';

type TimeZoneOption = {
  value: string;
  title: string;
  selectable?: boolean;
  children?: TimeZoneOption[];
};

dayjs.extend(utc);
dayjs.extend(timezone);

const { RangePicker } = DatePicker;
function BulkUpdateForm({ handleCancel, user, setIsModalVisible }: any) {
  const [form] = Form.useForm();
  const { mutate } = useMutation('update-bulk', updateBulk, {
    onSuccess: (res) => {
      message.success(res.message);
      setIsModalVisible(false);
      form.resetFields();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
      setIsModalVisible(false);
    },
  });
  const getTimeZoneLabel = (
    tz: string,
    options: TimeZoneOption[],
  ): string | null => {
    // eslint-disable-next-line no-restricted-syntax
    for (const option of options) {
      // Check if this option has a direct match
      if (option?.value === tz) {
        return option?.title;
      }

      // If there are children, recursively check them
      if (option?.children) {
        const childResult = getTimeZoneLabel(tz, option?.children);
        if (childResult) return childResult;
      }
    }

    // If not found, return null
    return null;
  };

  const statuses = status
    .filter(
      (option) => option?.value !== 'SCHEDULED' && option?.value !== 'COMPLETE',
    )
    .map(({ label, value }) => ({ label, value }));

  const onFinish = (values: any) => {
    // eslint-disable-next-line @typescript-eslint/no-shadow
    const { dateRange, time: timeRange, status } = values;

    // Convert the selected date range to the user's timezone
    const userTimezone = user?.Student?.timezone.split('-')[0];
    const startDate = dayjs(dateRange[0]).tz(userTimezone).format();
    const endDate = dayjs(dateRange[1]).tz(userTimezone).format();
    const startTimeStr = dayjs(timeRange[0]).format('');
    const endTimeStr = dayjs(timeRange[1]).format('');

    const startTime = tzToUtcConvertor({
      timeStr: startTimeStr,
      timezone: userTimezone,
      orgDate: startDate,
    });

    const endTime = tzToUtcConvertor({
      timeStr: endTimeStr,
      timezone: userTimezone,
      orgDate: startDate,
    });

    const payload = {
      userId: user?.id,
      startDate,
      endDate,
      status,
      startTime,
      endTime,
    };

    mutate(payload);
  };
  const disabledDate = (current: any) => current && current < dayjs().startOf('day');
  const handleTimeOk = (item: any) => {
    const value: any = item;

    const selectedTime: any = value && dayjs(value[0]);

    const getSelectedMinutes = selectedTime.minute();
    let newMinutes;
    if (getSelectedMinutes !== 30) {
      newMinutes = 0;
    }
    const startDateTime: any = selectedTime
      && (newMinutes === 0 ? selectedTime.minute(0) : selectedTime);
    const endDateTime: any = startDateTime.add(30, 'minute');

    if (!(value[0] && value[1])) {
      form.setFieldValue('time', [startDateTime, endDateTime]);
    }
  };
  const timezoneLabel = getTimeZoneLabel(
    user?.Student?.timezone,
    timeZoneOptionModel,
  );
  return (
    <Form
      onFinish={onFinish}
      // disabled={isLoading}
      autoComplete="new-password"
      form={form}
    >
      <div
        className="flex p-2 justify-between items-center w-full mt-[5px] mr-[10px] gap-x-2"
        style={{ borderBottom: ' 2px solid  #F5F6F7' }}
      >
        <div className="font-medium">Regular, Coverup, Demo - Scheduled will be affected!</div>
        <Button
          className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer"
          onClick={handleCancel}
        >
          <CloseOutlined />
        </Button>
      </div>
      <div className="flex justify-center items-center w-full flex-col editForm">
        <div
          className="flex justify-center items-center py-[10px] px-[20px] w-full"
          style={{ borderBottom: ' 2px solid  #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/user.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          <div
            // name="student"
            className="w-full maxWidthSelecter customSelecter !mb-[0px] "
          >
            {/* <Input disabled /> */}
            <div className="w-full h-full bg-[#f5f5f5] py-[10px] rounded-md font-semibold pl-4 text-gray-500">
              {user?.Student?.firstName}
              {' '}
              {user?.Student?.lastName}
              {' '}
              (
              {user?.username}
              )
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center items-center w-full flex-col editForm">
        <div
          className="flex justify-center items-center py-[10px] px-[20px] w-full"
          style={{ borderBottom: ' 2px solid  #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/timeZone.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          <div
            // name="student"
            className="w-full maxWidthSelecter customSelecter !mb-[0px] "
          >
            {/* <Input disabled /> */}
            <div className="w-full h-full bg-[#f5f5f5] py-[10px] rounded-md font-semibold pl-4 text-gray-500">
              {timezoneLabel}
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center items-center w-full mobile:flex-col">
        <div
          className="flex justify-center items-center py-[10px] px-[20px] border w-full"
          style={{ borderBottom: ' 2px solid  #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/status.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          <Form.Item
            name="status"
            className="w-full customSelecter !mb-[0px]"
            rules={[
              {
                required: true,
                message: 'Please select status!',
              },
            ]}
          >
            <Select
              // disabled={
              //   slotTypeValue === 'TEACHER_ON_LEAVE'
              //   || slotTypeValue === 'STUDENT_ON_LEAVE'
              //   || editableEvent?.extendedProps?.slotType === 'LEAVE'
              //   || editableEvent?.extendedProps?.slotType === 'BREAK'
              //   || getMe?.role === 'STUDENT'
              //   || getMe?.role === 'TEACHER'
              // }
              placeholder="Status"
              className="!shadow-none !outline-none"
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={statuses}
            />
          </Form.Item>
        </div>
      </div>
      <div className="flex justify-center items-center w-full flex-col">
        <div
          className="flex justify-center items-center py-[10px] px-[20px] w-full"
          style={{ borderBottom: '2px solid #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/date.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          <Form.Item
            name="dateRange"
            className="w-full maxWidthSelecter customSelecter !mb-[0px] !bg-[#f5f5f5]"
            rules={[
              {
                required: true,
                message: 'Please select start and end date!',
              },
            ]}
          >
            <RangePicker
              className="w-full !rounded-md !border-none !shadow-none !outline-none"
              style={{ height: '40px' }}
              disabledDate={disabledDate}
            />
          </Form.Item>
        </div>
      </div>
      <div className="flex justify-center items-center w-full flex-col">
        <div
          className="flex justify-center items-center py-[10px] px-[20px] w-full"
          style={{ borderBottom: '2px solid #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/time.svg"
              alt="time"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          <Form.Item
            name="time"
            className="w-full maxWidthSelecter customSelecter !mb-[0px] !bg-[#f5f5f5]"
            rules={[
              {
                required: true,
                message: 'Please select start and end time!',
              },
            ]}
          >
            <TimePicker.RangePicker
              className="w-full !rounded-md !border-none !shadow-none !outline-none"
              format="h:mm a"
              minuteStep={30}
              use12Hours
              style={{ height: '40px' }}
              onOk={(value: any) => {
                handleTimeOk(value);
                form.validateFields(['time']);
              }}
            />
          </Form.Item>
        </div>
      </div>
      <div className="flex justify-end items-end gap-x-[10px] w-full px-[20px] py-[10px]">
        <Button danger onClick={handleCancel} type="primary">
          Cancel
        </Button>
        {' '}
        <div className="w-fit flex gap-x-[10px] items-center justify-end">
          <Button type="primary" htmlType="submit">
            {/* {isLoading ? 'Submiting...' : 'Submit'} */}
            Submit
          </Button>
        </div>
      </div>
    </Form>
  );
}

export default BulkUpdateForm;

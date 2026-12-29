import { FormInstance, Image } from 'antd';
import React, { useEffect } from 'react';
import {
  repeatOption,
  status,
} from '../../../utils/calenderDropdownOptions.utils';
import EventSharedSelecter from '../EventSharedSelecter/EventSharedSelecter';
import { useStore } from '../../../store/store';

function EventAddStatus({
  repeatHandleOnChange,
  slotTypeValue,
  form,
  setRepetitionValue,
  isProfile,
}: {
  setRepetitionValue: (value: string) => void;
  form: FormInstance<any>;
  slotTypeValue: string | null;
  isProfile: boolean | undefined;
  repeatHandleOnChange: (value: string) => void;
}) {
  const selectedStudentProfile = useStore(
    (state: any) => state.selectedStudentProfile,
  );

  useEffect(() => {
    if (slotTypeValue) {
      if (
        slotTypeValue === 'DEMO'
        || slotTypeValue === 'MEETING'
        || slotTypeValue === 'COVER_UP'
        || slotTypeValue === 'INTERVIEW'
        || slotTypeValue === 'LEAVE'
      ) {
        form.setFieldsValue({ repeat: 'no-repeat' });
        setRepetitionValue('no-repeat');
      } else if (
        slotTypeValue === 'REGULAR'
        && selectedStudentProfile
        && isProfile
      ) {
        form.setFieldsValue({ repeat: 'Custom' });
        setRepetitionValue('Custom');
      } else {
        form.setFieldsValue({ repeat: null });
        setRepetitionValue('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue]);

  useEffect(() => {
    if (slotTypeValue === 'LEAVE' || slotTypeValue === 'BREAK') {
      form.setFieldsValue({ status: 'UNAVAILABLE' });
    } else {
      form.setFieldsValue({ status: 'SCHEDULED' });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue]);

  const filterRepeatOtions = repeatOption?.filter((option) => {
    if (slotTypeValue === 'TRAINING') {
      return option.value !== 'Custom';
    }
      return option.value;
  });

  return (
    <div className="flex justify-center items-center w-full mobile:flex-col">
      <div
        className="flex justify-center items-center w-full py-[10px] px-[20px]"
        style={{ borderBottom: ' 2px solid  #F5F6F7' }}
      >
        <div className="flex justify-center items-center w-[30px] h-[30px]">
          <Image
            src="/assets/icons/repeat.svg"
            alt="img"
            preview={false}
            width={30}
            height={30}
          />
        </div>
        <div className="w-full">
          <EventSharedSelecter
            options={filterRepeatOtions || []}
            onChange={repeatHandleOnChange}
            require
            disabled={
              !!(
                slotTypeValue === 'DEMO'
                || slotTypeValue === 'MEETING'
                || slotTypeValue === 'COVER_UP'
                || slotTypeValue === 'INTERVIEW'
                || slotTypeValue === 'LEAVE'
              )
            }
            name="repeat"
            placeholder="Repeat"
          />
        </div>
      </div>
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
        <EventSharedSelecter
          options={status}
          require
          disabled
          defaultValue="SCHEDULED"
          name="status"
          placeholder="Status"
        />
      </div>
    </div>
  );
}

export default EventAddStatus;

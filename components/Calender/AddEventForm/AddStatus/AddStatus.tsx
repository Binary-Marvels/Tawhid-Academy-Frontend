/* eslint-disable no-else-return */
/* eslint-disable react-hooks/exhaustive-deps */
import { FormInstance, Image } from 'antd';
import React, { useEffect } from 'react';
import SharedSelector from '../SharedSelecter/SharedSelecter';
import {
  repeatOption,
  status,
} from '../../../../utils/calenderDropdownOptions.utils';
import { useStore } from '../../../../store/store';

function AddStatus({
  repeatHandleOnChange,
  slotTypeValue,
  form,
  setRepetitionValue,
  isSummary,
  typeStatus,
}: {
  setRepetitionValue: (value: string) => void;
  form: FormInstance<any>;
  slotTypeValue: string | null;
  repeatHandleOnChange: (value: string) => void;
  isSummary?: boolean;
  typeStatus?: boolean;
}) {
    const nextSlotsData = useStore((state: any) => state.nextSlotsData);

  useEffect(() => {
    if (typeStatus) {
      form.setFieldsValue({ repeat: 'no-repeat' });
      setRepetitionValue('no-repeat');
    }
  }, []);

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
      } else if (slotTypeValue === 'TRAINING') {
        setRepetitionValue('');
        form.setFieldsValue({ repeat: null });
      } else {
        form.setFieldsValue({ repeat: null });
        if (isSummary) {
          form.setFieldsValue({ repeat: 'Weekly' });
          setRepetitionValue('Weekly');
        } else {
          form.setFieldsValue({ repeat: 'Custom' });
          setRepetitionValue('Custom');
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue]);

  useEffect(() => {
    if (
      slotTypeValue === 'LEAVE'
      || slotTypeValue === 'BREAK'
      || slotTypeValue === 'NOT_AVAILABLE'
    ) {
      form.setFieldsValue({ status: 'UNAVAILABLE' });
    } else if (slotTypeValue === 'RAMADAN_BREAK') {
      form.setFieldsValue({ status: 'RAMADAN_BREAK' });
    } else {
      form.setFieldsValue({ status: 'SCHEDULED' });
    }
  }, [slotTypeValue]);

  const filterRepeatOtions = repeatOption?.filter((option) => {
    if (slotTypeValue === 'TRAINING') {
      return option.value !== 'Custom';
    } else {
      return option.value;
    }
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
          <SharedSelector
            options={
              isSummary
                ? repeatOption?.filter(
                  (option: any) => option.value !== 'Custom',
                )
                : filterRepeatOtions
            }
            onChange={repeatHandleOnChange}
            require
            disabled={
              !!(
                slotTypeValue === 'DEMO'
                || slotTypeValue === 'MEETING'
                || slotTypeValue === 'COVER_UP'
                || slotTypeValue === 'INTERVIEW'
                || slotTypeValue === 'LEAVE'
                || typeStatus || nextSlotsData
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
        <SharedSelector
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

AddStatus.defaultProps = {
  isSummary: false,
  typeStatus: false,
};

export default AddStatus;

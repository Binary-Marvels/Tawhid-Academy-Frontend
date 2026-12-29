import { FormInstance } from 'antd/lib';
import { RefObject } from 'react';

export interface FormDataFields {
  firstName: string;
  lastName: string;
  age: string;
  phone: string;
  alternatePhone: string;
  shiftTimeStart: string;
  shiftTimeEnd: string;
  shiftTime: string;
  zoomId: string;
  timezone: string;
}

export interface AdditionalInformationAdminProps {
  setFormRef: (ref: RefObject<FormInstance>) => void;
}

/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import {
} from "antd";
import React from 'react';
import TextMcqs from "./TextMcqs";

export default function TextQuestion({ form, name }: any) {
  return (
    <TextMcqs name={name} form={form} />
  );
}

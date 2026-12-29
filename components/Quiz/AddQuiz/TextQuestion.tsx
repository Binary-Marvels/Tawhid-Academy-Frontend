import {
} from "antd";
import React from 'react';
import TextMcqs from "./TextMcqs";

export default function TextQuestion({ form, name }: any) {
  return (
    <TextMcqs name={name} form={form} />
  );
}

import React, { useState } from 'react';
import {
  Button, Input, message, Form,
} from 'antd';
import Layout from '../../components/Shared/Layout/Layout';

function Index() {
  const [fileUrl, setFileUrl] = useState<string>(
    'https://sample-videos.com/ppt/Sample-PPT-File-1000kb.ppt',
  );
  const [form] = Form.useForm();

  const isValidUrl = (url: string): boolean => {
    try {
      const testUrl = new URL(url);
      return Boolean(testUrl.protocol && testUrl.host);
    } catch {
      return false;
    }
  };

  const handlePreview = ({ url }: { url: string }) => {
    if (isValidUrl(url.trim())) {
      setFileUrl(url.trim()); // Update the file URL for preview
      form.resetFields(); // Clear the input field
    } else {
      message.warning('Please enter a valid URL.'); // Show an error message if the URL is invalid
    }
  };

  return (
    <Layout>
      <div className="w-full h-full flex items-center flex-col overflow-hidden">
        <Form
          form={form}
          onFinish={handlePreview} // Triggered when the form is submitted
          className="w-full flex flex-row items-center pt-1"
        >
          <Form.Item
            name="url"
            // rules={[{ required: true, message: 'Please enter a URL.' }]}
            className="w-full max-w-[200px] mr-2"
          >
            <Input
              placeholder="Enter the file URL"
              className="rounded-full px-3 overflow-ellipsis"
            />
          </Form.Item>

          <Button
            className="px-4 flex justify-center py-4 items-center !text-white font-semibold rounded-full
              bg-primary_color border-none cursor-pointer transition hover:!text-white hover:!bg-primary_color"
            htmlType="submit" // Mark this button as the form's submit button
          >
            Preview
          </Button>
        </Form>

        {/* PowerPoint Preview */}
        <div className="w-full mt-4 h-full pb-4">
          <iframe
            src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
              fileUrl,
            )}`}
            className="w-full h-full border-0"
            title="PowerPoint Preview"
          />
        </div>
      </div>
    </Layout>
  );
}

export default Index;

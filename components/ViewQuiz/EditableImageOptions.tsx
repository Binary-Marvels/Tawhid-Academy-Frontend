/* eslint-disable max-len */
import {
 Checkbox, Col, Image, Row, Button, Upload,
} from 'antd';
import React from 'react';
import { PlusOutlined } from '@ant-design/icons';
import ImgCrop from 'antd-img-crop';

function EditableImageOptions({ edit, options, setOptions }: any) {
  const handleCorrectSelection = (index: number) => {
    const newOptions = options.map((opt: any, i: number) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setOptions(newOptions);
  };

  const handleAddChoice = () => {
    if (options.length < 4) {
      setOptions([...options, { Image: { url: '' }, isCorrect: false }]);
    }
  };

  const handleDelete = (index: number) => {
    if (options.length > 1) {
      setOptions(options.filter((_: any, i: number) => i !== index));
    }
  };

  const handleCrop = (file: File, index: number) => {
    if (!file || !(file instanceof Blob)) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e: any) => {
      const newOptions = [...options];
      newOptions[index].Image = { url: e?.target?.result, file };
      setOptions(newOptions);
    };
  };
  return (
    <div>
      {!edit ? (
        <Checkbox.Group
          className="!w-full flex flex-col gap-[10px]"
          value={options
            .filter((option: any) => option.isCorrect)
            .map((option: any) => option.id)}
        >
          <Row gutter={[24, 24]}>
            {options.map((option: any, idx: number) => (
              <Col
                key={option?.id || idx}
                xxl={12}
                xl={12}
                lg={12}
                md={12}
                sm={24}
                xs={24}
              >
                <Checkbox
                  value={option?.id}
                  checked={option?.isCorrect}
                  className="!w-full quiz-option"
                >
                  <div className="w-full rounded-[10px] overflow-hidden">
                    <Image
                      preview={false}
                      alt="Option Image"
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${option?.Image?.url}`}
                      className="!w-full !h-[200px] object-cover"
                    />
                  </div>
                </Checkbox>
              </Col>
            ))}
          </Row>
        </Checkbox.Group>
      ) : (
        <Row gutter={[24, 24]}>
          {options.map((option: any, index: number) => (
            <Col
              key={option?.id || index}
              xxl={12}
              xl={12}
              lg={12}
              md={12}
              sm={24}
              xs={24}
            >
              <div className="flex flex-col items-center gap-2">
                <Checkbox
                  checked={option.isCorrect}
                  onChange={() => handleCorrectSelection(index)}
                  className="quiz-option"
                />
                <ImgCrop
                  rotationSlider
                  aspect={1}
                  minZoom={0}
                  onModalOk={(file: any) => handleCrop(file, index)}
                >
                  <Upload
                    name="file"
                    action={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload`} // Adjust as per your API
                    multiple={false}
                    maxCount={1}
                    fileList={[]} // empty to prevent default list
                    showUploadList={false}
                    beforeUpload={(file: any) => {
                      handleCrop(file, index); // call crop
                      return false; // prevent auto-upload
                    }}
                  >
                    {option?.Image?.url ? (
                      <Image
                        preview={false}
                        alt="Uploaded Image"
                        src={
                          option?.Image?.url?.startsWith('data:')
                            ? option?.Image?.url
                            : `${process.env.NEXT_PUBLIC_BACKEND_URL}/${option?.Image?.url}`
                        }
                        className="!w-full !h-[200px] object-cover cursor-pointer rounded-[10px]"
                      />
                    ) : (
                      <Button
                        icon={<PlusOutlined />}
                        className="h-[200px] w-full"
                      >
                        Upload Image
                      </Button>
                    )}
                  </Upload>
                </ImgCrop>
                {options.length > 1 && (
                  <Button
                    onClick={() => handleDelete(index)}
                    className="bg-[#f6f6f6] h-[27px] !border-none hover:!border-none"
                  >
                    Delete
                  </Button>
                )}
              </div>
            </Col>
          ))}
          {options.length < 4 && (
            <Col span={24} className="flex justify-center">
              <Button
                icon={<PlusOutlined />}
                onClick={handleAddChoice}
                className="h-[40px]"
              >
                Add Choice
              </Button>
            </Col>
          )}
        </Row>
      )}
    </div>
  );
}

export default EditableImageOptions;

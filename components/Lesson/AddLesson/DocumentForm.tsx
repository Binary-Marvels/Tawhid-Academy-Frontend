/* eslint-disable max-len */
import { Col } from 'antd';
import React from 'react';
import LmsImageUploader from '../../Shared/LmsImageUploader/LmsImageUploader';
import Document from '../DocumentUploaders/Document';
import TeacherNotes from '../DocumentUploaders/TeacherNotes';
import StudentNotes from '../DocumentUploaders/StudentNotes';
import LessonVideo from '../DocumentUploaders/LessonVideo';

function DocumentForm({
  refetch,
  illustration,
  initialValues,
  isUpdate = false,
  illustrationId,
  setIllustration,
  uploadedFiles,
  setUploadedFiles,
  video,
  setVideo,
  uploadedTeacherNotes,
  setUploadedTeacherNotes,
  uploadedStudentNotes,
  setUploadedStudentNotes,
}: any) {
  return (
    <Col
      xs={24}
      sm={24}
      md={8}
      lg={8}
      xl={8}
      xxl={8}
      className="flex justify-center items-start flex-col w-full gap-y-[60px] py-[20px] h-full px-[12px] tablet:!border-none"
      style={{
        borderRight: '2px solid #C3CAD9',
      }}
    >
      <LmsImageUploader
        setIllustration={setIllustration}
        illustration={illustration}
        isUpdate={isUpdate}
        refetch={refetch}
        illustrationId={illustrationId}
        aspectRatio={4 / 1}
      />
      <LessonVideo
        refetch={refetch} // ONLY NEEDED FOR UPDATE
        initialValues={initialValues} // ONLY NEEDED FOR UPDATE
        video={video}
        setVideo={setVideo}
      />
      <Document
        refetch={refetch} // ONLY NEEDED FOR UPDATE
        initialValues={initialValues} // ONLY NEEDED FOR UPDATE
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
      />
      <TeacherNotes
        refetch={refetch} // ONLY NEEDED FOR UPDATE
        initialValues={initialValues} // ONLY NEEDED FOR UPDATE
        uploadedTeacherNotes={uploadedTeacherNotes}
        setUploadedTeacherNotes={setUploadedTeacherNotes}
      />
      <StudentNotes
        refetch={refetch} // ONLY NEEDED FOR UPDATE
        initialValues={initialValues} // ONLY NEEDED FOR UPDATE
        uploadedStudentNotes={uploadedStudentNotes}
        setUploadedStudentNotes={setUploadedStudentNotes}
      />
    </Col>
  );
}

export default DocumentForm;

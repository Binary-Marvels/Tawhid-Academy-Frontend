export interface FormDataFields {
  firstName: string;
  lastName: string;
  fatherName: string;
  age: string; // Should be in ISO format
  phone: string;
  alternatePhone: string; // Assuming it can be null
  hiringDate: string;
  qualification: string;
  skills: [];
  shiftTimeStart: string;
  shiftTimeEnd: string;
  shiftTime: string;
  salary: string;
  zoomId: string; // Assuming it can be null
  additionalNotes: string;
  timezone: string;
  file: File;
}

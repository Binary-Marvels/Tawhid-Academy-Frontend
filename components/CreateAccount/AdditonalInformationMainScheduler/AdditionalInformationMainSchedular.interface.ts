export interface FormDataFields {
  firstName: string;
  lastName: string;
  fatherName: string;
  age: string; // Should be in ISO format
  phone: string;
  alternatePhone: string; // Assuming it can be null
  hiringDate: string;
  skills: [];
  qualification: string;
  shiftTimeStart: string;
  shiftTimeEnd: string;
  shiftTime: string;
  scheduler: string;
  salary: string;
  zoomId: string; // Assuming it can be null
  additionalNotes: string;
  timezone: string;
  file: File[];
}

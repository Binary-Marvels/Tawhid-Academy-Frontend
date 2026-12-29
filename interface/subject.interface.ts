export interface SubjectHeaderProps {
  title: string;
  selectOptions: { value: string; label: string }[];
  buttonText: string;
  searchSubject: string | undefined;
  setSearchSubject: any;
  setSelectedType: any;
}

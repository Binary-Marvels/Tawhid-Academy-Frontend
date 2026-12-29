export interface TeacherLanguage {
  label: string;
}

export interface TeacherSubject {
  id: number;
  title: string;
}

export interface TeacherCourse {
  id: number;
  title: string;
}

export interface TeacherStats {
  students: number;
  classes: number;
  experienceYears: number;
}

export interface TeacherPublicProfile {
  id: number;
  imageUrl: { url: string } | null;
  name: string;
  tagline: string | null;
  qualification: string | null;
  aboutMe: string | null;
  languages: TeacherLanguage[];
  subjects: TeacherSubject[];
  Courses: TeacherCourse[];
  stats: TeacherStats;
  country?: string;
  dateofbirth?: string;
}

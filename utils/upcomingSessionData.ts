type ProgressItem = { icon?: string; label?: string };

type Session = {
  id?: number;
  name?: string;
  avatar?: string;
  description?: string;
  progress?: ProgressItem[];
  time?: string;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const upcomingSessionsData: Session[] = [
  {
    id: 1,
    name: "Henry Bennett",
    avatar: "/assets/images/dummyProfileImage.png",
    description:
      "The Holy Quran is the sacred book of Islam, believed by Muslims to be the literal word Allah...",
    progress: [
      { icon: '/assets/images/lmsGreen.svg', label: "09 / 10 Course" },
      { icon: '/assets/icons/orange-book.svg', label: "08 / 10 Unit" },
      { icon: '/assets/icons/book-open.svg', label: "06 / 10 Lesson" },
      { icon: '/assets/icons/red-quiz.svg', label: "09 / 10 Quizzes" },
    ],
    time: "02 AM - 03 PM GMT",
  },
  {
    id: 2,
    name: "Henry Bennett",
    avatar: "/assets/images/dummyProfileImage.png",
    description:
      "The Holy Quran is the sacred book of Islam, believed by Muslims to be the literal word Allah...",
    progress: [
      { icon: '/assets/images/lmsGreen.svg', label: "09 / 10 Course" },
      { icon: '/assets/icons/orange-book.svg', label: "08 / 10 Unit" },
      { icon: '/assets/icons/book-open.svg', label: "06 / 10 Lesson" },
      { icon: '/assets/icons/red-quiz.svg', label: "09 / 10 Quizzes" },
    ],
    time: "02 AM - 03 PM GMT",
  },
  {
    id: 3,
    name: "Henry Bennett",
    avatar: "/assets/images/dummyProfileImage.png",
    description:
      "The Holy Quran is the sacred book of Islam, believed by Muslims to be the literal word Allah...",
    progress: [
      { icon: '/assets/images/lmsGreen.svg', label: "09 / 10 Course" },
      { icon: '/assets/icons/orange-book.svg', label: "08 / 10 Unit" },
      { icon: '/assets/icons/book-open.svg', label: "06 / 10 Lesson" },
      { icon: '/assets/icons/red-quiz.svg', label: "09 / 10 Quizzes" },
    ],
    time: "02 AM - 03 PM GMT",
  },
];

export default upcomingSessionsData;

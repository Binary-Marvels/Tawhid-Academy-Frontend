// type
type Achievement = {
  id: number;
  level: string;
  title: string;
  description: string;
  progress: number;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const achievementsData: Achievement[] = [
  {
 id: 1, level: 'Level 01', title: 'Best Tajweed course', description: 'The Holy Quran is the sacred book of Islam.', progress: 100,
},
  {
 id: 2, level: 'Level 02', title: 'Best Tajweed course', description: 'The Holy Quran is the sacred book of Islam.', progress: 90,
},
];
export default achievementsData;

// type
type Session = {
  day: string;
  time: string;
  borderColor: string;
  bgColor: string;
  bgHex: string;
};

// eslint-disable-next-line import/prefer-default-export
export const sessions: Session[] = [
  {
 day: "Monday", time: "01 : 30 - 02 : 30 PM", borderColor: "#D6BCFA", bgColor: "bg-purple-100", bgHex: "#F3E8FF",
},
  {
 day: "Tuesday", time: "02 : 30 - 03 : 30 PM", borderColor: "#D1D5DB", bgColor: "bg-gray-200", bgHex: "#E5E7EB",
},
  {
 day: "Wednesday", time: "03 : 30 - 04 : 30 PM", borderColor: "#86EFAC", bgColor: "bg-green-100", bgHex: "#DCFCE7",
},
  {
 day: "Thursday", time: "04 : 30 - 05 : 30 PM", borderColor: "#FDBA74", bgColor: "bg-orange-100", bgHex: "#FFEDD5",
},
  {
 day: "Friday", time: "05 : 30 - 06 : 30 PM", borderColor: "#93C5FD", bgColor: "bg-blue-100", bgHex: "#DBEAFE",
},
  {
 day: "Saturday", time: "06 : 30 - 07 : 30 PM", borderColor: "#FCA5A5", bgColor: "bg-red-100", bgHex: "#FEE2E2",
},
];

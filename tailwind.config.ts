/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    preflight: false,
  },
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    // Or if using `src` directory:
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        text_color: '#000000',
        text_black_70: 'rgba(0, 0, 0, 0.7)',
        text_color_secondary: '#334466',
        primary_color: '#F1AB16',
        primary_color_lite: '#F1AB162b',
        Regular_classes: '#cc7429',
        Demo_Class: '#29cc39',
        Cover_up: '#005C53',
        Training_slot: '#D6D58E',
        Interviews: '#0FC2C0 ',
        Meetings: '#A6BC09',
        Scheduled: '#0755ba',
        Complete: '#D363FF',
        Student_no_show: '#506266',
        Teacher_no_Show: '#A60303',
        Incomplete: '#F28705',
        Unavailable: '#45214A',
        Break: '#590202 ',
        Leave: '#260101',
        close_btn_color: '#FF0000',
      },
    },
    screens: {
      tablet: { max: '767px' },
      mobilelg: { max: '650px' },
      tabletlg: { max: '992px' },
      tabletminSm: { min: '768px' },
      desktop: { max: '1415px' },
      lgDesktopMin: { min: '1570px' },
      mobile: { max: '575px' },
      minTabletlg: { min: '1200px' },
      maxTabletlg: { max: '1200px' },
      mobilesm: { max: '400px' },
    },
  },
  plugins: [],
};

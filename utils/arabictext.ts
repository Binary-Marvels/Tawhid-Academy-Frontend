 const isArabic = (text: string) => {
const arabic = /[\u0600-\u06FF]/.test(text) ? "text-[22px] font-[700] font-['Noto_Naskh_Arabic',_serif]" : false;
return arabic;
 };

export default isArabic;

// isArabic is a function that checks if the input text contains Arabic characters. It uses a regular expression to test for the presence of characters in the Unicode range for Arabic (U+0600 to U+06FF). If the text contains Arabic characters, it returns a string with CSS classes for styling the text; otherwise, it returns false.
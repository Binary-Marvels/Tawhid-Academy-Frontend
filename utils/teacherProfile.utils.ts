export default function formatStatCount(n: number): string {
  if (n >= 1000) return `${Math.floor(n / 1000)},000+`;
  if (n > 0) return `${n}+`;
  return '0';
}

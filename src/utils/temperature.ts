export function formatTemperature(celsius: number, unit: 'C' | 'F'): string {
  if (unit === 'C') {
    return `${Math.round(celsius)}°C`;
  } else {
    const fahrenheit = (celsius * 9) / 5 + 32;
    return `${Math.round(fahrenheit)}°F`;
  }
}

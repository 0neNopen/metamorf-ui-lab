const INTEGER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export const formatInteger = (value: number): string => INTEGER.format(value);

export const formatDecimal = (value: number): string => value.toFixed(1);

/** 252 becomes "4:12". */
export function formatClock(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

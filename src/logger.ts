const useColor = process.env.NO_COLOR === undefined && process.stdout.isTTY !== false;

const paint = (code: string) => (text: string) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text);

export const dim = paint('2');
export const bold = paint('1');
export const cyan = paint('36');
export const green = paint('32');
export const yellow = paint('33');
export const red = paint('31');

export function step(label: string, message: string): void {
  console.log(`${cyan(`▸ ${label}`)} ${message}`);
}

export function info(message: string): void {
  console.log(`  ${message}`);
}

export function success(message: string): void {
  console.log(`${green('✔')} ${message}`);
}

export function warn(message: string): void {
  console.warn(`${yellow('!')} ${message}`);
}

export function error(message: string): void {
  console.error(`${red('✖')} ${message}`);
}

/** Formats seconds as m:ss. */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

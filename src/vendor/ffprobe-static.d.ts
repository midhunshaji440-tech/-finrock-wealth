// ffprobe-static ships no type declarations.
declare module 'ffprobe-static' {
  const ffprobeStatic: { path: string; version: string };
  export default ffprobeStatic;
}

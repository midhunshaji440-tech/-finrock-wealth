import { runDoctor } from '../src/doctor.js';

const offline = process.argv.includes('--offline');
const ok = await runDoctor({ offline });
process.exitCode = ok ? 0 : 1;

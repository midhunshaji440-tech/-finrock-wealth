import { ConfigError, loadConfig } from '../src/config.js';
import { runElevenLabsSmokeTest } from '../src/doctor.js';

try {
  const config = loadConfig();
  const ok = await runElevenLabsSmokeTest(config);
  process.exitCode = ok ? 0 : 1;
} catch (err) {
  if (err instanceof ConfigError) {
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

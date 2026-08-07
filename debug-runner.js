import fs from 'node:fs';
import { processMessage } from './src/engine/orchestrator.js';
import './src/tools/index.js';

async function run() {
  try {
    let response = await processMessage('Calculate my EMI for a 2000000 loan');
    response = await processMessage({ field: 'annualRate', value: 8.5 }, response.state);
    response = await processMessage({ field: 'years', value: 20 }, response.state);

    fs.writeFileSync('debug-error.json', JSON.stringify(response, null, 2));
    console.log('Wrote to debug-error.json');
  } catch (err) {
    fs.writeFileSync('debug-error.json', JSON.stringify({ name: err.name, msg: err.message, stack: err.stack }, null, 2));
    console.log('Wrote error to debug-error.json');
  }
}

run();

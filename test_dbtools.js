import dbTools from './src/tools/dbTools.js';
console.log(JSON.stringify(dbTools.map(t => t?.id || 'undefined')));

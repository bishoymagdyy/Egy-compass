const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'messages', 'en.json');
const frPath = path.join(__dirname, 'messages', 'fr.json');

const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const frData = JSON.parse(fs.readFileSync(frPath, 'utf8'));

let missingCount = 0;
const missingKeys = [];

function checkMissing(source, target, currentPath = "") {
  for (const key in source) {
    const newPath = currentPath ? `${currentPath}.${key}` : key;
    if (typeof source[key] === 'object' && source[key] !== null) {
      if (!target || !target[key]) {
        missingKeys.push(`${newPath} (Entire Object)`);
        missingCount++;
      } else {
        checkMissing(source[key], target[key], newPath);
      }
    } else {
      if (!target || target[key] === undefined) {
        missingKeys.push(newPath);
        missingCount++;
      }
    }
  }
}

checkMissing(enData, frData);

console.log(`\nFound ${missingCount} missing keys in fr.json:`);
missingKeys.forEach(k => console.log(`- ${k}`));

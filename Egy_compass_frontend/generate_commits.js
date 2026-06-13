const fs = require('fs');

const status = fs.readFileSync('untracked.txt', 'utf8');
const files = status.split('\n').filter(l => l.trim().length > 0).map(l => l.slice(3).trim());

const groups = {};

files.forEach(file => {
  let groupName = 'core';
  
  if (file.startsWith('src/modules/')) {
    groupName = 'module-' + file.split('/')[2];
  } else if (file.startsWith('src/components/')) {
    groupName = 'components-' + (file.split('/')[3] || 'shared');
  } else if (file.startsWith('public/landmarks/')) {
    groupName = 'assets-landmarks';
  } else if (file.startsWith('public/')) {
    groupName = 'assets-general';
  } else if (file.startsWith('app/')) {
    groupName = 'app-routing';
  } else if (file.startsWith('src/providers/') || file.startsWith('src/stores/') || file.startsWith('src/lib/')) {
    groupName = 'core-providers-stores';
  } else {
    groupName = 'config';
  }

  if (!groups[groupName]) groups[groupName] = [];
  groups[groupName].push(file);
});

let commands = [];

for (const [group, groupFiles] of Object.entries(groups)) {
  const chunkSize = 5;
  for (let i = 0; i < groupFiles.length; i += chunkSize) {
    const chunk = groupFiles.slice(i, i + chunkSize);
    
    // Create git add commands for each file in quotes
    const addCmd = 'git add ' + chunk.map(f => `"${f}"`).join(' ');
    const commitMsg = `feat(${group}): implement ${group} part ${Math.floor(i / chunkSize) + 1}`;
    const commitCmd = `git commit -m "${commitMsg}"`;
    
    commands.push(addCmd);
    commands.push(commitCmd);
    commands.push(''); // Empty line for readability
  }
}

fs.writeFileSync('commit_script.bat', commands.join('\n'));
console.log('Script generated at commit_script.bat');

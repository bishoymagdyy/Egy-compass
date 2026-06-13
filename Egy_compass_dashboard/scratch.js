const fs = require('fs'); const content = fs.readFileSync('messages/en.json', 'utf8').split('\n'); content.forEach((l, i) => { if(l.includes('UserAuth')) console.log(i+1, l); });

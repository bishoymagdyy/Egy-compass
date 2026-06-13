const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

const titles = [
  'Great_Pyramid_of_Giza',
  'Egyptian_Museum',
  'Karnak',
  'Valley_of_the_Kings',
  'Abu_Simbel_temples',
  'Library_of_Alexandria',
  'Cairo_Citadel',
  'White_Desert_National_Park',
  'Khan_el-Khalili',
  'Philae',
  'Luxor_Temple',
  'Siwa_Oasis',
  'Great_Sphinx_of_Giza',
  'Mortuary_Temple_of_Hatshepsut',
  'Temple_of_Kom_Ombo',
  'Temple_of_Edfu',
  'Colossi_of_Memnon',
  'Ras_Muhammad_National_Park',
  'Mount_Sinai',
  'Aswan_Dam'
];

const downloadDir = path.join(__dirname, '../../../frontend_user/public/landmarks');

async function downloadImage(url, filepath) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'EgyCompassApp/1.0 (https://github.com/egycompass; contact@egycompass.com)'
    }
  });

  if (!res.ok) {
    if (res.status === 301 || res.status === 302) {
      return downloadImage(res.headers.get('location'), filepath);
    }
    throw new Error(`Request Failed With Status Code: ${res.status}`);
  }

  const fileStream = fs.createWriteStream(filepath);
  return new Promise((resolve, reject) => {
    Readable.fromWeb(res.body).pipe(fileStream)
      .on('error', reject)
      .on('finish', () => resolve(filepath));
  });
}

async function fetchAndDownload() {
  if (!fs.existsSync(downloadDir)){
      fs.mkdirSync(downloadDir, { recursive: true });
  }

  for (const title of titles) {
    try {
      console.log(`Fetching info for ${title}...`);
      const apiRes = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + title);
      const data = await apiRes.json();
      
      let imageUrl = null;
      if (data.originalimage && data.originalimage.source) {
        imageUrl = data.originalimage.source;
      }
      
      if (imageUrl) {
        // Fallbacks for known bad images from Wikipedia API (like the Egyptian Museum logo or Philae text)
        if (title === 'Egyptian_Museum') {
           imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/3/39/Inside_the_Egyptian_Museum.jpg';
        }
        if (title === 'Philae') {
           imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Philae_Temple_Complex.jpg';
        }

        const ext = path.extname(new URL(imageUrl).pathname) || '.jpg';
        const filepath = path.join(downloadDir, `${title.toLowerCase()}${ext}`);
        
        console.log(`Downloading ${imageUrl} to ${filepath}...`);
        await downloadImage(imageUrl, filepath);
        console.log(`✅ Success: ${title}`);
      } else {
        console.log(`❌ No originalimage found for ${title}`);
        // Download a fallback picsum photo so it never fails
        await downloadImage(`https://picsum.photos/seed/${title}/800/600`, path.join(downloadDir, `${title.toLowerCase()}.jpg`));
        console.log(`⚠️ Used placeholder for ${title}`);
      }
    } catch (e) {
      console.error(`💥 Error processing ${title}:`, e.message);
    }
    
    // Sleep to avoid rate limiting
    await new Promise(r => setTimeout(r, 2000));
  }
  console.log('All downloads completed!');
}

fetchAndDownload();

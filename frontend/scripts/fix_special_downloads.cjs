const https = require('https');
const fs = require('fs');
const { execSync } = require('child_process');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org)';

function getExactUrl(fileTitle) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(fileTitle) + '&prop=imageinfo&iiprop=url&format=json';
    https.get(url, { headers: { 'User-Agent': UA } }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const page = Object.values(json.query.pages)[0];
          if (page && page.imageinfo && page.imageinfo[0]) {
            resolve(page.imageinfo[0].url);
          } else {
            resolve(null);
          }
        } catch(e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

async function fix() {
  const targets = [
    { dest: 'public/images/madhubani/madhubani_art_6.jpg', title: 'File:Madhubani paintings or Milithila Painting-IMG 0103.jpg' },
    { dest: 'public/images/gond/gond_art_3.jpg', title: 'File:Gond art -peacock.jpg' },
    { dest: 'public/images/gond/gond_art_4.jpg', title: 'File:Gond art of a tiger.jpg' },
    { dest: 'public/images/gond/gond_art_5.jpg', title: 'File:Gond art of an elephant with tree.jpg' }
  ];

  for (const t of targets) {
    const exactUrl = await getExactUrl(t.title);
    console.log(`Title: ${t.title}`);
    console.log(`Exact URL: ${exactUrl}`);
    if (exactUrl) {
      try {
        execSync(`curl -sL -f -A "${UA}" "${exactUrl}" -o "${t.dest}"`, { timeout: 45000 });
        const sz = fs.statSync(t.dest).size;
        console.log(`  -> Downloaded ${(sz/1024).toFixed(1)} KB to ${t.dest}`);
      } catch (err) {
        console.error(`  -> Failed curl: ${err.message}`);
      }
    }
  }
}

fix().catch(console.error);

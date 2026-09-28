const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, {
      headers: {
        'User-Agent': 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org; https://kalakatha.org)'
      },
      timeout: 10000
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('timeout', () => req.destroy(new Error('JSON fetch timed out')));
    req.on('error', reject);
  });
}

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    const cleanUrl = url.split('?')[0];

    function getWithRedirect(currUrl, hops = 0) {
      if (hops > 5) return reject(new Error('Too many redirects'));
      const client = currUrl.startsWith('https') ? https : http;
      const req = client.get(currUrl, {
        headers: {
          'User-Agent': 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org; https://kalakatha.org)',
          'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8'
        },
        timeout: 12000
      }, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          let nextUrl = res.headers.location;
          if (nextUrl.startsWith('/')) {
            const parsed = new URL(currUrl);
            nextUrl = parsed.origin + nextUrl;
          }
          return getWithRedirect(nextUrl, hops + 1);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`Failed with status ${res.statusCode}`));
        }

        const fileStream = fs.createWriteStream(destPath);
        res.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close(() => {
            try {
              const stat = fs.statSync(destPath);
              if (stat.size < 15000) {
                fs.unlinkSync(destPath);
                return reject(new Error(`File too small: ${stat.size} bytes`));
              }
              const buf = Buffer.alloc(4);
              const fd = fs.openSync(destPath, 'r');
              fs.readSync(fd, buf, 0, 4, 0);
              fs.closeSync(fd);
              const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
              const isPng = buf[0] === 0x89 && buf[1] === 0x50;
              if (!isJpg && !isPng) {
                fs.unlinkSync(destPath);
                return reject(new Error('File is not a valid JPEG/PNG image'));
              }
              resolve({ size: stat.size, isJpg, isPng });
            } catch (e) {
              reject(e);
            }
          });
        });
        fileStream.on('error', err => {
          try { fs.unlinkSync(destPath); } catch (_) {}
          reject(err);
        });
      });
      req.on('timeout', () => {
        req.destroy(new Error('Download timed out'));
      });
      req.on('error', reject);
    }

    getWithRedirect(cleanUrl);
  });
}

async function searchWiki(query, limit = 15) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${limit}&prop=imageinfo&iiprop=url|mime|size|extmetadata&format=json`;
  try {
    const res = await fetchJSON(url);
    if (!res.query || !res.query.pages) return [];
    return Object.values(res.query.pages)
      .filter(p => p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].mime === 'image/jpeg' || p.imageinfo[0].mime === 'image/png'))
      .map(p => ({
        title: p.title,
        url: p.imageinfo[0].url,
        size: p.imageinfo[0].size,
        width: p.imageinfo[0].width,
        height: p.imageinfo[0].height,
        name: (p.imageinfo[0].extmetadata && p.imageinfo[0].extmetadata.ObjectName ? p.imageinfo[0].extmetadata.ObjectName.value : p.title).replace(/^File:/, '').replace(/\.[^.]+$/, '')
      }));
  } catch (err) {
    console.error(`Search error for ${query}:`, err.message);
    return [];
  }
}

const TRADITION_QUERIES = {
  kalamkari: [
    'Kalamkari painting',
    'Kalamkari cloth',
    'Kalamkari Sri Kalahasti',
    'Kalamkari temple hanging',
    'Kalamkari textile'
  ],
  warli: [
    'Warli painting',
    'Warli art',
    'Warli tribal art',
    'Warli wall painting'
  ],
  madhubani: [
    'Madhubani painting',
    'Mithila painting',
    'Madhubani art',
    'Kohbar painting Mithila'
  ],
  gond: [
    'Gond painting',
    'Gond art',
    'Pardhan Gond painting',
    'Madhya Pradesh tribal painting'
  ],
  phad: [
    'Phad painting',
    'Pabuji ka phad',
    'Phad scroll',
    'Devnarayan phad',
    'Pabuji'
  ]
};

async function run() {
  const publicDir = path.resolve(__dirname, '../public/images');
  fs.mkdirSync(publicDir, { recursive: true });

  const results = {};

  for (const [tradition, queries] of Object.entries(TRADITION_QUERIES)) {
    console.log(`\n=================== SOURCING ${tradition.toUpperCase()} ===================`);
    const targetDir = path.join(publicDir, tradition);
    fs.mkdirSync(targetDir, { recursive: true });

    results[tradition] = [];

    // Check existing valid images
    let existingCount = 0;
    for (let s = 1; s <= 7; s++) {
      const filename = `${tradition}_art_${s}.jpg`;
      const p = path.join(targetDir, filename);
      if (fs.existsSync(p)) {
        const stat = fs.statSync(p);
        if (stat.size > 20000) {
          existingCount++;
          results[tradition].push({
            filename,
            localPath: `/images/${tradition}/${filename}`,
            title: `${tradition} Masterwork ${s}`,
            size: stat.size
          });
        }
      }
    }

    if (existingCount >= 7) {
      console.log(`Already have ${existingCount} valid artworks for ${tradition}. Skipping download.`);
      continue;
    }

    const seenUrls = new Set();
    const candidateList = [];

    for (const q of queries) {
      const items = await searchWiki(q, 10);
      for (const it of items) {
        if (!seenUrls.has(it.url)) {
          seenUrls.add(it.url);
          candidateList.push(it);
        }
      }
      await new Promise(r => setTimeout(r, 200));
    }

    console.log(`Found ${candidateList.length} candidate artworks for ${tradition}`);

    let savedCount = results[tradition].length;
    for (let i = 0; i < candidateList.length && savedCount < 7; i++) {
      const cand = candidateList[i];
      const filename = `${tradition}_art_${savedCount + 1}.jpg`;
      const dest = path.join(targetDir, filename);

      try {
        console.log(`Downloading [${savedCount + 1}/7] for ${tradition}: ${cand.title} (${cand.width}x${cand.height})...`);
        const info = await downloadImage(cand.url, dest);
        console.log(`  ✓ Successfully saved ${filename} (${(info.size / 1024).toFixed(1)} KB)`);
        results[tradition].push({
          filename,
          localPath: `/images/${tradition}/${filename}`,
          title: cand.name,
          rawTitle: cand.title,
          width: cand.width,
          height: cand.height,
          sourceUrl: cand.url
        });
        savedCount++;
        await new Promise(r => setTimeout(r, 200));
      } catch (err) {
        console.log(`  ✗ Skip ${cand.title}: ${err.message}`);
      }
    }
  }

  // Clean out any old small HTML files (<10KB) from previous attempts
  for (const tradition of Object.keys(TRADITION_QUERIES)) {
    const dir = path.join(publicDir, tradition);
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir);
      for (const f of files) {
        const full = path.join(dir, f);
        const s = fs.statSync(full);
        if (s.size < 10000) {
          console.log(`Cleaning broken file: ${full} (${s.size} bytes)`);
          fs.unlinkSync(full);
        }
      }
    }
  }

  fs.writeFileSync(path.join(publicDir, 'sourced_artworks.json'), JSON.stringify(results, null, 2));
  console.log('\nAll traditions processed successfully! Results saved to public/images/sourced_artworks.json');
}

run().catch(console.error);

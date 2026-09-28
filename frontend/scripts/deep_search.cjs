const https = require('https');
const fs = require('fs');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org)';

function queryWiki(searchTerm, limit = 15) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' + encodeURIComponent(searchTerm) + '&gsrlimit=' + limit + '&prop=imageinfo&iiprop=url|mime|size|extmetadata&format=json';
    https.get(url, { headers: { 'User-Agent': UA } }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (!json.query || !json.query.pages) return resolve([]);
          const pages = Object.values(json.query.pages)
            .filter(p => p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].mime === 'image/jpeg' || p.imageinfo[0].mime === 'image/png'))
            .map(p => {
              const info = p.imageinfo[0];
              const meta = info.extmetadata || {};
              return {
                title: p.title,
                url: info.url,
                width: info.width,
                height: info.height,
                size: info.size,
                desc: (meta.ImageDescription ? meta.ImageDescription.value : '').replace(/<[^>]*>/g, '').trim().slice(0, 200),
                artist: (meta.Artist ? meta.Artist.value : '').replace(/<[^>]*>/g, '').trim().slice(0, 80),
                license: meta.LicenseShortName ? meta.LicenseShortName.value : ''
              };
            });
          resolve(pages);
        } catch(e) { resolve([]); }
      });
    }).on('error', () => resolve([]));
  });
}

async function run() {
  const gondQueries = [
    'Durga Bai',
    'Jangarh Singh Shyam',
    'Bhajju Shyam',
    'Gond painting Madhya Pradesh',
    'Gond art'
  ];

  const warliQueries = [
    'Jivya Soma Mashe',
    'Warli painting',
    'Warli art'
  ];

  const madhubaniQueries = [
    'Mithila painting',
    'Madhubani painting',
    'Kohbar'
  ];

  const kalamkariQueries = [
    'Kalamkari',
    'Srikalahasti Kalamkari',
    'Kalamkari textile'
  ];

  const phadQueries = [
    'Pabuji',
    'Phad painting',
    'Devnarayan'
  ];

  const all = {};

  for (const [name, qList] of [
    ['gond', gondQueries],
    ['warli', warliQueries],
    ['madhubani', madhubaniQueries],
    ['kalamkari', kalamkariQueries],
    ['phad', phadQueries]
  ]) {
    const map = new Map();
    for (const q of qList) {
      const items = await queryWiki(q, 15);
      for (const it of items) {
        if (!map.has(it.title)) {
          map.set(it.title, it);
        }
      }
    }
    all[name] = Array.from(map.values());
    console.log(`${name}: found ${all[name].length} unique candidate images`);
  }

  fs.writeFileSync('scripts/candidate_artworks.json', JSON.stringify(all, null, 2));
}

run().catch(console.error);

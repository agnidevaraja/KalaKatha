const https = require('https');
const fs = require('fs');

const UA = 'KalaKathaArtisanArchive/1.0 (contact@kalakatha.org)';

function searchCategoryOrSearch(query) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=' + encodeURIComponent(query) + '&gsrlimit=12&prop=imageinfo&iiprop=url|mime|size|extmetadata&format=json';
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
                desc: (meta.ImageDescription ? meta.ImageDescription.value : '').replace(/<[^>]*>/g, '').trim().slice(0, 160),
                artist: (meta.Artist ? meta.Artist.value : '').replace(/<[^>]*>/g, '').trim().slice(0, 60),
                license: meta.LicenseShortName ? meta.LicenseShortName.value : ''
              };
            });
          resolve(pages);
        } catch(e) { resolve([]); }
      });
    }).on('error', () => resolve([]));
  });
}

async function main() {
  const queries = [
    { trad: 'kalamkari', q: 'Kalamkari painting' },
    { trad: 'warli', q: 'Warli painting' },
    { trad: 'madhubani', q: 'Madhubani painting' },
    { trad: 'gond', q: 'Gond painting' },
    { trad: 'phad', q: 'Phad painting OR Pabuji' }
  ];

  const results = {};
  for (const item of queries) {
    console.log(`Searching for ${item.trad}...`);
    results[item.trad] = await searchCategoryOrSearch(item.q);
    console.log(`  Found ${results[item.trad].length} results`);
  }

  fs.writeFileSync('scripts/commons_search_results.json', JSON.stringify(results, null, 2));
  console.log('Saved to scripts/commons_search_results.json');
}

main().catch(console.error);

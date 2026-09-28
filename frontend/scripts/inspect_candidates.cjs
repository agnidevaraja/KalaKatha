const fs = require('fs');
const all = JSON.parse(fs.readFileSync('scripts/candidate_artworks.json'));

for (const [trad, list] of Object.entries(all)) {
  console.log(`\n================ ${trad.toUpperCase()} (${list.length} candidates) ================`);
  list.forEach((item, idx) => {
    console.log(`[${idx+1}] ${item.title}`);
    console.log(`     Size: ${Math.round(item.size/1024)} KB | Dim: ${item.width}x${item.height} | Lic: ${item.license}`);
    if (item.artist) console.log(`     Artist: ${item.artist}`);
    if (item.desc) console.log(`     Desc: ${item.desc.slice(0, 140)}`);
  });
}

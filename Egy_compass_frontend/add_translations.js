const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'messages', 'en.json');
const arPath = path.join(__dirname, 'messages', 'ar.json');
const frPath = path.join(__dirname, 'messages', 'fr.json');

const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const arData = JSON.parse(fs.readFileSync(arPath, 'utf8'));
const frData = JSON.parse(fs.readFileSync(frPath, 'utf8'));

const addedEn = {
  "all_cities": "All Cities",
  "cairo": "Cairo",
  "luxor": "Luxor",
  "aswan": "Aswan",
  "alexandria": "Alexandria",
  "hurghada": "Hurghada",
  "results_count": "Showing {count} landmarks"
};

const addedAr = {
  "all_cities": "كل المدن",
  "cairo": "القاهرة",
  "luxor": "الأقصر",
  "aswan": "أسوان",
  "alexandria": "الإسكندرية",
  "hurghada": "الغردقة",
  "results_count": "عرض {count} من المعالم"
};

const addedFr = {
  "all_cities": "Toutes les villes",
  "cairo": "Le Caire",
  "luxor": "Louxor",
  "aswan": "Assouan",
  "alexandria": "Alexandrie",
  "hurghada": "Hurghada",
  "results_count": "Affichage de {count} lieux"
};

Object.assign(enData.Explore.Browse, addedEn);
Object.assign(arData.Explore.Browse, addedAr);
Object.assign(frData.Explore.Browse, addedFr);

fs.writeFileSync(enPath, JSON.stringify(enData, null, 2));
fs.writeFileSync(arPath, JSON.stringify(arData, null, 2));
fs.writeFileSync(frPath, JSON.stringify(frData, null, 2));

console.log('Successfully injected additional Explore.Browse translations to en.json, ar.json, and fr.json!');

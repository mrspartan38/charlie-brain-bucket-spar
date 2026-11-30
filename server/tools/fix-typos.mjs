// One-off cleanup of spelling, plural and swapped-field errors in the vocab seed files.
// Run from the server folder:  node tools/fix-typos.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2] || 'seed/vocab';

const fixes = [
  ['"die Maüse"', '"die Mäuse"'], ['"die Landekarten"', '"die Landkarten"'], ['"die Kugelschriber"', '"die Kugelschreiber"'],
  ['"die Rücksacke"', '"die Rucksäcke"'], ['"die Größvater"', '"die Großväter"'], ['"die Baüme"', '"die Bäume"'],
  ['"der Badaenzug"', '"der Badeanzug"'], ['"die kurze Hosen"', '"die kurzen Hosen"'], ['"der Stöckelschuch"', '"der Stöckelschuh"'],
  ['"die Terasse"', '"die Terrasse"'], ['"die Terassen"', '"die Terrassen"'], ['"das Wohnzimmmer"', '"das Wohnzimmer"'],
  ['"die Knien"', '"die Knie"'], ['"die Erdgeschossse"', '"die Erdgeschosse"'], ['"die Werkstatte"', '"die Werkstätten"'],
  ['"die Flüg"', '"die Flüge"'], ['"die Aufenhälte"', '"die Aufenthalte"'], ['"die Austellungen"', '"die Ausstellungen"'],
  ['"die Gaststatt"', '"die Gaststätte"'], ['"die Gaststätte",\n      "tags"', '"die Gaststätten",\n      "tags"'],
  ['"die Hinfarht"', '"die Hinfahrt"'], ['" die Strecken"', '"die Strecken"'],
  ['"das T-shirt"', '"das T-Shirt"'], ['"die T-shirts"', '"die T-Shirts"'],
  ['"die Kisten", "english": "box, carton"', '"die Kiste", "english": "box, carton"'],
  ['"roentgen"', '"röntgen"'], ['"winig/winige"', '"wenig/wenige"'], ['"überprufen"', '"überprüfen"'],
  ['"traineren"', '"trainieren"'], ['"funktioneren"', '"funktionieren"'],
  ['"sich mit (jmdm.) Straiten"', '"sich mit (jmdm.) streiten"'],
  ['"mit einem Bein in Grab stehen"', '"mit einem Bein im Grab stehen"'],
  ['"ab schließen"', '"ab*schließen"'], ['"sich*trauen"', '"sich trauen"'],
  ['"sonny"', '"sunny"'], ['"to get, to recieve (slang)"', '"to get, to receive (slang)"'],
  ['"embarrasing"', '"embarrassing"'], ['"to pick up, fetsch"', '"to pick up, fetch"'],
  ['"german": "to go for a walk", "english": "spazieren",\n      "partOfSpeech": "phrase",',
   '"german": "spazieren", "english": "to go for a walk",\n      "partOfSpeech": "verb",']
];

const counts = fixes.map(function () { return 0; });

readdirSync(folder).filter(function (name) { return name.endsWith('.json'); }).forEach(function (name) {
  const path = join(folder, name);
  let text = readFileSync(path, 'utf8');

  fixes.forEach(function (fix, index) {
    const parts = text.split(fix[0]);

    counts[index] += parts.length - 1;
    text = parts.join(fix[1]);
  });

  JSON.parse(text);
  writeFileSync(path, text);
});

const total = counts.reduce(function (sum, n) { return sum + n; }, 0);
const missed = fixes.filter(function (fix, index) { return counts[index] === 0; });

console.log('Made ' + total + ' corrections.');

if (missed.length > 0) {
  console.log('Already fixed or not found (fine if you edited by hand):');
  missed.forEach(function (fix) { console.log('  ' + fix[0].split('\n')[0]); });
}
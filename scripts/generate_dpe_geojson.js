// Script Node.js pour générer un GeoJSON de points DPE à partir de l'API ADEME
const fs = require('fs');

const ADEME_API = 'https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant/lines?size=100'; // On augmente à 100 points
const OUTPUT = 'public/data/dpe_points.geojson';

async function fetchDPE() {
  const res = await fetch(ADEME_API);
  const data = await res.json();
  return data.results;
}

async function main() {
  const dpeData = await fetchDPE();
  console.log('Entrées DPE récupérées :', dpeData.length);
  
  const features = [];
  for (const entry of dpeData) {
    if (!entry._geopoint) continue;
    
    // Le _geopoint est au format "latitude,longitude"
    const [lat, lon] = entry._geopoint.split(',').map(Number);
    
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [lon, lat] // GeoJSON attend [longitude, latitude]
      },
      properties: {
        adresse: entry.adresse_ban,
        surface: entry.surface_habitable_logement,
        dpe: entry.etiquette_dpe,
        ges: entry.etiquette_ges,
        annee: entry.annee_construction,
        conso: entry.conso_5_usages_ep,
        emission: entry.emission_ges_5_usages
      }
    });
    console.log('Ajouté :', entry.adresse_ban);
  }

  const geojson = {
    type: 'FeatureCollection',
    features
  };
  
  fs.writeFileSync(OUTPUT, JSON.stringify(geojson, null, 2));
  console.log('GeoJSON généré avec', features.length, 'points dans', OUTPUT);
}

main(); 
import type { RegionId, TribeDef, TribeId } from '../types';

export const TRIBES: TribeDef[] = [
  {
    id: 'mescalero_apaches',
    name: 'Mescalero-Apachen',
    leader: 'Winnetou (voorheen Intschu-tschuna)',
    region: 'canyons',
    campLandmarkId: 'mescalero_pueblo',
    initialReputation: 85,
    description: 'Bloedbroeders van Old Shatterhand. Bewakers van de canyons en Nugget-tsil.',
    warSmokePos: { x: -40, z: 220 },
  },
  {
    id: 'mimbrenjo_apaches',
    name: 'Mimbrenjo-Apachen',
    leader: 'Nalgu-mokashi',
    region: 'south_sonora',
    campLandmarkId: 'felsenburg',
    initialReputation: 60,
    description: 'Trouwe bondgenoten uit Sonora in de strijd tegen Harry Melton.',
    warSmokePos: { x: 240, z: -180 },
  },
  {
    id: 'kiowas',
    name: 'Kiowa-stam',
    leader: 'Tangua',
    region: 'prairie',
    campLandmarkId: 'kiowa_camp',
    initialReputation: -45,
    description: 'Trotse ruiters op de prairie en gezworen rivalen van de Mescalero\'s.',
    warSmokePos: { x: -220, z: 110 },
  },
  {
    id: 'sioux',
    name: 'Sioux (Ogellallah)',
    leader: 'Wohkadeh / Oorlogsleiders',
    region: 'rockies',
    campLandmarkId: 'hellemond_pass',
    initialReputation: -35,
    description: 'Machtige berg- en prairiekrijgers uit de Rockies en Yellowstone-kloof.',
    warSmokePos: { x: -110, z: 75 },
  },
  {
    id: 'comanches',
    name: 'Comanches',
    leader: 'Vupa-Umugi & Tokvi-Kava',
    region: 'llano',
    campLandmarkId: 'comanche_vupa',
    initialReputation: -40,
    description: 'Onovertroffen woestijnruiters van de Llano Estacado.',
    warSmokePos: { x: 245, z: -150 },
  },
  {
    id: 'poncas',
    name: 'Ponca-krijgers',
    leader: 'Parranoh (Tim Kroner)',
    region: 'canyons',
    campLandmarkId: 'ponca_camp',
    initialReputation: -55,
    description: 'Door renegade Parranoh opgezette krijgers bij de Rio Pecos.',
    warSmokePos: { x: 330, z: -40 },
  },
  {
    id: 'utahs',
    name: 'Utah-krijgers',
    leader: 'Ovuts-avaht (Grote Wolf)',
    region: 'prairie',
    campLandmarkId: 'silver_lake',
    initialReputation: -35,
    description: 'Waakzame beschermers van het gebied rond het Zilvermeer.',
    warSmokePos: { x: -290, z: -210 },
  },
  {
    id: 'crows',
    name: 'Crow-krijgers',
    leader: 'Yakoni-topa',
    region: 'rockies',
    campLandmarkId: 'goldseekers_camp',
    initialReputation: -15,
    description: 'Krijgers uit de besneeuwde bergpassen in Winnetou en de goudzoekers.',
    warSmokePos: { x: -70, z: -165 },
  },
  {
    id: 'navajos',
    name: 'Navajo & Nijora',
    leader: 'Mokaschi & Shi-So',
    region: 'prairie',
    campLandmarkId: 'gloomy_water',
    initialReputation: -10,
    description: 'Trotse stam nabij Gloomy Water die door de Oliekoning werd misleid.',
    warSmokePos: { x: 260, z: -160 },
  },
  {
    id: 'bedouins',
    name: 'Sahara-Bedoeïenen',
    leader: 'Woestijn-Sjeiks',
    region: 'sahara',
    campLandmarkId: 'bedouin_oasis',
    initialReputation: 10,
    description: 'Ruiters van de duinen die diep respect krijgen voor Winnetou\'s wijsheid.',
    warSmokePos: { x: 100, z: -40 },
  },
];

export function getTribeById(id: TribeId): TribeDef | undefined {
  return TRIBES.find((t) => t.id === id);
}

export function getTribesForRegion(regionId: RegionId): TribeDef[] {
  return TRIBES.filter((t) => t.region === regionId);
}

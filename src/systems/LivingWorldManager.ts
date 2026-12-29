import type { RegionId } from '../types';

export interface AmbientEvent {
  id: string;
  region: RegionId;
  title: string;
  description: string;
  x: number;
  z: number;
  rewardMoney: number;
  rewardHonor: number;
}

const REGION_EVENTS: Record<RegionId, Omit<AmbientEvent, 'id'>[]> = {
  prairie: [
    {
      region: 'prairie',
      title: 'Postkoets in Nood',
      description: 'Bandieten houden een postkoets aan langs de weg naar St. Louis.',
      x: 20,
      z: 210,
      rewardMoney: 35,
      rewardHonor: 10,
    },
  ],
  canyons: [
    {
      region: 'canyons',
      title: 'Verdwaalde Pelsjager',
      description: 'Een gewonde pelsjager bij de Rio Pecos heeft hulp nodig.',
      x: -110,
      z: 140,
      rewardMoney: 40,
      rewardHonor: 12,
    },
  ],
  llano: [
    {
      region: 'llano',
      title: 'Reiziger zonder Water',
      description: 'Geef water aan een verdwaalde landverhuizer op de zoutvlakte.',
      x: 95,
      z: 110,
      rewardMoney: 25,
      rewardHonor: 14,
    },
  ],
  rockies: [
    {
      region: 'rockies',
      title: 'Ingevroren Kamp',
      description: 'Help een goudzoeker die door wolven wordt omsingeld.',
      x: 90,
      z: 45,
      rewardMoney: 45,
      rewardHonor: 12,
    },
  ],
  south_sonora: [
    {
      region: 'south_sonora',
      title: 'Vluchtende Landverhuizer',
      description: 'Een arbeider is ontsnapt uit de kwikzilvermijnen van Melton.',
      x: 80,
      z: 80,
      rewardMoney: 35,
      rewardHonor: 15,
    },
  ],
  sahara: [
    {
      region: 'sahara',
      title: 'Bazaar-koerier',
      description: 'Een boodschapper van Krüger Bei wordt achtervolgd door woestijnrovers.',
      x: -140,
      z: 185,
      rewardMoney: 50,
      rewardHonor: 12,
    },
  ],
};

export class LivingWorldManager {
  getEventsForRegion(region: RegionId): AmbientEvent[] {
    const list = REGION_EVENTS[region] ?? [];
    return list.map((e, i) => ({ ...e, id: `${region}_evt_${i}` }));
  }
}

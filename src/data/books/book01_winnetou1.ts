import type { BookDef, MissionDef } from '../../types';
import { ACT_01_MISSIONS } from '../book1/act01';
import { ACT_02_MISSIONS } from '../book1/act02';
import { ACT_03_MISSIONS } from '../book1/act03';
import { ACT_04_MISSIONS } from '../book1/act04';
import { ACT_05_MISSIONS } from '../book1/act05';
import { ACT_06_MISSIONS } from '../book1/act06';

export interface Book1ActDef {
  id: number;
  title: string;
  subtitle: string;
  missions: MissionDef[];
}

export const BOOK1_ACTS: Book1ActDef[] = [
  { id: 1, title: 'Acte 1 — St. Louis & De Greenhorn', subtitle: 'Huisleraar, Mr. Henry, Sam Hawkens & Mustang', missions: ACT_01_MISSIONS },
  { id: 2, title: 'Acte 2 — Bizonjacht, Grizzly & Landmeten', subtitle: 'Canadian River & de naam Old Shatterhand', missions: ACT_02_MISSIONS },
  { id: 3, title: 'Acte 3 — Klekih-petra & De Bloedwraak', subtitle: 'De drie ruiters, Rattlers kogel & Tangua', missions: ACT_03_MISSIONS },
  { id: 4, title: 'Acte 4 — Kiowa-Hinderlaag & De Haarlok', subtitle: 'Nachtelijke redding, knieschot & gevangenschap', missions: ACT_04_MISSIONS },
  { id: 5, title: 'Acte 5 — Mescalero-Pueblo & Het Rivierduel', subtitle: 'Nscho-tschi, Intschu-tschuna & Bloedbroederschap', missions: ACT_05_MISSIONS },
  { id: 6, title: 'Acte 6 — Nugget-tsil & Santers Verraad', subtitle: 'De goudberg, Kiowa-afrekening & de Henrystutzen', missions: ACT_06_MISSIONS },
];

export const BOOK_01_WINNETOU_1: BookDef = {
  id: 1,
  number: 1,
  title: 'Winnetou, het grote opperhoofd',
  originalTitle: 'Winnetou I (Prisma Pockets / Het Spectrum)',
  subtitle: '6 Actes · 24 Missies · 153 Minimissies',
  summary:
    'Volledige, diepe hervertelling van Winnetou I in de klassieke sfeer van de Prisma Pockets: van ongewapende huisleraar Charley in St. Louis via Mr. Henry\'s Berendoder, Sam Hawkens, bizonjacht, landmeten, Klekih-petra, Winnetou\'s haarlok en het epische 6-fase rivierduel met Intschu-tschuna tot Nugget-tsil en de echte 25-schots Henrystutzen.',
  primaryRegion: 'prairie',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'sam_hawkens',
    'will_parker',
    'dick_stone',
    'mr_henry',
    'bancroft',
    'klekih_petra',
    'rattler',
    'tangua',
    'intschu_tschuna',
    'nscho_tschi',
    'santer',
  ],
  sideQuest: {
    id: 'sq_b01_st_louis_bounty',
    bookId: 1,
    title: 'Premiejacht rond St. Louis',
    region: 'prairie',
    landmarkId: 'st_louis',
    description:
      'Schakel twee vee-dieven ten noorden van St. Louis zonder bloedbad uit en breng ze met de lasso terug voor een beloning.',
    type: 'bounty',
    rewardMoney: 65,
    rewardHonor: 15,
  },
  missions: [
    ...ACT_01_MISSIONS,
    ...ACT_02_MISSIONS,
    ...ACT_03_MISSIONS,
    ...ACT_04_MISSIONS,
    ...ACT_05_MISSIONS,
    ...ACT_06_MISSIONS,
  ],
};

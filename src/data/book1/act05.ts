import type { MissionDef } from '../../types';
import { act, at, mission, ride, say, shoot, stalk, swimDuel } from './dsl';

/**
 * ACTE 5 — Mescalero-Pueblo, Het Epische Rivierduel & Bloedbroederschap (4 missies · 27 minimissies)
 */
export const ACT_05_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m16_nscho_tschi',
      title: 'Verzorging door Nscho-tschi',
      subtitle: 'Ontwaken in het Mescalero-pueblo',
      summary:
        'Zwaargewond ontwaakt Old Shatterhand in een adobe-kamer, liefdevol verzorgd door Winnetou\'s zus Nscho-tschi (Mooie Dag).',
      region: 'canyons',
      start: { x: -40, z: 248 },
      time: 10.5,
      companions: ['nscho_tschi'],
      money: 45,
      honor: 12,
      codex: ['codex_apachen'],
    },
    [
      say(
        'Ontwaken in het adobe-huis',
        'Nscho-tschi in ivoorleer met turquoise schouderdoek zit naast je legerstede.',
        at('mescalero_pueblo', -6, 6),
        [
          ['Nscho-tschi', 'Mijn broeder heeft jou zwaar verwond, maar mijn kruiden zullen je hart weer sterk maken, Schar-lih.'],
          ['Old Shatterhand', 'Dank u, Mooie Dag. Zo\'n zachte stem had ik midden in deze woestijn niet verwacht.'],
        ],
        { narrationId: 'b1_pueblo_nscho_tschi' }
      ),
      act(
        'Kruidenkompres & helder water',
        'Neem het geneeskrachtige kompres en water aan terwijl de koorts wegtrekt [F].',
        at('mescalero_pueblo', -6, 2)
      ),
      say(
        'Nscho-tschi\'s verlangen',
        'Ze vraagt honderduit over het oosten, scholen en de boeken van de blanken.',
        at('mescalero_pueblo', -4, 0),
        [
          ['Nscho-tschi', 'Ik wil leren lezen en schrijven zoals de vrouwen in jouw grote steden.'],
          ['Old Shatterhand', 'Als ik dit overleef, zal ik je alles leren wat ik weet.'],
        ]
      ),
      say(
        'Stil bezoek van Winnetou',
        'Winnetou staat zwijgend in de deuropening — je voelt zowel respect als pijn.',
        at('mescalero_pueblo', 2, 0),
        [
          ['Winnetou', 'U vocht als een leeuw en sloeg mij zonder mij te doden. Toch eist de wet van ons volk recht voor Klekih-petra.'],
        ]
      ),
      act(
        'Naar het dorpsplein voor de Raad',
        'Wandel hersteld maar ongewapend naar het volle dorpsplein van het pueblo [F].',
        at('mescalero_pueblo', 0, -4)
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m17_martelpaal_vonnis',
      title: 'De Martelpaal & Rattlers Vonnis',
      subtitle: 'De Grote Raad van Intschu-tschuna & het godsoordeel',
      summary:
        'Rattler krijgt zijn verdiende straf. Wanneer Old Shatterhand verklaart dat hij Intschu-tschuna en Winnetou bij de Kiowa\'s redde, gelooft het opperhoofd hem niet zonder bewijs — en spreekt hij het oude godsoordeel van de rivier uit.',
      region: 'canyons',
      start: { x: -40, z: 238 },
      time: 12.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 50,
      honor: 14,
    },
    [
      say(
        'Grote Raad van Intschu-tschuna',
        'Het opperhoofd met vijf adelaarsveren opent het vonnis over de blanke gevangenen.',
        at('mescalero_pueblo', 0, -6),
        [
          ['Intschu-tschuna', 'De moordenaar van Klekih-petra zal zijn straf niet ontlopen!'],
        ]
      ),
      act(
        'Rattlers vonnis aan de martelpaal',
        'Wees getuige van Rattlers rechtvaardige veroordeling door de stamraad [F].',
        at('mescalero_pueblo', -12, -10)
      ),
      say(
        'Claim van de Kiowa-redding',
        'Sam, Dick en Will staan geboeid klaar; Old Shatterhand eist hun vrijheid op.',
        at('mescalero_pueblo', 0, -8),
        [
          ['Old Shatterhand', 'Ik sneed in het donker de riemen van jou en Winnetou door! Ik heb een haarlok van jouw zoon als bewijs!'],
          ['Sam Hawkens', 'Dat is de zuivere waarheid, opperhoofd — als ik me niet vergis!'],
        ]
      ),
      act(
        'Het bewijs ligt bij de buit',
        'Je zoekt naar je jas met Winnetou\'s haarlok — maar die ligt ver weg in het raadhuis [F].',
        at('mescalero_pueblo', 6, -8)
      ),
      say(
        'Het godsoordeel van de rivier',
        'Intschu-tschuna spreekt het eeuwenoude Apache-oordeel uit!',
        at('mescalero_pueblo', 0, -10),
        [
          ['Intschu-tschuna', 'Zonder bewijs spreekt het water! Zwem ongewapend de rivier over naar de grote ceder. Ik jaag je achterna met mijn mes. Bereik je de boom levend — dan zijn alle vier de blanken vrij!'],
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m18_rivierduel',
      title: 'Het Epische Rivierduel met Intschu-tschuna',
      subtitle: 'Zwemmen, onderwater-parry, ontwapening & de edele redding!',
      summary:
        'De beroemdste scène uit Winnetou I in volle glorie: ongewapend de woeste rivier overzwemmen terwijl Intschu-tschuna met zijn lange mes tussen de tanden jaagt — en hem bewusteloos uit de diepte redden in plaats van te vluchten!',
      region: 'canyons',
      start: { x: 34, z: -20 },
      time: 13.0,
      companions: ['winnetou', 'sam_hawkens'],
      money: 120,
      honor: 35,
    },
    [
      act(
        'Naar de brede rivieroever',
        'Honderden Apachen staan zwijgend langs de rotsen; aan de overkant staat de grote cederboom [F].',
        at('rio_pecos_gorge', -22, 18)
      ),
      act(
        'Oog in oog aan de waterkant',
        'Jij bent volledig ongewapend — Intschu-tschuna klemt zijn vlijmscherpe mes tussen de tanden [F].',
        at('rio_pecos_gorge', -16, 14),
        { equipWeapon: 'fists' }
      ),
      swimDuel(
        'Fase 1 — Sprong & Stroming',
        'Duik in de snelstromende Rio Pecos! Zwem met [W] schuin tegen de sterke stroming in.',
        { x: 66, z: -84 }
      ),
      swimDuel(
        'Fase 2 — De Achtervolging',
        'Intschu-tschuna klieft het water en haalt je snel in — duik onder zodra hij uithaalt [C]!',
        { x: 70, z: -96 }
      ),
      swimDuel(
        'Fase 3 — Onderwatergevecht',
        'Let op je zuurstofbalk (O₂)! Blokkeer Intschu-tschuna\'s mesarm onder water [Q]!',
        { x: 74, z: -108 }
      ),
      swimDuel(
        'Fase 4 — De Ontwapening & Vuistslag',
        'Kom boven voor lucht, sla het mes uit zijn hand en geef hem één Shatterhand-vuistslag [F / Klik]!',
        { x: 78, z: -120 }
      ),
      swimDuel(
        'Fase 5 — De Edele Keuze',
        'Intschu-tschuna zinkt bewusteloos weg! Duik terug in de diepte en trek het opperhoofd omhoog [F]!',
        { x: 82, z: -132 }
      ),
      swimDuel(
        'Fase 6 — De Overkant & De Ceder',
        'Sleep het bewusteloze opperhoofd tegen de stroming in naar de oever en raak de grote ceder aan [W]!',
        { x: 96, z: -142 }
      ),
      say(
        'De Haarlok & Vrijspraak',
        'Stilte vol ontzag bij de hele stam. Intschu-tschuna komt bij — en je toont Winnetou\'s haarlok uit je jas!',
        at('rio_pecos_gorge', 26, -22),
        [
          ['Intschu-tschuna', 'Deze blanke man had de ceder kunnen raken en mij kunnen laten verdrinken — maar hij redde mijn leven! En kijk: mijn zoons haarlok! Alle vier zijn vrij!'],
          ['Winnetou', 'Uff! Mijn broeder heeft een hart van zuiver goud. Breng hem zijn Berendoder en al zijn wapens terug!'],
        ],
        { unlockWeapons: ['baerentoeter', 'colt_revolver', 'bowie_knife', 'lasso'] }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m19_bloedbroederschap',
      title: 'Bloedbroederschap, Hatatitla & Apache-lessen',
      subtitle: 'De school der Apachen & het wonderpaard Bliksem',
      summary:
        'De plechtige bloedbroederschap verbindt Old Shatterhand en Winnetou voor eeuwig. Intschu-tschuna schenkt je Hatatitla (tweeling van Iltschi) en Winnetou leert je de geheimen van de Apachen.',
      region: 'canyons',
      start: { x: -40, z: 235 },
      time: 11.0,
      companions: ['winnetou', 'intschu_tschuna', 'nscho_tschi'],
      money: 110,
      honor: 30,
      codex: ['codex_hatatitla_iltschi'],
    },
    [
      act(
        'De Bloedbroederschap',
        'Drink het broederbloed met Winnetou — voor altijd één hart en één ziel [F]!',
        at('mescalero_pueblo', 0, -4),
        { rep: { mescalero_apaches: 100 }, narrationId: 'b1_bloedbroederschap' }
      ),
      act(
        'Schenking van Hatatitla (Bliksem)',
        'Ontvang van Intschu-tschuna het zwarte Apache-wonderpaard Hatatitla, tweeling van Iltschi [F]!',
        at('mescalero_pueblo', 14, -2),
        { unlockHorse: 'hatatitla' }
      ),
      ride(
        'Eerste galop naast Winnetou',
        'Stijg op [E] op Hatatitla en vlieg zij aan zij met Winnetou (op Iltschi) door de canyon!',
        at('mescalero_pueblo', 62, -32)
      ),
      stalk(
        'Les 1: Geruisloos rotsklimmen',
        'Volg Winnetou sluipend [C] over de losse canyonstenen zonder één steen te laten rollen.',
        at('mescalero_pueblo', 74, -46)
      ),
      act(
        'Les 2: Rookseinen & Apache-taal',
        'Lees samen met Winnetou de geheime rooksignalen en sporen op kale rots [F].',
        at('mescalero_pueblo', 78, -52)
      ),
      shoot(
        'Les 3: Apachen-boog & tomahawk',
        'Raak 3 doelen geruisloos met de nieuwe Apachen-jachtboog!',
        at('mescalero_pueblo', 84, -60),
        3,
        { unlockWeapons: ['bow', 'tomahawk', 'smoke_pouch'], equipWeapon: 'bow' }
      ),
      say(
        'Les geven aan Nscho-tschi',
        'Terug in het pueblo leer je Nscho-tschi lezen en schrijven; zij besluit naar St. Louis te willen reizen.',
        at('mescalero_pueblo', -6, 2),
        [
          ['Nscho-tschi', 'Schar-lih, ik wil de taal en wijsheid van jouw volk leren zodat ik mijn broeder waardig ben.'],
          ['Intschu-tschuna', 'Goed, mijn dochter. Morgen trekken wij naar de geheime goudberg Nugget-tsil om het goud voor jouw reis te halen.'],
        ]
      ),
      say(
        'Voorbereiding op Nugget-tsil',
        'Winnetou voelt een vreemde onrust over de tocht van morgen.',
        at('mescalero_pueblo', 0, 6),
        [
          ['Winnetou', 'Neem Hatatitla en je zware Berendoder mee, mijn broeder. Moge de Grote Geest ons beschermen.'],
        ]
      ),
    ]
  ),
];

import type { MissionDef } from '../../types';
import {
  at,
  choiceLine,
  holdAct,
  lines,
  mission,
  ride,
  say,
  sayChoice,
  shoot,
  stalk,
  swimDuel,
} from './dsl';

/**
 * ACTE 5 — Mescalero-Pueblo, Het Epische Rivierduel & Bloedbroederschap (4 missies · 27 minimissies)
 * M18 is verrijkt met juichende Apachen op beide oevers & een monumentale 14m 3D Cederboom!
 */
const RIVER_DUEL_SCENE = {
  spectacles: ['river_duel_fx' as const],
  sceneProps: [
    { id: 'm18_cedar', kind: 'cedar_tree' as const, x: 96, z: -146 },
  ],
  sceneActors: [
    { id: 'm18_c1', characterId: 'winnetou', name: 'Winnetou', x: 54, z: -76, pose: 'cheer' as const, yaw: 0.4 },
    { id: 'm18_c2', characterId: 'nscho_tschi', name: 'Nscho-tschi', x: 50, z: -78, pose: 'cheer' as const, yaw: 0.4 },
    { id: 'm18_c3', name: 'Apache-krijger', x: 58, z: -74, pose: 'cheer' as const, yaw: 0.2 },
    { id: 'm18_c4', name: 'Apache-krijger', x: 88, z: -140, pose: 'cheer' as const, yaw: -2.4 },
    { id: 'm18_c5', name: 'Apache-oudste', x: 102, z: -142, pose: 'cheer' as const, yaw: -2.6 },
  ],
};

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
      challenges: [
        { id: 'm16_peace', label: 'Win het vertrouwen van Nscho-tschi en Winnetou', kind: 'no_alarm' },
        { id: 'm16_time', label: 'Wandel hersteld naar het dorpsplein binnen 3,5 min', kind: 'time_under', threshold: 210 },
      ],
    },
    [
      say(
        'Ontwaken in het adobe-huis',
        'Nscho-tschi in ivoorleer met turquoise schouderdoek zit naast je legerstede.',
        at('mescalero_pueblo', -6, 6),
        [
          ['Nscho-tschi', 'Mijn broeder heeft jou zwaar verwond, maar mijn kruiden zullen je hart weer sterk maken, Schar-lih.'],
          ['Old Shatterhand', 'Dank u, Mooie Dag. Zo\'n zachte stem had ik midden in deze woestijn niet verwacht.'],
          ['Nscho-tschi', 'Drink eerst van dit heldere bronwater — de koorts zakt al.'],
        ],
        {
          narrationId: 'b1_pueblo_nscho_tschi',
          sceneProps: [{ id: 'm16_herb', kind: 'herb_bowl', x: at('mescalero_pueblo', -5.5, 4.5).x, z: at('mescalero_pueblo', -5.5, 4.5).z }],
          sceneActors: [
            { id: 'm16_ns', characterId: 'nscho_tschi', name: 'Nscho-tschi', x: at('mescalero_pueblo', -6, 4).x, z: at('mescalero_pueblo', -6, 4).z, pose: 'kneel' },
          ],
        }
      ),
      holdAct(
        'Kruidenkompres & helder water',
        'Houd [F] ingedrukt om het geneeskrachtige kompres en bronwater van Nscho-tschi aan te nemen.',
        at('mescalero_pueblo', -6, 2),
        {
          verb: 'Kruiden innemen',
          durationSec: 1.8,
          steps: ['Kompres verversen...', 'Kruidenthee drinken...', 'Krachten keren terug!'],
          resultToast: '✓ De koorts zakt — je voelt je weer sterk genoeg om te lopen.',
        },
        {
          sceneProps: [{ id: 'm16_herb2', kind: 'herb_bowl', x: at('mescalero_pueblo', -6, 2).x, z: at('mescalero_pueblo', -6, 2).z }],
        }
      ),
      sayChoice(
        'Nscho-tschi\'s verlangen',
        'Ze vraagt honderduit over het oosten, scholen en de boeken van de blanken.',
        at('mescalero_pueblo', -4, 0),
        [
          ...lines([
            ['Nscho-tschi', 'Ik wil leren lezen en schrijven zoals de vrouwen in jouw grote steden.'],
          ]),
          choiceLine('Old Shatterhand', 'Haar ogen stralen van nieuwsgierigheid:', [
            {
              label: '“Als ik dit overleef, leer ik je alles wat ik weet — letter voor letter.”',
              honorDelta: 10,
              repDelta: { mescalero_apaches: 12 },
              response: 'Dan zal Mooie Dag elke dag voor jou bidden bij de Grote Geest, Schar-lih.',
            },
            {
              label: '“Ook zonder boeken bezit jij meer wijsheid dan velen in St. Louis.”',
              honorDelta: 8,
              response: 'Je spreekt zacht en eerlijk — ik begrijp waarom Winnetou naar je staarde.',
            },
          ]),
        ]
      ),
      say(
        'Stil bezoek van Winnetou',
        'Winnetou staat zwijgend in de deuropening — je voelt zowel respect als pijn.',
        at('mescalero_pueblo', 2, 0),
        [
          ['Winnetou', 'U vocht als een leeuw en sloeg mij zonder mij te doden. Toch eist de wet van ons volk recht voor Klekih-petra.'],
          ['Old Shatterhand', 'Ik vrees de waarheid niet, Winnetou. Laat de Grote Raad spreken.'],
        ],
        {
          sceneActors: [
            { id: 'm16_win', characterId: 'winnetou', name: 'Winnetou', x: at('mescalero_pueblo', 2, -1).x, z: at('mescalero_pueblo', 2, -1).z, pose: 'stand', yaw: -0.4 },
          ],
        }
      ),
      holdAct(
        'Naar het dorpsplein voor de Raad',
        'Houd [F] ingedrukt om waardig en ongewapend het volle dorpsplein van het pueblo op te lopen.',
        at('mescalero_pueblo', 0, -4),
        {
          verb: 'Raad tegemoet treden',
          durationSec: 1.4,
          steps: ['Rechtop de schaduw uitstappen...', 'Voor het opperhoofd gaan staan!'],
          resultToast: '✓ Heel het Mescalero-pueblo zwijgt wanneer je het plein betreedt.',
        }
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
      challenges: [
        { id: 'm17_calm', label: 'Blijf kalm voor de stamraad zonder verzet', kind: 'no_alarm' },
        { id: 'm17_time', label: 'Doorsta het proces binnen 4 minuten', kind: 'time_under', threshold: 240 },
      ],
    },
    [
      say(
        'Grote Raad van Intschu-tschuna',
        'Het opperhoofd met vijf adelaarsveren opent het vonnis over de blanke gevangenen.',
        at('mescalero_pueblo', 0, -6),
        [
          ['Intschu-tschuna', 'De moordenaar van Klekih-petra zal zijn straf niet ontlopen!'],
          ['Winnetou', 'Het oordeel der Mescalero\'s is rechtvaardig maar onverbiddelijk.'],
        ],
        {
          sceneProps: [{ id: 'm17_stake', kind: 'torture_stake', x: at('mescalero_pueblo', -12, -10).x, z: at('mescalero_pueblo', -12, -10).z }],
          sceneActors: [
            { id: 'm17_ic', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('mescalero_pueblo', 0, -10).x, z: at('mescalero_pueblo', 0, -10).z, pose: 'stand' },
            { id: 'm17_rat', characterId: 'rattler', name: 'Rattler', x: at('mescalero_pueblo', -12, -10).x, z: at('mescalero_pueblo', -12, -10).z, pose: 'bound_stake' },
          ],
          spectacles: ['war_dance'],
        }
      ),
      holdAct(
        'Rattlers vonnis aan de martelpaal',
        'Houd [F] in om zwijgend getuige te zijn van Rattlers veroordeling door de stamraad.',
        at('mescalero_pueblo', -12, -10),
        {
          verb: 'Vonnis aanhoren',
          durationSec: 1.8,
          steps: ['De stamraad spreekt...', 'Rattler ondergaat zijn rechtvaardige straf.'],
          resultToast: 'Nu richten alle blikken zich op jou, Sam, Dick en Will...',
        },
        {
          sceneProps: [{ id: 'm17_stake2', kind: 'torture_stake', x: at('mescalero_pueblo', -12, -10).x, z: at('mescalero_pueblo', -12, -10).z }],
          sceneActors: [
            { id: 'm17_rat2', characterId: 'rattler', name: 'Rattler', x: at('mescalero_pueblo', -12, -10).x, z: at('mescalero_pueblo', -12, -10).z, pose: 'bound_stake' },
          ],
        }
      ),
      sayChoice(
        'Claim van de Kiowa-redding',
        'Sam, Dick en Will staan geboeid klaar; Old Shatterhand eist hun vrijheid op.',
        at('mescalero_pueblo', 0, -8),
        [
          ...lines([
            ['Old Shatterhand', 'Ik sneed in het donker de riemen van jou en Winnetou door! Ik heb een haarlok van jouw zoon als bewijs!'],
          ]),
          choiceLine('Intschu-tschuna', 'Het opperhoofd fronst diep over jouw bewering:', [
            {
              label: '“Laat mijn jas brengen — dan ziet elke krijger Winnetou\'s zwarte haarlok!”',
              honorDelta: 8,
              response: 'Mooie woorden kan elke dief spreken! Uw jas ligt niet hier, bleekgezicht.',
            },
            {
              label: '“Vraag mij welke proef u wilt — ik vrees geen enkel godsoordeel!”',
              honorDelta: 10,
              response: 'Grote moed! Dan zal de woeste Rio Pecos zelf spreken!',
            },
          ]),
        ]
      ),
      holdAct(
        'Het bewijs ligt bij de buit',
        'Houd [F] in om tussen de buitgemaakte zadels naar je jas met Winnetou\'s haarlok te zoeken.',
        at('mescalero_pueblo', 6, -8),
        {
          verb: 'Buit doorzoeken',
          durationSec: 1.8,
          steps: ['Kisten en dekens doorzoeken...', 'Jas met haarlok ligt vergrendeld in het raadhuis!'],
          resultToast: '⚠️ Zonder de haarlok moet het rivier-godsoordeel beslissen!',
        }
      ),
      say(
        'Het godsoordeel van de rivier',
        'Intschu-tschuna spreekt het eeuwenoude Apache-oordeel uit!',
        at('mescalero_pueblo', 0, -10),
        [
          ['Intschu-tschuna', 'Zonder bewijs spreekt het water! Zwem ongewapend de rivier over naar de grote ceder. Ik jaag je achterna met mijn mes. Bereik je de boom levend — dan zijn alle vier de blanken vrij!'],
          ['Sam Hawkens', 'Allemachtig, Charley — zwem voor je leven, jongen!'],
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
      challenges: [
        { id: 'm18_o2', label: 'Houd je zuurstof (O₂) boven de 25% tijdens het hele duel', kind: 'oxygen_safe', threshold: 25 },
        { id: 'm18_parry', label: 'Voer de onderwater-parry uit zonder te aarzelen', kind: 'counter_parry', threshold: 1 },
      ],
    },
    [
      holdAct(
        'Naar de brede rivieroever',
        'Houd [F] in aan de rotsrand — honderden Apachen zwijgen; aan de overkant staat de grote cederboom.',
        at('rio_pecos_gorge', -22, 18),
        {
          verb: 'Rivier overzien',
          durationSec: 1.5,
          steps: ['Stroming peilen...', 'De grote ceder op de verre oever aanwijzen!'],
          resultToast: '✓ Beide oevers staan vol Apachen — het godsoordeel begint!',
        },
        RIVER_DUEL_SCENE
      ),
      holdAct(
        'Oog in oog aan de waterkant',
        'Houd [F] in om naar de waterkant te lopen — Intschu-tschuna klemt zijn vlijmscherpe mes tussen de tanden.',
        at('rio_pecos_gorge', -16, 14),
        {
          verb: 'Klaarmaken voor de sprong',
          durationSec: 1.4,
          steps: ['Diep ademhalen...', 'Klaar om te duiken!'],
          resultToast: '✓ Eén signaal van Winnetou — SPRING!',
        },
        { equipWeapon: 'fists', ...RIVER_DUEL_SCENE }
      ),
      swimDuel(
        'Fase 1 — Sprong & Stroming',
        'Duik in de snelstromende Rio Pecos! Zwem met [W] schuin tegen de sterke stroming in.',
        { x: 66, z: -84 },
        RIVER_DUEL_SCENE
      ),
      swimDuel(
        'Fase 2 — De Achtervolging',
        'Intschu-tschuna klieft het water en haalt je snel in — duik onder zodra hij uithaalt [C]!',
        { x: 70, z: -96 },
        RIVER_DUEL_SCENE
      ),
      swimDuel(
        'Fase 3 — Onderwatergevecht',
        'Let op je zuurstofbalk (O₂)! Blokkeer Intschu-tschuna\'s mesarm onder water [Q]!',
        { x: 74, z: -108 },
        RIVER_DUEL_SCENE
      ),
      swimDuel(
        'Fase 4 — De Ontwapening & Vuistslag',
        'Kom boven voor lucht, sla het mes uit zijn hand en geef hem één Shatterhand-vuistslag [F / Klik]!',
        { x: 78, z: -120 },
        RIVER_DUEL_SCENE
      ),
      swimDuel(
        'Fase 5 — De Edele Keuze',
        'Intschu-tschuna zinkt bewusteloos weg! Duik terug in de diepte en trek het opperhoofd omhoog [F]!',
        { x: 82, z: -132 },
        RIVER_DUEL_SCENE
      ),
      swimDuel(
        'Fase 6 — De Overkant & De Ceder',
        'Sleep het bewusteloze opperhoofd tegen de stroming in naar de oever en raak de grote ceder aan [W]!',
        { x: 96, z: -142 },
        RIVER_DUEL_SCENE
      ),
      sayChoice(
        'De Haarlok & Vrijspraak',
        'Stilte vol ontzag bij de hele stam. Intschu-tschuna komt bij — en je toont Winnetou\'s haarlok!',
        at('rio_pecos_gorge', 26, -22),
        [
          ...lines([
            ['Intschu-tschuna', 'Deze blanke man had de ceder kunnen raken en mij kunnen laten verdrinken — maar hij redde mijn leven! En kijk: mijn zoons haarlok! Alle vier zijn vrij!'],
          ]),
          choiceLine('Winnetou', '“Uff! Mijn broeder heeft een hart van zuiver goud. Wat wenst gij nu van het Apache-volk?”', [
            {
              label: '“Slechts vrede voor mijn vrienden en de vriendschap van Winnetou.”',
              honorDelta: 15,
              repDelta: { mescalero_apaches: 20 },
              response: 'Morgen drinken wij het bloed van broeders! Breng hem zijn Berendoder terug!',
            },
            {
              label: '“Geef mijn makkers hun paarden terug en laat mij Klekih-petra\'s werk voortzetten.”',
              honorDelta: 12,
              repDelta: { mescalero_apaches: 15 },
              response: 'Een edele wens! Heel de stam zal u als broeder eren!',
            },
          ]),
        ],
        { unlockWeapons: ['baerentoeter', 'colt_revolver', 'bowie_knife', 'lasso'], ...RIVER_DUEL_SCENE }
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
      challenges: [
        { id: 'm19_acc', label: 'Raak alle 3 doelen met de Apachen-boog zonder te missen', kind: 'accuracy_100' },
        { id: 'm19_time', label: 'Voltooi de hele Apache-school binnen 5 minuten', kind: 'time_under', threshold: 300 },
      ],
    },
    [
      holdAct(
        'De Bloedbroederschap',
        'Houd [F] ingedrukt bij het gouden vat om het plechtige broederbloed met Winnetou te drinken!',
        at('mescalero_pueblo', 0, -4),
        {
          verb: 'Broederschap sluiten',
          durationSec: 2.2,
          steps: ['Beide polsen licht aanraken...', 'Druppel in de gouden kelk...', 'Eeuwig één hart en één ziel!'],
          resultToast: '✓ Bloedbroeders voor eeuwig — Schar-lih & Winnetou!',
        },
        {
          rep: { mescalero_apaches: 100 },
          narrationId: 'b1_bloedbroederschap',
          sceneProps: [{ id: 'm19_cup', kind: 'blood_chalice', x: at('mescalero_pueblo', 0, -4).x, z: at('mescalero_pueblo', 0, -4).z }],
          sceneActors: [
            { id: 'm19_win', characterId: 'winnetou', name: 'Winnetou', x: at('mescalero_pueblo', -1.2, -4.4).x, z: at('mescalero_pueblo', -1.2, -4.4).z, pose: 'stand', yaw: 1.2 },
            { id: 'm19_ic', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('mescalero_pueblo', 1.5, -5.0).x, z: at('mescalero_pueblo', 1.5, -5.0).z, pose: 'stand', yaw: -1.1 },
          ],
          spectacles: ['blood_brotherhood_fx'],
        }
      ),
      holdAct(
        'Schenking van Hatatitla (Bliksem)',
        'Houd [F] in naast Intschu-tschuna om het gitzwarte wonderpaard Hatatitla te ontvangen!',
        at('mescalero_pueblo', 14, -2),
        {
          verb: 'Hatatitla aannemen',
          durationSec: 2.0,
          steps: ['Hand op Hatatitla\'s voorhoofd leggen...', 'Hij herkent zijn nieuwe meester!'],
          resultToast: '✓ Hatatitla (Bliksem) is nu jouw trouwe paard!',
        },
        {
          unlockHorse: 'hatatitla',
          sceneActors: [
            { id: 'm19_hat', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('mescalero_pueblo', 14, -2).x, z: at('mescalero_pueblo', 14, -2).z, pose: 'mounted', horseColor: '#141212', horseBlaze: true },
          ],
          spectacles: ['blood_brotherhood_fx'],
        }
      ),
      ride(
        'Eerste galop naast Winnetou',
        'Stijg op [E] op Hatatitla en vlieg zij aan zij met Winnetou (op Iltschi) door de canyon!',
        at('mescalero_pueblo', 62, -32),
        {
          banter: [
            { speaker: 'Winnetou', text: 'Hatatitla en Iltschi zijn broeders, net als wij — samen haalt geen wind ons in!' },
          ],
        }
      ),
      stalk(
        'Les 1: Geruisloos rotsklimmen',
        'Volg Winnetou sluipend [C] over de losse canyonstenen zonder één steen te laten rollen.',
        at('mescalero_pueblo', 74, -46)
      ),
      holdAct(
        'Les 2: Rookseinen & Apache-taal',
        'Houd [F] ingedrukt om samen met Winnetou de geheime rooksignalen en sporen op kale rots te lezen.',
        at('mescalero_pueblo', 78, -52),
        {
          verb: 'Rookseinen ontcijferen',
          durationSec: 1.8,
          steps: ['Rookpluim tellen...', 'Steensporen meten...', 'Betekenis bevestigen!'],
          propSwapId: 'm19_smoke',
          resultToast: '✓ Je leest nu de geheime Apache-rooksignalen!',
        },
        {
          sceneProps: [{ id: 'm19_smoke', kind: 'smoke_signal', x: at('mescalero_pueblo', 94, -74).x, z: at('mescalero_pueblo', 94, -74).z }],
        }
      ),
      shoot(
        'Les 3: Apachen-boog & tomahawk',
        'Raak 3 doelen geruisloos met de nieuwe Apachen-jachtboog!',
        at('mescalero_pueblo', 84, -60),
        3,
        { unlockWeapons: ['bow', 'tomahawk', 'smoke_pouch'], equipWeapon: 'bow' }
      ),
      sayChoice(
        'Les geven aan Nscho-tschi',
        'Terug in het pueblo leer je Nscho-tschi lezen en schrijven; zij besluit naar St. Louis te willen reizen.',
        at('mescalero_pueblo', -6, 2),
        [
          ...lines([
            ['Nscho-tschi', 'Schar-lih, ik wil de taal en wijsheid van jouw volk leren zodat ik mijn broeder waardig ben.'],
          ]),
          choiceLine('Intschu-tschuna', '“Morgen trekken wij naar de geheime goudberg Nugget-tsil voor het goud van jouw reis.”', [
            {
              label: '“Laat Winnetou en mij eerst de pas verkennen — goud trekt rovers aan.”',
              honorDelta: 8,
              response: 'Wijs gesproken, mijn blanke zoon! Zo zullen wij voorzichtig rijden.',
            },
            {
              label: '“Met vier wapens en waakzame ogen zijn wij op alles voorbereid.”',
              honorDelta: 5,
              response: 'Goed, maar spreek tegen geen enkele vreemde ooit de naam Nugget-tsil uit.',
            },
          ]),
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

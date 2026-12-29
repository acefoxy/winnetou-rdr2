import type { MissionDef } from '../../types';
import {
  at,
  choiceLine,
  deadeyeDuel,
  duel,
  fight,
  holdAct,
  lines,
  mission,
  ride,
  say,
  sayChoice,
  stealthInfiltrate,
} from './dsl';

/**
 * ACTE 4 — Kiowa-Hinderlaag, De Haarlok & Gevangenschap (4 missies · 27 minimissies)
 * M13 is het AC-sluiphoogtepunt met echte wachters, martelpalen en gebonden Apachen;
 * M14 gebruikt het echte Scherpschutterblik dubbel knieschot op Tangua!
 */
export const ACT_04_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m12_overval_apachen',
      title: 'De Overval op de Apachen',
      subtitle: 'Hinderlaag bij de rivierbocht onder strikte eercode',
      summary:
        'Tangua\'s Kiowa\'s vallen een klein kamp van de Apachen aan en nemen Intschu-tschuna en Winnetou gevangen. Old Shatterhand weigert één enkele Apache te verwonden.',
      region: 'prairie',
      start: { x: -185, z: 120 },
      time: 15.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 55,
      honor: 14,
      challenges: [
        { id: 'm12_no_apache', label: 'Dood geen enkele Apache tijdens de hinderlaag', kind: 'no_apache_kill' },
        { id: 'm12_nonlethal', label: 'Schakel aanvallers bij voorkeur niet-dodelijk uit', kind: 'non_lethal_all' },
      ],
    },
    [
      ride(
        'Met de Kiowa\'s naar de rivierbocht',
        'Rijd zwijgend mee in de richting van het kleine Apache-kamp.',
        at('kiowa_camp', -38, -28),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'Richt geen kogel op de Apachen, jongen — alleen de Kiowa\'s zijn hier de verraders!' },
          ],
        }
      ),
      stealthInfiltrate(
        'Poging om de Apachen te waarschuwen',
        'Hurk [C] en sluip langs de Kiowa-verkenner om zonder argwaan een waarschuwingssignaal te geven.',
        at('kiowa_camp', -54, -42),
        [
          {
            id: 'm12_scout',
            label: 'Kiowa-verkenner',
            archetype: 'kiowa',
            visionRange: 18,
            waypoints: [
              at('kiowa_camp', -46, -34),
              at('kiowa_camp', -58, -32),
            ],
          },
        ]
      ),
      fight(
        'Overval zonder bloedbad',
        'Verdedig jezelf en ontwapen aanvallers zonder op de Apachen te schieten (+Eer).',
        at('kiowa_camp', -62, -48),
        'kiowa',
        4,
        'Kiowa-aanvallers'
      ),
      holdAct(
        'Intschu-tschuna & Winnetou geboeid',
        'Houd [F] in vanuit de dekking om te zien waar de geboeide Apachen naartoe gesleept worden.',
        at('kiowa_camp', -52, -40),
        {
          verb: 'Gevangenneming volgen',
          durationSec: 1.8,
          steps: ['Blik op de gevangenen houden...', 'Route naar de martelpalen noteren!'],
          resultToast: '✓ Beide Apachen worden naar het midden van het Kiowa-kamp gebracht.',
        },
        {
          sceneActors: [
            { id: 'm12_chief', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('kiowa_camp', -52, -40).x, z: at('kiowa_camp', -52, -40).z, pose: 'kneel' },
            { id: 'm12_winn', characterId: 'winnetou', name: 'Winnetou', x: at('kiowa_camp', -54, -40).x, z: at('kiowa_camp', -54, -40).z, pose: 'kneel' },
          ],
        }
      ),
      sayChoice(
        'Besluit tot nachtelijke redding',
        'Terug aan de rand van het Kiowa-kamp smeed je met Sam een gewaagd plan.',
        at('kiowa_camp', 48, 22),
        [
          ...lines([
            ['Old Shatterhand', 'Die twee edele mannen sterven niet aan Tangua\'s martelpaal. Vannacht snijd ik hun riemen door!'],
          ]),
          choiceLine('Sam Hawkens', 'Sam grijnst nerveus en kijkt naar zijn trouwe geweer Liddy:', [
            {
              label: '“Ik ga alleen in het donker — jullie houden de paarden gereed.”',
              honorDelta: 8,
              response: 'Een echte westman! Maar neem as voor je gezicht mee zodat ze je niet zien!',
            },
            {
              label: '“Blijf op het signaal wachten met Liddy klaar als alles misgaat.”',
              honorDelta: 6,
              response: 'Hihihi, reken maar op ons klaverblad, als ik me niet vergis!',
            },
          ]),
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m13_haarlok',
      title: 'De Nachtelijke Redding & Winnetou\'s Haarlok',
      subtitle: 'Sluipen in het donker & het beslissende bewijsstuk',
      summary:
        'In het holst van de nacht maak je je gezicht zwart met as, sluip je langs echte patrouillerende wachters, snijd je Intschu-tschuna en Winnetou los aan de martelpalen — én knip je stiekem één haarlok van Winnetou af als onweerlegbaar bewijs.',
      region: 'prairie',
      start: { x: -165, z: 145 },
      time: 23.5,
      companions: ['sam_hawkens'],
      money: 80,
      honor: 24,
      challenges: [
        { id: 'm13_no_alarm', label: 'Voltooi de hele bevrijding zonder één alarm', kind: 'no_alarm' },
        { id: 'm13_whistle', label: 'Lok een Kiowa-wachter met het lokfluitje [B]', kind: 'whistle_used' },
      ],
    },
    [
      holdAct(
        'Gezicht donker maken met as',
        'Houd [F] ingedrukt bij het gedoofde vuur om as op je gezicht en handen te smeren.',
        at('kiowa_camp', 42, 26),
        {
          verb: 'Camouflage aanbrengen',
          durationSec: 1.8,
          steps: ['Koude houtskool nemen...', 'Gezicht & handen zwart maken...', 'Sporen rond het kamp uitwissen!'],
          resultToast: '✓ Je gaat nu volledig op in de nacht!',
        },
        {
          sceneProps: [{ id: 'm13_ashfire', kind: 'campfire_pit', x: at('kiowa_camp', 42, 26).x, z: at('kiowa_camp', 42, 26).z, state: 'initial' }],
          spectacles: ['war_dance'],
        }
      ),
      stealthInfiltrate(
        'Voorbij de buitenste wachters',
        'Hurk [C] en sluip geruisloos door het hoge gras langs de 2 patrouillerende Kiowa-wachters.',
        at('kiowa_camp', 24, 18),
        [
          {
            id: 'm13_g1',
            label: 'Buitenwachter Noord',
            archetype: 'kiowa',
            visionRange: 17,
            waypoints: [
              at('kiowa_camp', 30, 14),
              at('kiowa_camp', 22, 26),
            ],
          },
          {
            id: 'm13_g2',
            label: 'Buitenwachter Zuid',
            archetype: 'kiowa',
            visionRange: 17,
            waypoints: [
              at('kiowa_camp', 28, 22),
              at('kiowa_camp', 18, 12),
            ],
          },
        ]
      ),
      stealthInfiltrate(
        'Patrouille weglokken',
        'Gebruik het lokfluitje [B] om de patrouillerende krijger bij de tenten weg te lokken.',
        at('kiowa_camp', 14, 10),
        [
          {
            id: 'm13_g3',
            label: 'Tentwachter',
            archetype: 'kiowa',
            visionRange: 16,
            waypoints: [
              at('kiowa_camp', 14, 6),
              at('kiowa_camp', 14, 18),
            ],
          },
        ]
      ),
      stealthInfiltrate(
        'Bewaker bij de martelpalen',
        'Schakel de bewaker stil uit met een Shatterhand-knockout [F] zonder alarm te slaan!',
        at('kiowa_camp', 2, 2),
        [
          {
            id: 'm13_g4',
            label: 'Paalwachter',
            archetype: 'kiowa',
            visionRange: 15,
            requireTakedown: true,
            waypoints: [
              at('kiowa_camp', 1, 3),
              at('kiowa_camp', 4, -2),
            ],
          },
        ],
        {
          sceneProps: [
            { id: 'm13_stake1', kind: 'torture_stake', x: at('kiowa_camp', -4, -4).x, z: at('kiowa_camp', -4, -4).z },
            { id: 'm13_stake2', kind: 'torture_stake', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z },
          ],
          sceneActors: [
            { id: 'm13_ic', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('kiowa_camp', -4, -4).x, z: at('kiowa_camp', -4, -4).z, pose: 'bound_stake' },
            { id: 'm13_wn', characterId: 'winnetou', name: 'Winnetou', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z, pose: 'bound_stake' },
          ],
          spectacles: ['war_dance'],
        }
      ),
      holdAct(
        'Riemen van Intschu-tschuna doorsnijden',
        'Houd [F] ingedrukt om geluidloos de leren boeien van het oude opperhoofd door te snijden.',
        at('kiowa_camp', -4, -4),
        {
          verb: 'Boeien doorsnijden',
          durationSec: 2.0,
          steps: ['Mes langs de touwen...', 'Bovenste knoop losmaken...', 'Intschu-tschuna is vrij!'],
          resultToast: '✓ Intschu-tschuna knikt dankbaar in het donker!',
        },
        {
          sceneProps: [
            { id: 'm13_stake1b', kind: 'torture_stake', x: at('kiowa_camp', -4, -4).x, z: at('kiowa_camp', -4, -4).z },
            { id: 'm13_stake2b', kind: 'torture_stake', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z },
          ],
          sceneActors: [
            { id: 'm13_icb', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('kiowa_camp', -4, -4).x, z: at('kiowa_camp', -4, -4).z, pose: 'bound_stake' },
            { id: 'm13_wnb', characterId: 'winnetou', name: 'Winnetou', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z, pose: 'bound_stake' },
          ],
        }
      ),
      holdAct(
        'Boeien van Winnetou doorsnijden',
        'Houd [F] ingedrukt om de jonge Winnetou te bevrijden zonder dat hij je gezicht ziet.',
        at('kiowa_camp', -6, -6),
        {
          verb: 'Winnetou bevrijden',
          durationSec: 2.0,
          steps: ['Achter de paal hurken...', 'Riemen geruisloos doorklieven!'],
          resultToast: '✓ Beide Apachen zijn vrij — nu snel het bewijsstuk!',
        },
        {
          sceneProps: [{ id: 'm13_stake2c', kind: 'torture_stake', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z }],
          sceneActors: [
            { id: 'm13_wnc', characterId: 'winnetou', name: 'Winnetou', x: at('kiowa_camp', -6.5, -5.5).x, z: at('kiowa_camp', -6.5, -5.5).z, pose: 'stand' },
          ],
        }
      ),
      holdAct(
        'De Haarlok van Winnetou',
        'Houd [F] ingedrukt om stiekem één lok van Winnetou\'s zwarte haar af te knippen als bewijs!',
        at('kiowa_camp', -6, -6),
        {
          verb: 'Haarlok afknippen',
          durationSec: 1.6,
          steps: ['Mespunt zacht aanleggen...', 'Zwarte haarlok diep in jaszak bergen!'],
          resultToast: '✓ Winnetou\'s haarlok veilig opgeborgen — ooit redt dit jullie leven!',
        },
        { addItem: 'winnetou_hairlock' }
      ),
      holdAct(
        'Wapens en paarden losmaken',
        'Houd [F] ingedrukt bij de kraal om de paarden los te maken zodat de Apachen kunnen ontkomen.',
        at('kiowa_camp', -18, 12),
        {
          verb: 'Paardentouwen doorsnijden',
          durationSec: 1.8,
          steps: ['Kraalhek openen...', 'Halstertouwen doorsnijden!'],
          resultToast: '✓ De Apachen ontsnappen geruisloos de nacht in!',
        },
        {
          sceneProps: [{ id: 'm13_corral', kind: 'corral_horses', x: at('kiowa_camp', -18, 12).x, z: at('kiowa_camp', -18, 12).z }],
        }
      ),
      stealthInfiltrate(
        'Ongezien terug naar je eigen kamp',
        'Kruip stil [C] door het donkere gras langs de laatste wachter voordat de dageraad aanbreekt.',
        at('kiowa_camp', 42, 28),
        [
          {
            id: 'm13_exfil',
            label: 'Slaapwachter Oost',
            archetype: 'kiowa',
            visionRange: 16,
            waypoints: [
              at('kiowa_camp', 24, 20),
              at('kiowa_camp', 34, 26),
            ],
          },
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m14_knieschot_tangua',
      title: 'Tangua\'s Razernij & Het Schot door Beide Knieën',
      subtitle: 'De oorsprong van Tangua\'s eeuwige haat',
      summary:
        'Bij zonsopgang ontdekt Tangua de lege martelpalen en omsingelt het klaverblad. Om een slachting te voorkomen schiet Old Shatterhand het opperhoofd met uiterste precisie door beide knieën — niet dodelijk, wel voorgoed verlamd.',
      region: 'prairie',
      start: { x: -182, z: 132 },
      time: 6.8,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 80,
      honor: 18,
      challenges: [
        { id: 'm14_dual_knee', label: 'Raak Tangua\'s beide knieën in Scherpschutterblik [R]', kind: 'deadeye_dual_knee' },
        { id: 'm14_nonlethal', label: 'Laat Tangua in leven (niet-dodelijk schot)', kind: 'non_lethal_all' },
      ],
    },
    [
      say(
        'Tangua\'s ontdekking bij zonsopgang',
        'Het woedende opperhoofd beschuldigt de landmeters van verraad.',
        at('kiowa_camp', 18, 12),
        [
          ['Tangua', 'De Apachen zijn weg! De bleekgezichten hebben het mes geleend! Sterf, honden!'],
          ['Sam Hawkens', 'Stil blijven, jongen — nu hangt ons leven aan een zijden draadje!'],
        ],
        {
          sceneProps: [{ id: 'm14_stakes', kind: 'torture_stake', x: at('kiowa_camp', -4, -4).x, z: at('kiowa_camp', -4, -4).z }],
          sceneActors: [
            { id: 'm14_t', characterId: 'tangua', name: 'Tangua', x: at('kiowa_camp', 10, 6).x, z: at('kiowa_camp', 10, 6).z, pose: 'aim', yaw: 0.9 },
          ],
        }
      ),
      holdAct(
        'Omsingeling door Kiowa-krijgers',
        'Houd [F] in om kalm voor Sam, Dick en Will te stappen en je Berendoder te tonen.',
        at('kiowa_camp', 16, 10),
        {
          verb: 'Vooruit stappen',
          durationSec: 1.5,
          steps: ['Tussen de krijgers door stappen...', 'Ogen strak op Tangua houden!'],
          resultToast: '✓ Heel het Kiowa-kamp houdt de adem in...',
        }
      ),
      sayChoice(
        'Uitdaging om bloedbad te voorkomen',
        'Old Shatterhand weigert Tangua te doden, maar waarschuwt hem voor zijn schot.',
        at('kiowa_camp', 14, 8),
        [
          ...lines([
            ['Old Shatterhand', 'Ik wil jouw bloed niet, Tangua — maar als je nog één stap zet, loop je nooit meer!'],
          ]),
          choiceLine('Tangua', 'Tangua grijnst hoonlachend en trekt zijn mes:', [
            {
              label: '“Laatste kans op vrede: laat ons vrij en behoud uw benen!”',
              honorDelta: 8,
              response: 'Pah! Een laffe hond durft niet te schieten!',
            },
            {
              label: '“Kijk naar beide knieën, Tangua — uw laatste waarschuwing!”',
              honorDelta: 4,
              response: 'Dan zult gij sterven voordat uw vinger de trekker raakt!',
            },
          ]),
        ]
      ),
      deadeyeDuel(
        'Het legendarische dubbele knieschot',
        'Activeer Scherpschutterblik [R] en markeer Tangua\'s BEIDE knieën (2× been-markering) met de Berendoder!',
        at('kiowa_camp', 10, 6),
        'Tangua',
        'tangua',
        2,
        { rep: { kiowas: -100 }, equipWeapon: 'baerentoeter' }
      ),
      fight(
        'Uitbreken naar de paarden',
        'Houd de geschrokken Kiowa-krijgers op afstand onder dekking van Sam, Dick en Will.',
        at('kiowa_camp', 30, 18),
        'kiowa',
        5,
        'Kiowa-krijgers'
      ),
      ride(
        'Vlucht naar het rivierkamp',
        'Galoppeer in volle vaart terug naar het landmeterskamp langs de rivier.',
        at('rail_camp', -20, 18),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'Beide knieschijven precies geraakt... ik heb in mijn hele leven nog nooit zo\'n schot gezien!' },
            { speaker: 'Dick Stone', text: 'Maar nu zijn de Kiowa\'s onze ergste vijanden — en de Apachen denken nog steeds dat wij schuldig zijn!' },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m15_wraak_apachen',
      title: 'De Wraak van de Apachen & Het Duel met Winnetou',
      subtitle: 'De steekwond, gevangenneming & koortsige mars',
      summary:
        'Honderden Apachen omsingelen het kamp. Rattler schiet in paniek, Winnetou valt aan (nog onwetend van de redding!) en Old Shatterhand wordt zwaargewond en ontwapend meegevoerd naar het Mescalero-pueblo.',
      region: 'prairie',
      start: { x: 96, z: 54 },
      time: 16.5,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 85,
      honor: 18,
      challenges: [
        { id: 'm15_no_apache', label: 'Dood geen enkele Apache tijdens de verdediging', kind: 'no_apache_kill' },
        { id: 'm15_parry', label: 'Pareer Winnetou in het eervolle duel [Q]', kind: 'counter_parry', threshold: 1 },
      ],
    },
    [
      holdAct(
        'Wagens barricaderen',
        'Houd [F] ingedrukt om de zware voorraadwagens in een verdedigingskring te duwen.',
        at('rail_camp', -6, 10),
        {
          verb: 'Wagenkring bouwen',
          durationSec: 2.2,
          steps: ['Voorste wagen draaien...', 'Tweede huifkar bijschuiven...', 'Verdedigingslinie gesloten!'],
          propSwapId: 'm15_wagons',
          resultToast: '✓ De wagens staan in een stevige kring!',
        },
        {
          sceneProps: [{ id: 'm15_wagons', kind: 'wagon_barricade', x: at('rail_camp', -6, 10).x, z: at('rail_camp', -6, 10).z, state: 'initial' }],
        }
      ),
      sayChoice(
        'Rattler opent het vuur',
        'Old Shatterhand wil onderhandelen, maar de paniekerige Rattler verpest alles.',
        at('rail_camp', -6, 6),
        [
          ...lines([
            ['Old Shatterhand', 'Niet schieten! Ik kan hen bewijzen dat wij niet hun vijanden zijn!'],
          ]),
          choiceLine('Rattler', 'Rattler mikt trillerig op de naderende Apachen:', [
            {
              label: '“Laat dat geweer zakken, lafaard — u jaagt ons allemaal de dood in!”',
              honorDelta: 8,
              response: 'Schiet die rooie duivels neer! Iedereen voor zichzelf!',
            },
            {
              label: '“Geen schot op de Apachen, mannen — verdedig je alleen met de kolf!”',
              honorDelta: 10,
              response: 'Begrepen, Old Shatterhand — we slaan ze alleen terug!',
              responseSpeaker: 'Will Parker',
            },
          ]),
        ],
        {
          sceneProps: [{ id: 'm15_wagons_done', kind: 'wagon_barricade', x: at('rail_camp', -6, 10).x, z: at('rail_camp', -6, 10).z, state: 'done' }],
        }
      ),
      fight(
        'Verdediging onder eercode',
        'Ontwapen de aanvallers of sla ze bewusteloos — dood geen enkele Apache!',
        at('rail_camp', -12, -2),
        'kiowa',
        5,
        'Apache-aanvallers'
      ),
      duel(
        'Het mesduel met Winnetou',
        'Winnetou stormt op je af met zijn mes! Pareer met [Q] en sla hem eervol bewusteloos met je vuist!',
        at('rail_camp', -8, -8),
        'Winnetou',
        'winnetou',
        { equipWeapon: 'fists' }
      ),
      holdAct(
        'Overmeesterd & ontwapend',
        'Houd [F] in terwijl Intschu-tschuna\'s krijgers je wapens en jas met de haarlok in beslag nemen.',
        at('rail_camp', -6, -8),
        {
          verb: 'Wapens afgeven',
          durationSec: 1.8,
          steps: ['Berendoder afleggen...', 'Colt, mes en lasso overhandigen...', 'Jas wordt afgenomen!'],
          resultToast: '⚠️ Je bent volledig ontwapend — je jas met Winnetou\'s haarlok is weg!',
        },
        { lockWeapons: ['baerentoeter', 'colt_revolver', 'bowie_knife', 'lasso'] }
      ),
      ride(
        'De gevangenenmars in koorts',
        'Zwaargewond en gebonden word je naar de rode canyons van de Mescalero-Apachen gevoerd.',
        at('rail_camp', -55, -24),
        {
          narrationId: 'b1_koortsdromen',
          weather: 'dust_storm',
          banter: [
            { speaker: 'Sam Hawkens', text: 'Hou vol, Charley... geef de moed niet op, als ik me niet vergis!' },
          ],
        }
      ),
      say(
        'Aankomst bij het Mescalero-pueblo',
        'Voor de terrassen van het adobe-pueblo stort Old Shatterhand uitgeput neer.',
        at('rail_camp', -64, -30),
        [
          ['Intschu-tschuna', 'Breng de blanke man naar het huis van mijn dochter Nscho-tschi. Hij sterft niet voordat de Grote Raad gesproken heeft!'],
          ['Winnetou', 'Verzorg zijn wonden goed, zuster — hij sloeg mij zonder mij te doden.'],
        ]
      ),
    ]
  ),
];

import type { MissionDef } from '../../types';
import {
  at,
  choiceLine,
  cut,
  duel,
  eavesdropStage,
  holdAct,
  lines,
  look,
  mission,
  ride,
  say,
  sayChoice,
} from './dsl';

/**
 * ACTE 3 — Klekih-petra & De Bloedwraak (3 missies · 18 minimissies)
 * Verrijkt met de Drie Ruiters fysiek te paard, Klekih-petra's Duitse keuzedialoog,
 * zichtbare sluipende Rattler, Tangua & Pida bij het raadsvuur en echte afluistermeter.
 */
export const ACT_03_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m09_drie_ruiters',
      title: 'De Drie Ruiters',
      subtitle: 'Intschu-tschuna, Winnetou & Klekih-petra',
      summary:
        'Drie indrukwekkende ruiters naderen het spoorwegkamp zonder getrokken wapens: het opperhoofd Intschu-tschuna, zijn jonge zoon Winnetou en hun blanke Duitse leermeester Klekih-petra.',
      region: 'prairie',
      start: { x: 118, z: 62 },
      time: 16.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 50,
      honor: 12,
      codex: ['codex_winnetou'],
      challenges: [
        { id: 'm09_peace', label: 'Bewaar de vrede tijdens de gehele ontmoeting', kind: 'no_alarm' },
        { id: 'm09_time', label: 'Ontmoet de drie ruiters & spreek Klekih-petra binnen 3,5 min', kind: 'time_under', threshold: 210 },
      ],
    },
    [
      holdAct(
        'Alarm in het spoorwegkamp',
        'Houd [F] ingedrukt bij de wagens om met je verrekijker de drie naderende ruiters te bestuderen.',
        at('rail_camp', -12, 8),
        {
          verb: 'Ruiters verkennen',
          durationSec: 1.5,
          steps: ['Verrekijker richten...', 'Geen oorlogsverf of getrokken geweren!'],
          resultToast: '✓ Drie waardige ruiters — Intschu-tschuna, Winnetou en een blanke grijsaard!',
        },
        {
          sceneActors: [
            { id: 'm09_chief', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('rail_camp', -8, -4).x, z: at('rail_camp', -8, -4).z, pose: 'mounted', yaw: 0.4, horseColor: '#5e3c22' },
            { id: 'm09_winn', characterId: 'winnetou', name: 'Winnetou', x: at('rail_camp', -12, -6).x, z: at('rail_camp', -12, -6).z, pose: 'mounted', yaw: 0.3, horseColor: '#1b1716', horseBlaze: false },
            { id: 'm09_klek', characterId: 'klekih_petra', name: 'Klekih-petra', x: at('rail_camp', -15, -8).x, z: at('rail_camp', -15, -8).z, pose: 'mounted', yaw: 0.2, horseColor: '#8d8072' },
          ],
        }
      ),
      say(
        'Eerste aanblik van Winnetou',
        'Intschu-tschuna, de jonge Winnetou (zonder verentooi, met zijn Zilverbuks) en Klekih-petra houden stil.',
        at('rail_camp', -8, -4),
        [
          ['Intschu-tschuna', 'Mijn broederen, wij komen in vrede maar met ernstig woord.'],
          ['Winnetou', 'Mijn oog ziet een jonge blanke man wiens gezicht eerlijk is.'],
          ['Sam Hawkens', 'Stil nou, Rattler! Die man op het zwarte paard is Winnetou — zoon van het grote Apache-opperhoofd!'],
        ],
        {
          narrationId: 'b1_portret_winnetou',
          sceneActors: [
            { id: 'm09_chief2', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('rail_camp', -8, -4).x, z: at('rail_camp', -8, -4).z, pose: 'mounted', yaw: 0.4, horseColor: '#5e3c22' },
            { id: 'm09_winn2', characterId: 'winnetou', name: 'Winnetou', x: at('rail_camp', -12, -6).x, z: at('rail_camp', -12, -6).z, pose: 'mounted', yaw: 0.3, horseColor: '#1b1716' },
            { id: 'm09_klek2', characterId: 'klekih_petra', name: 'Klekih-petra', x: at('rail_camp', -15, -8).x, z: at('rail_camp', -15, -8).z, pose: 'mounted', yaw: 0.2, horseColor: '#8d8072' },
          ],
        }
      ),
      say(
        'De eis der Apachen',
        'Intschu-tschuna eist dat het landmeten op de grond van zijn vaderen direct stopt.',
        at('rail_camp', -8, -6),
        [
          ['Intschu-tschuna', 'De ijzeren weg snijdt dwars door het land van de Mescalero-Apachen. Keer terug voordat er bloed vloeit!'],
          ['Bancroft', 'Wij hebben vergunning uit het oosten en stoppen voor niemand.'],
          ['Old Shatterhand', 'Meneer Bancroft, luister alstublieft naar hen — dit zijn geen rovers maar trotse mensen.'],
        ]
      ),
      sayChoice(
        'Heimelijk Duits met Klekih-petra',
        'De grijsaard met de lange zilverwitte baard spreekt zachtjes Duits met Old Shatterhand.',
        at('rail_camp', -14, -8),
        [
          ...lines([
            ['Klekih-petra', 'U komt uit het oude vaderland, jongeman? Ik vluchtte in 1848 en wijd mijn laatste dagen aan deze edele jongeling Winnetou.'],
          ]),
          choiceLine('Klekih-petra', 'Zijn vermoeide ogen glanzen plotseling warm:', [
            {
              label: '“Uw ziel straalt vrede uit, vader. Ik zweer alles te doen tegen bloedvergieten.”',
              honorDelta: 10,
              repDelta: { mescalero_apaches: 10 },
              response: 'God zegene u! Die belofte geeft mijn hart rust na zoveel jaren in de wildernis.',
            },
            {
              label: '“Vertel mij wat u in het oude vaderland hebt moeten achterlaten.”',
              honorDelta: 6,
              response: 'Te veel trots en te weinig liefde, mijn zoon — daarom geef ik nu alles aan Winnetou.',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm09_klek3', characterId: 'klekih_petra', name: 'Klekih-petra', x: at('rail_camp', -14, -8).x, z: at('rail_camp', -14, -8).z, pose: 'stand', yaw: 0.6 },
            { id: 'm09_r_sneak', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', 14, -10).x, z: at('rail_camp', 14, -10).z, pose: 'aim', yaw: -1.8 },
          ],
        }
      ),
      look(
        'Rattler sluipt naar de whisky',
        'Inspecteer [F] achter de wagens — Rattler grijpt naar een fles en zijn geweer!',
        at('rail_camp', 14, -10),
        'De dronken Rattler laadt zijn geweer terwijl hij zijn blik strak op Winnetou richt!',
        {
          sceneActors: [
            { id: 'm09_r_sneak2', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', 14, -10).x, z: at('rail_camp', 14, -10).z, pose: 'aim', yaw: -1.8 },
          ],
          sceneProps: [{ id: 'm09_wb', kind: 'whiskey_bottle', x: at('rail_camp', 14.8, -9.2).x, z: at('rail_camp', 14.8, -9.2).z }],
        }
      ),
      say(
        'Klekih-petra\'s laatste bede',
        'De witte vader smeekt Old Shatterhand om Winnetou\'s vriend te blijven.',
        at('rail_camp', -12, -8),
        [
          ['Klekih-petra', 'Beloof mij één ding: maak mijn werk af en sta naast Winnetou als de duisternis valt.'],
          ['Old Shatterhand', 'Ik geef u mijn hand — voor zolang ik leef!'],
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m10_moord_klekih',
      title: 'De Moord op Klekih-petra',
      subtitle: 'Rattlers laffe kogel & de bloedwraak der Apachen',
      summary:
        'De dronken Rattler stormt tevoorschijn en schiet op Winnetou. Klekih-petra springt ertussen en sterft in Old Shatterhands armen — waarna Intschu-tschuna en Winnetou bloedwraak zweren.',
      region: 'prairie',
      start: { x: 102, z: 38 },
      time: 17.8,
      weather: 'dust_storm',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 60,
      honor: 16,
      challenges: [
        { id: 'm10_parry', label: 'Sla Rattler neer met een Shatterhand-counter [Q]', kind: 'counter_parry', threshold: 1 },
        { id: 'm10_nonlethal', label: 'Houd Rattler in leven voor het Apache-vonnis', kind: 'non_lethal_all' },
      ],
    },
    [
      holdAct(
        'Rattler richt op Winnetou!',
        'Houd [F] in bij de wagens om over de kisten te springen — Rattler heft zijn geweer op!',
        at('rail_camp', -4, -6),
        {
          verb: 'Rattler stoppen',
          durationSec: 1.0,
          steps: ['Waarschuwing schreeuwen!', 'Naar voren stormen!'],
          resultToast: '⚠️ Te laat — een felle knal klinkt door het stof!',
        },
        {
          sceneActors: [
            { id: 'm10_r1', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', 2, -8).x, z: at('rail_camp', 2, -8).z, pose: 'aim', yaw: -1.8 },
            { id: 'm10_w1', characterId: 'winnetou', name: 'Winnetou', x: at('rail_camp', -10, -8).x, z: at('rail_camp', -10, -8).z, pose: 'stand', yaw: 1.3 },
          ],
        }
      ),
      duel(
        'Te late sprint op Rattler',
        'Storm vooruit om Rattler neer te slaan voordat het tweede schot valt!',
        at('rail_camp', 2, -8),
        'Rattler',
        'rattler',
        { equipWeapon: 'fists' }
      ),
      holdAct(
        'Klekih-petra vangt de kogel op',
        'Houd [F] ingedrukt om bij de neergeschoten Klekih-petra en Winnetou neer te knielen.',
        at('rail_camp', -10, -8),
        {
          verb: 'Wond stelpen',
          durationSec: 1.8,
          steps: ['Knielen in het stof...', 'Klekih-petra\'s hand vasthouden...'],
          resultToast: 'De oude leermeester opent een laatste keer zijn ogen...',
        },
        {
          sceneActors: [
            { id: 'm10_k_fall', characterId: 'klekih_petra', name: 'Klekih-petra', x: at('rail_camp', -10, -8).x, z: at('rail_camp', -10, -8).z, pose: 'fallen', yaw: 0.4 },
            { id: 'm10_w_kneel', characterId: 'winnetou', name: 'Winnetou', x: at('rail_camp', -11.4, -7.2).x, z: at('rail_camp', -11.4, -7.2).z, pose: 'kneel', yaw: 1.0 },
          ],
        }
      ),
      cut(
        'Sterfscène van Klekih-petra',
        'De laatste woorden van de witte vader klinken zacht in het Duits.',
        at('rail_camp', -10, -8),
        [
          ['Klekih-petra', 'Winnetou... mijn kind... volg deze man. Old Shatterhand... maak mijn werk af...'],
          ['Winnetou', 'Vader! Witte vader! Dit bloed zal gewroken worden!'],
          ['Old Shatterhand', 'Rust in vrede, moedige grijsaard. Ik vergeet uw woorden nooit.'],
        ],
        { narrationId: 'b1_klekih_verleden' }
      ),
      say(
        'Eed van bloedwraak',
        'Intschu-tschuna en Winnetou nemen het lichaam mee en rijden waardig weg.',
        at('rail_camp', -14, -12),
        [
          ['Intschu-tschuna', 'Tussen de blanken en de Apachen ligt nu het bloed van onze vader. Wij keren terug met het oorlogslied!'],
          ['Winnetou', 'Gij hebt mij willen redden — maar tussen onze volkeren staat nu een muur van bloed.'],
        ]
      ),
      holdAct(
        'Rattler binden & Bancrofts weigering',
        'Houd [F] ingedrukt om Rattler vast te binden voordat je Bancroft confronteert.',
        at('rail_camp', 4, 2),
        {
          verb: 'Rattler knevelen',
          durationSec: 2.0,
          steps: ['Touw om polsen slaan...', 'Stevige knoop aantrekken...', 'Bancroft ter verantwoording roepen!'],
          resultToast: '✓ Rattler ligt vast — Bancroft vlucht angstig richting Kiowa-gebied!',
        },
        {
          sceneActors: [
            { id: 'm10_r_tie', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', 4, 2).x, z: at('rail_camp', 4, 2).z, pose: 'sit', yaw: 0 },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m11_verbond_kiowas',
      title: 'Verbond met de Kiowa\'s',
      subtitle: 'Tangua, Pida & het dubbele verraad',
      summary:
        'Bancroft vlucht in paniek naar het gebied van de Kiowa\'s en sluit tegen Old Shatterhands advies een verbond met het trotse opperhoofd Tangua.',
      region: 'prairie',
      start: { x: -120, z: 140 },
      time: 18.8,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 60,
      honor: 12,
      challenges: [
        { id: 'm11_no_alarm', label: 'Luister Tangua & Pida af zonder betrapt te worden', kind: 'no_alarm' },
        { id: 'm11_time', label: 'Voltooi de verkenning binnen 4 minuten', kind: 'time_under', threshold: 240 },
      ],
    },
    [
      ride(
        'Geforceerde mars naar Kiowa-gebied',
        'Rijd westwaarts door de hoge prairie terwijl Apache-verkenners op afstand volgen.',
        at('kiowa_camp', 78, 22),
        {
          narrationId: 'b1_kiowa_rivaliteit',
          banter: [
            { speaker: 'Sam Hawkens', text: 'De Kiowa\'s zijn erfvijanden van de Apachen — en ze vertrouwen geen enkel bleekgezicht, als ik me niet vergis!' },
          ],
        }
      ),
      look(
        'Oorlogssporen in de droge rivierbedding',
        'Inspecteer de talloze hoefafdrukken rond het Kiowa-kamp met [F].',
        at('kiowa_camp', 46, 18),
        'De Kiowa\'s staan op het oorlogspad — en ze vertrouwen geen enkele blanke!',
        {
          cluePos: { x: at('kiowa_camp', 46, 18).x, z: at('kiowa_camp', 46, 18).z, propKind: 'horseshoe_clue' },
        }
      ),
      sayChoice(
        'Bancrofts onwijze verbond',
        'Opperhoofd Tangua (met krijgskleuren en hanenkam) ontvangt de bange ingenieur.',
        at('kiowa_camp', 22, 12),
        [
          ...lines([
            ['Tangua', 'Uff! De Kiowa\'s drinken het bloed der Apachen graag. Geef ons geweren en kruit!'],
          ]),
          choiceLine('Old Shatterhand', 'Bancroft reikt al naar de gewerenkist — wat doet u?', [
            {
              label: 'Openlijk waarschuwen: “Pas op, Bancroft — Tangua verraadt ons zodra hij kruit heeft!”',
              honorDelta: 6,
              response: 'De bleekgezicht-landmeter praat te veel — zwijg, of verlaat mijn vuur!',
              responseSpeaker: 'Tangua',
            },
            {
              label: 'Zwijgend glimlachen en Tangua\'s blikken scherp bestuderen.',
              honorDelta: 8,
              response: 'Goed, houd je ogen open vannacht — dit zaakje stinkt!',
              responseSpeaker: 'Sam Hawkens',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm11_tangua', characterId: 'tangua', name: 'Tangua', x: at('kiowa_camp', 20, 10).x, z: at('kiowa_camp', 20, 10).z, pose: 'stand', yaw: 0.7 },
            { id: 'm11_b', characterId: 'bancroft', name: 'Mr. Bancroft', x: at('kiowa_camp', 24, 14).x, z: at('kiowa_camp', 24, 14).z, yaw: -2.2 },
          ],
          sceneProps: [{ id: 'm11_fire', kind: 'campfire_pit', x: at('kiowa_camp', 22, 12).x, z: at('kiowa_camp', 22, 12).z, state: 'done' }],
        }
      ),
      eavesdropStage(
        'Tangua en Pida afluisteren',
        'Hurk [C] achter de buitenste tipi en luister het geheime Kiowa-plan af tot 100%!',
        at('kiowa_camp', 8, 16),
        {
          durationSec: 4.5,
          requireCrouch: true,
          overheardLines: [
            { speaker: 'Tangua', text: '“Eerst lokken wij de Apachen in de val bij de rivierbocht...”' },
            { speaker: 'Pida', text: '“En wat doen wij met de blanke honden daarna, vader?”' },
            { speaker: 'Tangua', text: '“Zodra hun geweren in onze tenten liggen, nemen wij ook hun paarden en hoofden!”' },
          ],
        },
        {
          timeOfDay: 22.0,
          stealthPatrols: [
            {
              id: 'm11_guard1',
              label: 'Kiowa-wachter',
              archetype: 'kiowa',
              visionRange: 18,
              waypoints: [
                at('kiowa_camp', 14, 10),
                at('kiowa_camp', 2, 14),
              ],
            },
          ],
          spectacles: ['war_dance'],
        }
      ),
      say(
        'Het klaverblad inlichten',
        'Vertel Sam, Will en Dick wat Tangua van plan is.',
        at('kiowa_camp', 34, 24),
        [
          ['Sam Hawkens', 'Die sluwe vos wil eerst de Apachen pakken en daarna óns beroven! Wij houden de paarden gezadeld, als ik me niet vergis!'],
          ['Will Parker', 'Als ze Intschu-tschuna en Winnetou pakken, zal dat ons zuur opbreken.'],
        ]
      ),
      holdAct(
        'Extra munitie & mes klaarleggen',
        'Houd [F] ingedrukt om mes, touw en reservekruit bij de paarden te verstoppen.',
        at('kiowa_camp', 42, 28),
        {
          verb: 'Noodvoorraad verstoppen',
          durationSec: 1.8,
          steps: ['Munitie in zadeltas verbergen...', 'Lasso losjes aan de zadelknop...'],
          resultToast: '✓ Alles ligt klaar voor een snelle nachtelijke actie!',
        }
      ),
    ]
  ),
];

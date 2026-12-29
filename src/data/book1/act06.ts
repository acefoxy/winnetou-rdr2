import type { MissionDef } from '../../types';
import {
  at,
  choiceLine,
  cut,
  eavesdropStage,
  fight,
  go,
  holdAct,
  lines,
  look,
  mission,
  ride,
  say,
  sayChoice,
  shoot,
  stealthInfiltrate,
} from './dsl';

/**
 * ACTE 6 — Nugget-tsil, Santers Verraad & De Wraakjacht (5 missies · 30 minimissies)
 * Verrijkt met patrouillerende Santer-bandieten, echte 3D grafheuvel, gebroken hoefijzer,
 * ondervraging met keuzes, oorlogstrommel-sabotage, zittende verlamde Tangua & 5-doelen finale!
 */
export const ACT_06_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m20_tocht_nugget',
      title: 'De Tocht naar Nugget-tsil',
      subtitle: 'De geheime goudberg der Apachen',
      summary:
        'Na het afscheid van het pueblo rijden Intschu-tschuna, Winnetou, Nscho-tschi en Old Shatterhand naar het geheimzinnige rotsmassief Nugget-tsil — maar verse beslagen hoefsporen verraden Santer.',
      region: 'canyons',
      start: { x: -160, z: 32 },
      time: 16.5,
      companions: ['winnetou', 'intschu_tschuna', 'nscho_tschi'],
      money: 65,
      honor: 14,
      codex: ['codex_nugget_tsil'],
      challenges: [
        { id: 'm20_no_alarm', label: 'Besluip Santers bergkamp zonder ontdekt te worden', kind: 'no_alarm' },
        { id: 'm20_time', label: 'Bereik de voet van Nugget-tsil binnen 4,5 min', kind: 'time_under', threshold: 270 },
      ],
    },
    [
      say(
        'Afscheid in de canyon',
        'Sam, Will en Dick rijden vooruit naar een afgesproken ontmoetingsplaats.',
        { x: -160, z: 26 },
        [
          ['Sam Hawkens', 'Blijf op je hoede daar op die goudberg, jongen — waar goud blinkt zijn aasgieren nooit ver weg, als ik me niet vergis!'],
          ['Will Parker', 'We wachten bij Fort Niobrara op jullie teken!'],
        ],
        { narrationId: 'b1_goud_vloek' }
      ),
      ride(
        'Op weg naar Nugget-tsil',
        'Galoppeer op Hatatitla naast Winnetou (Iltschi), Intschu-tschuna en Nscho-tschi.',
        { x: -205, z: -28 },
        {
          banter: [
            { speaker: 'Nscho-tschi', text: 'Zal St. Louis echt zo groot zijn als honderd pueblos naast elkaar, Schar-lih?' },
            { speaker: 'Winnetou', text: 'Stil... daar voor ons ruikt de canyon naar vers houtvuur.' },
          ],
        }
      ),
      look(
        'Beslagen blanke hoefsporen',
        'Inspecteer [F] de verse beslagen hoefafdrukken bij de kloof.',
        { x: -222, z: -52 },
        'Verse afdrukken van beslagen paardenhoeven — de schurk Santer is hier vlakbij!',
        {
          cluePos: { x: -222, z: -52, propKind: 'horseshoe_clue' },
          sceneProps: [{ id: 'm20_shoe', kind: 'horseshoe_clue', x: -222, z: -52 }],
        }
      ),
      eavesdropStage(
        'Santers verborgen kampvuur spotten',
        'Hurk [C] op de richel en luister Santers bende af tot 100% zonder opgemerkt te worden!',
        { x: -242, z: -78 },
        {
          durationSec: 4.5,
          requireCrouch: true,
          overheardLines: [
            { speaker: 'Santer', text: '“Houd de ogen open! Die oude Apache leidt ons vanzelf recht naar het goud!”' },
            { speaker: 'Handlanger', text: '“En als ze ons opmerken bij de kloof?”' },
            { speaker: 'Santer', text: '“Dan laten we geen enkele getuige levend naar het pueblo terugkeren!”' },
          ],
        },
        {
          timeOfDay: 22.0,
          sceneProps: [{ id: 'm20_fire', kind: 'campfire_pit', x: -244, z: -84, state: 'done' }],
          stealthPatrols: [
            {
              id: 'm20_patrol1',
              label: 'Santers uitkijk',
              archetype: 'bandit',
              visionRange: 17,
              waypoints: [
                { x: -236, z: -82 },
                { x: -248, z: -88 },
              ],
            },
          ],
        }
      ),
      sayChoice(
        'Intschu-tschuna waarschuwen',
        'Meld het dreigende gevaar aan het opperhoofd.',
        { x: -230, z: -64 },
        [
          ...lines([
            ['Intschu-tschuna', 'Mijn zoon en Schar-lih bewaken de pas. Ik en Nscho-tschi halen slechts wat nodig is en keren direct terug.'],
          ]),
          choiceLine('Old Shatterhand', 'Santers mannen zijn maar op een paar honderd pas afstand:', [
            {
              label: '“Neem alstublieft het teken voor direct gevaar — dan stormen wij meteen binnen!”',
              honorDelta: 8,
              response: 'Goed, mijn zoon. Houd Hatatitla en Iltschi gezadeld op de pas.',
            },
            {
              label: '“Laat Winnetou en mij u direct tot aan de ingang vergezellen.”',
              honorDelta: 10,
              response: 'Nee, vreemden mogen de geheime ingang niet zien — bewaak de pas met je leven.',
            },
          ]),
        ]
      ),
      ride(
        'Steile pas bij zonsopgang',
        'Rijd in de vroege ochtend de laatste pas op naar de voet van Nugget-tsil.',
        at('nugget_tsil', 42, 42),
        { timeOfDay: 7.2, spectacles: ['nugget_tsil_fx'] }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m21_hinderlaag_nugget',
      title: 'De Hinderlaag op Nugget-tsil',
      subtitle: 'Santers dodelijk verraad & de dood van Intschu-tschuna en Nscho-tschi',
      summary:
        'Plotselinge schoten echoën uit de goudkloof. Ondanks een razendsnelle stormloop komen Old Shatterhand en Winnetou een hartslag te laat om hun geliefden te redden.',
      region: 'canyons',
      start: { x: -252, z: -98 },
      time: 18.0,
      weather: 'dust_storm',
      companions: ['winnetou'],
      money: 95,
      honor: 20,
      challenges: [
        { id: 'm21_nonlethal', label: 'Spaar waar mogelijk vijanden zodat ze berecht worden', kind: 'non_lethal_all' },
        { id: 'm21_time', label: 'Doorbreek de hinderlaag binnen 4 minuten', kind: 'time_under', threshold: 240 },
      ],
    },
    [
      holdAct(
        'Wacht houden bij de pas',
        'Houd [F] in met de verrekijker gericht op de nauwe ingang van de goudkloof.',
        at('nugget_tsil', 32, 28),
        {
          verb: 'Goudkloof bewaken',
          durationSec: 1.6,
          steps: ['Rotswanden afspeuren...', 'Opeens flitst er staal in de schaduw!'],
          resultToast: '⚠️ Beweging tussen de rotsen!',
        }
      ),
      holdAct(
        'Geweerschoten echoën!',
        'Houd [F] in om direct het zadel in te springen — scherpe knallen breken de stilte!',
        at('nugget_tsil', 28, 22),
        {
          verb: 'Alarm slaan',
          durationSec: 1.0,
          steps: ['Schoten uit de kloof!', 'Op Hatatitla springen!'],
          resultToast: '⚠️ Het is Santer! Storm de kloof in!',
        }
      ),
      ride(
        'Stormloop de kloof in',
        'Spoor Hatatitla aan en scheur naast Winnetou de rotskloof binnen!',
        at('nugget_tsil', 10, 12),
        {
          banter: [
            { speaker: 'Winnetou', text: 'Vader! Nscho-tschi! Vlieg, Iltschi — vlieg!' },
          ],
        }
      ),
      fight(
        'Gevecht tegen Santers bende',
        'Verdrijf de goudzoekers en verraders vanaf de rotsranden!',
        at('nugget_tsil', 0, 0),
        'bandit',
        6,
        'Santers Bende',
        { bossName: 'Santer', bossCharacterId: 'santer' },
        { spectacles: ['nugget_tsil_fx'] }
      ),
      holdAct(
        'Naar de neergeschoten geliefden',
        'Houd [F] ingedrukt om door de kruitdamp naar Intschu-tschuna en Nscho-tschi te rennen.',
        at('nugget_tsil', -6, -6),
        {
          verb: 'Geliefden ondersteunen',
          durationSec: 1.6,
          steps: ['Knielen naast Nscho-tschi...', 'Haar koude hand vasthouden...'],
          resultToast: 'Een diepe stilte zakt neer over Nugget-tsil...',
        },
        {
          sceneActors: [
            { id: 'm21_ic', characterId: 'intschu_tschuna', name: 'Intschu-tschuna', x: at('nugget_tsil', -7.2, -5.5).x, z: at('nugget_tsil', -7.2, -5.5).z, pose: 'fallen' },
            { id: 'm21_ns', characterId: 'nscho_tschi', name: 'Nscho-tschi', x: at('nugget_tsil', -5.2, -6.2).x, z: at('nugget_tsil', -5.2, -6.2).z, pose: 'fallen' },
          ],
        }
      ),
      cut(
        'De dood van Intschu-tschuna & Nscho-tschi',
        'Nscho-tschi sterft zachtjes in de armen van Old Shatterhand en Winnetou.',
        at('nugget_tsil', -6, -6),
        [
          ['Nscho-tschi', 'Schar-lih... blijf altijd de broeder van mijn Winnetou... groet de grote stad voor mij...'],
          ['Winnetou', 'Mijn vader en mijn zuster zijn gegaan naar de eeuwige jachtvelden! Wee de schurk Santer!'],
          ['Old Shatterhand', 'Rust zacht, edele vrienden. Santer ontloopt het gerecht niet!'],
        ],
        { narrationId: 'b1_rouw_nugget_tsil' }
      ),
      holdAct(
        'Grafheuvel bouwen & eed van wraak',
        'Houd [F] ingedrukt om steen voor steen de grafheuvel aan de voet van Nugget-tsil op te bouwen.',
        at('nugget_tsil', -10, -8),
        {
          verb: 'Grafheuvel stapelen',
          durationSec: 2.5,
          steps: ['Eerste rotsblokken leggen...', 'Zware stenen hoog stapelen...', 'Houten kruis oprichten...'],
          propSwapId: 'm21_cairn',
          resultToast: '✓ Winnetou is nu het grote Opperhoofd van alle Apachen.',
        },
        {
          sceneProps: [{ id: 'm21_cairn', kind: 'cairn_grave', x: at('nugget_tsil', -10, -8).x, z: at('nugget_tsil', -10, -8).z, state: 'initial' }],
          spectacles: ['nugget_tsil_fx'],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m22_spoor_santer',
      title: 'Het Spoor van Santer',
      subtitle: 'Afwijkend hoefijzer & hereniging met het klaverblad',
      summary:
        'Old Shatterhand en Winnetou pikken het unieke spoor van Santer op, ondervragen een achtergebleven handlanger en ontdekken dat de moordenaar bescherming zoekt bij Tangua en de Kiowa\'s.',
      region: 'canyons',
      start: { x: -265, z: -110 },
      time: 9.0,
      companions: ['winnetou', 'sam_hawkens'],
      money: 80,
      honor: 16,
      challenges: [
        { id: 'm22_no_alarm', label: 'Besluip de verkenner zonder het hele kamp te alarmeren', kind: 'no_alarm' },
        { id: 'm22_nonlethal', label: 'Houd de handlanger in leven na ondervraging', kind: 'non_lethal_all' },
      ],
    },
    [
      look(
        'Het gebroken hoefijzer',
        'Inspecteer [F] de afdruk van het gebroken hoefijzer aan de uitgang van de kloof.',
        at('nugget_tsil', 18, -24),
        'Santers linkerachterhoef mist een stuk ijzer — dit spoor herken ik uit duizend!',
        {
          cluePos: { x: at('nugget_tsil', 18, -24).x, z: at('nugget_tsil', 18, -24).z, propKind: 'horseshoe_clue' },
          sceneProps: [{ id: 'm22_shoe', kind: 'horseshoe_clue', x: at('nugget_tsil', 18, -24).x, z: at('nugget_tsil', 18, -24).z }],
        }
      ),
      ride(
        'Achtervolging over de rode vlakte',
        'Galoppeer urenlang op Hatatitla en Iltschi achter het enkele spoor aan.',
        at('rio_pecos_gorge', -22, 16),
        {
          banter: [
            { speaker: 'Winnetou', text: 'De sporen worden verser — een van zijn mannen is achtergebleven bij het water.' },
          ],
        }
      ),
      stealthInfiltrate(
        'Handlanger besluipen & ondervragen',
        'Sluip [C] ongemerkt naar het vuurtje van Santers verkenner en overmeester hem stil.',
        at('rio_pecos_gorge', -12, 4),
        [
          {
            id: 'm22_scout',
            label: 'Santers verkenner',
            archetype: 'bandit',
            visionRange: 16,
            waypoints: [
              at('rio_pecos_gorge', -10, 6),
              at('rio_pecos_gorge', -16, 2),
            ],
          },
        ],
        {
          sceneProps: [{ id: 'm22_fire', kind: 'campfire_pit', x: at('rio_pecos_gorge', -12, 4).x, z: at('rio_pecos_gorge', -12, 4).z, state: 'done' }],
        }
      ),
      ride(
        'Sam, Dick & Will opsporen',
        'Waarschuw je oude vrienden voordat ze in een Kiowa-val lopen.',
        at('fort_niobrara', -24, 34),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'We hoorden het verschrikkelijke nieuws, Charley... ons hart huilt met jullie mee.' },
          ],
        }
      ),
      stealthInfiltrate(
        'Het nieuwe Kiowa-kamp verkennen',
        'Spied samen met Winnetou vanaf de heuvelkam naar Santers tent, de oorlogstrommel en het rooksein.',
        at('ponca_camp', -28, 28),
        [
          {
            id: 'm22_kwatch',
            label: 'Kiowa-randwachter',
            archetype: 'kiowa',
            visionRange: 18,
            waypoints: [
              at('ponca_camp', -20, 22),
              at('ponca_camp', -26, 14),
            ],
          },
        ],
        {
          sceneProps: [
            { id: 'm22_drum', kind: 'war_drum', x: at('ponca_camp', 10, 12).x, z: at('ponca_camp', 10, 12).z },
            { id: 'm22_smoke', kind: 'smoke_signal', x: at('ponca_camp', 12, 10).x, z: at('ponca_camp', 12, 10).z },
          ],
        }
      ),
      sayChoice(
        'Aanvalsplan bij zonsopgang',
        'Bespreek hoe jullie het alarm uitschakelen en Santer levend grijpen.',
        at('ponca_camp', -32, 32),
        [
          ...lines([
            ['Winnetou', 'Eerst verlammen wij hun alarm en maken hun paarden los. Dan roepen wij Santer ter verantwoording!'],
          ]),
          choiceLine('Sam Hawkens', 'Hoe wilt u de nachtelijke overval beginnen?', [
            {
              label: '“Ik sluip eerst alleen naar de oorlogstrommel — geen alarm!”',
              honorDelta: 8,
              response: 'Een echte Old Shatterhand-zet! Wij dekken de paardenkraal.',
            },
            {
              label: '“Winnetou dekt mij met de boog terwijl ik de touwen doorsnijd.”',
              honorDelta: 10,
              response: 'Uff! Mijn broeder spreekt wijs. Onze pijlen zijn geruisloos.',
              responseSpeaker: 'Winnetou',
            },
          ]),
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m23_kiowa_afrekening',
      title: 'Afrekening bij het Kiowa-kamp',
      subtitle: 'Tangua\'s verbitterde weerzien & Santers vlucht',
      summary:
        'Bij een nachtelijke overval bevrijd je de paarden, confronteer je de verlamde Tangua en achtervolg je Santer — die op het nippertje ontsnapt richting Boek 2!',
      region: 'canyons',
      start: { x: 295, z: -12 },
      time: 23.0,
      companions: ['winnetou', 'sam_hawkens', 'will_parker', 'dick_stone'],
      money: 110,
      honor: 18,
      challenges: [
        { id: 'm23_no_alarm', label: 'Saboteer de oorlogstrommel zonder alarm', kind: 'no_alarm' },
        { id: 'm23_acc', label: 'Raak alle schoten op Santers uitrusting in galop', kind: 'accuracy_100' },
      ],
    },
    [
      holdAct(
        'Oorlogstrommel stil uitschakelen',
        'Houd [F] in om de oorlogstrommel om te gooien en het rooksein te doven.',
        at('ponca_camp', 10, 12),
        {
          verb: 'Alarm saboteren',
          durationSec: 2.0,
          steps: ['Trommelvel doorsnijden...', 'Rooksein doven met zand!'],
          propSwapId: 'm23_drum',
          resultToast: '✓ Het Kiowa-alarm zwijgt — geen versterking mogelijk!',
        },
        {
          sceneProps: [
            { id: 'm23_drum', kind: 'war_drum', x: at('ponca_camp', 10, 12).x, z: at('ponca_camp', 10, 12).z, state: 'initial' },
            { id: 'm23_smoke', kind: 'smoke_signal', x: at('ponca_camp', 12, 10).x, z: at('ponca_camp', 12, 10).z, state: 'initial' },
          ],
          stealthPatrols: [
            {
              id: 'm23_g1',
              label: 'Trommelwachter',
              archetype: 'kiowa',
              visionRange: 15,
              waypoints: [
                at('ponca_camp', 12, 14),
                at('ponca_camp', 6, 10),
              ],
            },
          ],
        }
      ),
      holdAct(
        'Kiowa-paarden losmaken',
        'Houd [F] in om de touwen van de kudde door te snijden zodat niemand kan achtervolgen.',
        at('ponca_camp', -16, 14),
        {
          verb: 'Kudde bevrijden',
          durationSec: 1.8,
          steps: ['Kraaltouw doorsnijden...', 'Paarden de vlakte op jagen!'],
          resultToast: '✓ De Kiowa\'s staan te voet!',
        },
        {
          sceneProps: [{ id: 'm23_corral', kind: 'corral_horses', x: at('ponca_camp', -16, 14).x, z: at('ponca_camp', -16, 14).z }],
        }
      ),
      fight(
        'Gevecht in het kamp',
        'Breek door Tangua\'s krijgers en Santers laatste handlangers!',
        at('ponca_camp', 0, 0),
        'kiowa',
        5,
        'Kiowa-krijgers'
      ),
      sayChoice(
        'Weerzien met de verlamde Tangua',
        'Het verbitterde opperhoofd zit in zijn tent en zweert dat jullie Santer nooit zullen vangen.',
        at('ponca_camp', -4, -6),
        [
          ...lines([
            ['Tangua', 'Uff! Door jouw knieschot kan ik nooit meer lopen — maar Santer is allang weg door de kloof!'],
          ]),
          choiceLine('Old Shatterhand', 'Tangua staart vol haat naar boven vanuit zijn zittende houding:', [
            {
              label: '“Wij laten een weerloos man in leven, Tangua — maar wij vergeten niets.”',
              honorDelta: 10,
              response: 'Ook zonder benen zweer ik mijn wraak op jou en Winnetou!',
            },
            {
              label: '“Zeg waar Santer heen reed en uw krijgers worden gespaard.”',
              honorDelta: 6,
              response: 'Noordwaarts naar de bergpas — haal hem maar als jullie durven!',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm23_tangua', characterId: 'tangua', name: 'Tangua (verlamd)', x: at('ponca_camp', -4, -6).x, z: at('ponca_camp', -4, -6).z, pose: 'sit', yaw: 0.4 },
          ],
        }
      ),
      ride(
        'Wilde jacht op Santer',
        'Spring op Hatatitla en jaag Santer na in het eerste ochtendlicht!',
        at('ponca_camp', 55, -35),
        {
          timeOfDay: 6.5,
          banter: [
            { speaker: 'Winnetou', text: 'Daar rijdt de moordenaar! Hatatitla en Iltschi zijn sneller — schiet zijn zadelriem stuk!' },
          ],
        }
      ),
      shoot(
        'Schotenwisseling in galop',
        'Raak Santers uitrusting van afstand — de schurk ontsnapt gewond door de kloof (opmaat naar Winnetou II)!',
        at('ponca_camp', 68, -42),
        2,
        {},
        'bottle'
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m24_epiloog_henrystutzen',
      title: 'Epiloog: Terugkeer naar St. Louis & De Henrystutzen',
      subtitle: 'Afscheid van Winnetou & Mr. Henry\'s voltooide meesterwerk',
      summary:
        'Na een stil afscheid van bloedbroeder Winnetou keert Old Shatterhand met Sam, Will en Dick terug naar St. Louis — waar Mr. Henry hem eindelijk de voltooide 25-schots Henrystutzen overhandigt!',
      region: 'prairie',
      start: { x: -45, z: 360 },
      time: 17.6,
      companions: ['winnetou', 'sam_hawkens', 'will_parker', 'dick_stone'],
      money: 150,
      honor: 30,
      challenges: [
        { id: 'm24_acc', label: 'Raak alle 5 finale-doelen met de Henrystutzen (100%)', kind: 'accuracy_100' },
        { id: 'm24_time', label: 'Voltooi de epiloog binnen 4 minuten', kind: 'time_under', threshold: 240 },
      ],
    },
    [
      cut(
        'Stil afscheid der bloedbroeders',
        'Op de grote prairie drukken Winnetou en Old Shatterhand elkaar zwijgend de hand.',
        { x: -55, z: 355 },
        [
          ['Winnetou', 'Waar het spoor van Santer ook heengaat, mijn broeder Schar-lih: onze zielen blijven altijd verbonden.'],
          ['Old Shatterhand', 'Tot spoedig, Winnetou — moge de Grote Geest met je rijden!'],
          ['Winnetou', 'Uff! Wanneer het westen ons weer nodig heeft, vindt Iltschi het spoor van Hatatitla!'],
        ],
        { narrationId: 'b1_epiloog_henrystutzen' }
      ),
      go(
        'Terugrit naar St. Louis',
        'Rijd op Hatatitla met Sam Hawkens, Will Parker en Dick Stone terug naar Mr. Henry\'s smederij.',
        at('st_louis', -7.5, -6),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'Wie had dat gedacht toen je als greenhorn uit die straat stapte, als ik me niet vergis!' },
            { speaker: 'Dick Stone', text: 'Nu keert Old Shatterhand terug met Hatatitla en het mooiste geweer van heel Amerika.' },
          ],
          sceneActors: [
            { id: 'm24_henry', characterId: 'mr_henry', name: 'Mr. Henry', x: at('st_louis', -7.5, -6).x, z: at('st_louis', -7.5, -6).z, yaw: 1.4 },
          ],
          sceneProps: [
            { id: 'm24_bench', kind: 'workbench_rifles', x: at('st_louis', -6.6, -8.2).x, z: at('st_louis', -6.6, -8.2).z },
          ],
        }
      ),
      say(
        'Verslag in Mr. Henry\'s smederij',
        'De oude geweermaker luistert met glinsterende ogen naar het verhaal van Klekih-petra en Winnetou.',
        at('st_louis', -7.5, -6),
        [
          ['Mr. Henry', 'Ik zag het meteen toen je als groentje binnenstapte! En nu is hij eindelijk helemaal af...'],
          ['Old Shatterhand', 'Mijn oude vriend — uw naam leeft voort in elk schot dat ik ooit met dit wapen los.'],
        ]
      ),
      holdAct(
        'De echte 25-schots Henrystutzen ontvangen',
        'Houd [F] ingedrukt om het voltooide meesterwerk van Mr. Henry in ontvangst te nemen!',
        at('st_louis', -7.5, -6),
        {
          verb: 'Henrystutzen aannemen',
          durationSec: 2.0,
          steps: ['Koperen magazijn bekijken...', '25 kogels in één lading...', 'Meesterwerk ontvangen!'],
          resultToast: '✓ De legendarische 25-schots Henrystutzen is nu van jou!',
        },
        { unlockWeapons: ['henrystutzen'], equipWeapon: 'henrystutzen' }
      ),
      shoot(
        'Afsluitende proefschoten',
        'Vuur razendsnel op alle 5 de finale-doelen achter de smederij — Winnetou I is voltooid!',
        at('st_louis', 34, -22),
        5
      ),
    ]
  ),
];

import type { MissionDef } from '../../types';
import {
  act,
  at,
  choiceLine,
  duel,
  eavesdropStage,
  holdAct,
  hunt,
  lines,
  look,
  mission,
  ride,
  say,
  sayChoice,
} from './dsl';

/**
 * ACTE 2 — Bizonjacht, Grizzly & Landmeten (4 missies · 28 minimissies)
 * Verrijkt met live windkompas bij de 24-bizon kudde, echte 3D-aanwijzingen,
 * landmeethelpers + Apache-silhouetten, kaartentafel met whisky & rookseinen.
 */
export const ACT_02_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m05_bizonjacht',
      title: 'De Grote Bizonjacht',
      subtitle: 'Tegen de wind in, volle galop & uitbenen met de Berendoder',
      summary:
        'De voorraad vers vlees slinkt. Sam daagt de greenhorn uit om zelf een zware bizonstier uit een donderende kudde te vellen en uit te benen.',
      region: 'prairie',
      start: { x: 175, z: 276 },
      time: 13.5,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 55,
      honor: 12,
      challenges: [
        { id: 'm05_wind', label: 'Nader de kudde volledig tegen de wind in', kind: 'wind_clean' },
        { id: 'm05_one_shot', label: 'Vel de eerste stier met hoogstens 2 schoten', kind: 'single_shot_bison', threshold: 2 },
      ],
    },
    [
      ride(
        'Verkenningsrit naar de grasvlakte',
        'Galoppeer met Sam, Will en Dick naar de zuidelijke bizonweide.',
        { x: 155, z: 262 },
        {
          narrationId: 'b1_bizonvlakte',
          banter: [
            { speaker: 'Sam Hawkens', text: 'Ruik je dat stof, Charley? Daar graast een hele zwarte zee aan bizons!' },
            { speaker: 'Will Parker', text: 'Houd altijd de wind in de gaten — zodra een stier je ruikt dondert de hele vlakte.' },
          ],
        }
      ),
      look(
        'Kudde spotten met de verrekijker',
        'Gebruik je verrekijker of loop dichterbij en druk [F] om de bizonkudde en windrichting te verkennen.',
        { x: 185, z: 274 },
        'Een kudde van 24 zware prairiebizons met een reusachtige leidende stier; de wind waait uit het oosten!'
      ),
      sayChoice(
        'Sam daagt de greenhorn uit',
        'Sam grijnst en wijst naar de grootste stier in de kudde.',
        { x: 192, z: 278 },
        [
          ...lines([
            ['Sam Hawkens', 'Een echte westman schiet zijn eigen avondmaal, Charley — als ik me niet vergis! Laat die Berendoder maar eens donderen, hihihi!'],
            ['Will Parker', 'Denk aan het schouderblad! Een kogel op het dikke voorhoofd ketst gewoon af.'],
          ]),
          choiceLine('Sam Hawkens', 'Neemt u Sams weddenschap aan om de stier met één gericht schot te vellen?', [
            {
              label: '“Afgesproken, Sam — één schot achter het schouderblad!”',
              honorDelta: 6,
              moneyDelta: 15,
              response: 'Bravo! Dan houd ik mijn lasso klaar om de kudde bij elkaar te drijven!',
            },
            {
              label: '“Ik schiet vooral veilig en verspil geen kruit aan opschepperij.”',
              honorDelta: 8,
              response: 'Verstandig gesproken, jongen. Zo hoort een echte jager te denken.',
            },
          ]),
        ]
      ),
      {
        type: 'stealth_eavesdrop',
        title: 'Tegen de wind in sluipen',
        objectiveText: 'Hurk [C] en nader de kudde tegen de oostenwind in (let op het windkompas bovenin!).',
        targetLocation: { x: 218, z: 286 },
        radius: 20,
        stealthRequired: true,
        windStalk: {
          windDirX: -1,
          windDirZ: 0,
          windLabel: 'Oostenwind',
          toleranceDeg: 70,
        },
      },
      ride(
        'Galop naast de stampende kudde',
        'Stijg op [E] en houd gelijke tred met de wegstormende bizons!',
        { x: 238, z: 294 },
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'HIHIHI! Ik gooi mijn lasso — kies die grote stier links!' },
          ],
          spectacles: ['bison_stampede'],
        }
      ),
      hunt(
        'De zware stier raken (vitale zone)',
        'Vel 1 bizon met een gericht schot uit de Berendoder achter het schouderblad.',
        { x: 248, z: 298 },
        'bison',
        1,
        { herd: 24 },
        { equipWeapon: 'baerentoeter', spectacles: ['bison_stampede'] }
      ),
      hunt(
        'Tweede bizon & uitbenen',
        'Schakel nog 1 bizon uit de kudde uit en been hem uit met [F].',
        { x: 256, z: 304 },
        'bison',
        1,
        { herd: 16, skin: true }
      ),
      holdAct(
        'Tong & lendestukken uitsnijden',
        'Houd [F] ingedrukt om het beste vlees en de tong voor het landmeterskamp uit te snijden.',
        { x: 258, z: 304 },
        {
          verb: 'Vlees & tong uitsnijden',
          durationSec: 2.0,
          steps: ['Huid opensnijden...', 'Beste lendestukken bergen...', 'Zadeltas dichtbinden!'],
          resultToast: '✓ Vers bizonvlees voor het hele kamp ingepakt!',
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m06_grizzly',
      title: 'De Grizzlybeer',
      subtitle: 'Mary slaat op hol & gevecht met Bowie-mes',
      summary:
        'Op de terugweg langs de beboste kreek stuiten Sam en Charley op een woedende grizzlybeer die hen tot vlak bij de bomen achtervolgt.',
      region: 'prairie',
      start: { x: 235, z: 268 },
      time: 15.5,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 60,
      honor: 14,
      challenges: [
        { id: 'm06_parry', label: 'Voer minstens 1 counter-parry [Q] uit in het gevecht', kind: 'counter_parry', threshold: 1 },
        { id: 'm06_nodmg', label: 'Overleef het Bowie-mesduel zonder geraakt te worden', kind: 'no_damage_duel' },
      ],
    },
    [
      ride(
        'Terugrit langs de rivierkreek',
        'Rijd terug richting de bosrand langs de beek.',
        { x: 248, z: 245 },
        {
          banter: [
            { speaker: 'Dick Stone', text: 'Stil eens... horen jullie dat? Geen enkele vogel zingt meer tussen die bomen.' },
          ],
        }
      ),
      look(
        'Klauwsporen in de modder',
        'Loop naar het vers verscheurde hert bij de modderoever en inspecteer de klauwsporen met [F].',
        { x: 254, z: 236 },
        'Diepe klauwsporen van een volwassen grizzlybeer — hij kan hier elk moment zijn!',
        {
          cluePos: { x: 254, z: 236, propKind: 'claw_clue' },
          sceneProps: [{ id: 'm06_clue', kind: 'claw_clue', x: 254, z: 236 }],
        }
      ),
      holdAct(
        'Mary slaat op hol!',
        'Houd [F] ingedrukt om Sams paniekerige muilezel Mary vast te grijpen en Sam vrij te trekken.',
        { x: 262, z: 228 },
        {
          verb: 'Mary kalmeren',
          durationSec: 1.8,
          steps: ['Teugels vastgrijpen...', 'Sam opzij duwen...', 'Geweer aanleggen!'],
          resultToast: '✓ Sam is vrij — de reusachtige grizzly stormt recht op jullie af!',
        }
      ),
      hunt(
        'Oog in oog met de grizzly',
        'Vuur beide lopen van de Berendoder af op de aanstormende, oprijzende beer!',
        { x: 274, z: 218 },
        'grizzly',
        1,
        {},
        { equipWeapon: 'baerentoeter', spectacles: ['grizzly_rear'] }
      ),
      duel(
        'Genadeslag met het Bowie-mes',
        'Pareer de laatste klauwuithaal met [Q] en voltooi het gevecht dichtbij!',
        { x: 278, z: 214 },
        'Gewonde Grizzlybeer',
        undefined,
        { equipWeapon: 'bowie_knife', spectacles: ['grizzly_rear'] }
      ),
      holdAct(
        'Berenklauwen als trofee',
        'Houd [F] ingedrukt om de grote berenklauwen mee te nemen als herinnering aan je eerste grote gevecht.',
        { x: 278, z: 214 },
        {
          verb: 'Trofee nemen',
          durationSec: 1.5,
          steps: ['Berenklauwen lossnijden...', 'Aan de gordel bevestigen!'],
          resultToast: '✓ Grizzlyklauwen toegevoegd aan je uitrusting!',
        },
        { addItem: 'grizzly_claws' }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m07_landmeten',
      title: 'Landmeten langs de Canadian River',
      subtitle: 'Theodoliet, meetketting, triangulatie & mocassin-sporen',
      summary:
        'Voor het eerst aan het echte werk van een Atlantic & Pacific Railroad-landmeter: stel de theodoliet waterpas, span de meetketting, sla piketpalen en trianguleer de breedte van de rivier — terwijl onbekende sporen langs de oever verschijnen.',
      region: 'prairie',
      start: { x: 112, z: 92 },
      time: 9.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 65,
      honor: 14,
      challenges: [
        { id: 'm07_time', label: 'Rond alle 3 de meetsecties af binnen 5 minuten', kind: 'time_under', threshold: 300 },
        { id: 'm07_clean', label: 'Geen gevechten starten tijdens het meten', kind: 'no_alarm' },
      ],
    },
    [
      say(
        'Bancroft verdeelt de meetsecties',
        'Ingenieur Bancroft geeft Charley zijn opdrachten terwijl Rattler weer smalend lacht.',
        at('rail_camp', -8, 12),
        [
          ['Bancroft', 'Sectie Alpha tot Gamma loopt recht door deze vallei tot aan de Canadian River.'],
          ['Rattler', 'Ach, die Duitse pennelikker verdwaalt nog met een kompas in zijn eigen zak!'],
          ['Sam Hawkens', 'Let niet op hem, Charley — en kijk af en toe naar de heuvelkammen!'],
        ],
        {
          narrationId: 'b1_spoorweg_vs_stammen',
          sceneActors: [
            { id: 'm07_b', characterId: 'bancroft', name: 'Mr. Bancroft', x: at('rail_camp', -9, 10).x, z: at('rail_camp', -9, 10).z, yaw: 0.4 },
            { id: 'm07_r', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', -5, 13).x, z: at('rail_camp', -5, 13).z, yaw: -0.9 },
          ],
          sceneProps: [{ id: 'm07_map', kind: 'map_table', x: at('rail_camp', -8, 12).x, z: at('rail_camp', -8, 12).z }],
        }
      ),
      ride(
        'Naar meetpunt Alpha',
        'Rijd met je koperen theodoliet en piketpalen naar het begin van de sectie.',
        { x: 108, z: 106 },
        {
          sceneProps: [{ id: 'm07_j1', kind: 'jalon_helper', x: 132, z: 126 }],
        }
      ),
      {
        type: 'survey',
        title: 'Sectie 1: Theodoliet waterpas',
        objectiveText: 'Stel de theodoliet op [F] bij de jalonstokken, lijn het kruis uit en sla de palen [Spatie].',
        targetLocation: { x: 108, z: 106 },
        radius: 18,
        surveyPoints: [
          { x: 108, z: 106, label: 'Alpha-1 — Kamppeil' },
          { x: 132, z: 126, label: 'Alpha-2 — Laagvlakte' },
        ],
        sceneProps: [{ id: 'm07_ja', kind: 'jalon_helper', x: 132, z: 126 }],
        sceneActors: [
          { id: 'm07_scout1', characterId: 'winnetou', name: 'Spiedende Apache', x: 145, z: 158, pose: 'mounted', yaw: Math.PI },
        ],
        spectacles: ['rail_dynamite'],
      },
      {
        type: 'survey',
        title: 'Sectie 2: Meetketting & helling',
        objectiveText: 'Meet de hoogteverschillen over het golvende prairiegras.',
        targetLocation: { x: 158, z: 116 },
        radius: 18,
        surveyPoints: [
          { x: 158, z: 116, label: 'Beta-1 — Heuvelvoet' },
          { x: 184, z: 132, label: 'Beta-2 — Ruglijn' },
        ],
        sceneProps: [{ id: 'm07_jb', kind: 'jalon_helper', x: 184, z: 132 }],
      },
      holdAct(
        'Piketpaaltjes slaan langs de bocht',
        'Houd [F] ingedrukt om de rode spoorwegmarkeringen diep in de riviergrond te slaan.',
        { x: 196, z: 140 },
        {
          verb: 'Piketpalen slaan',
          durationSec: 2.0,
          steps: ['Meetketting strak spannen...', 'Rode paal waterpas zetten...', 'Diep in de oever slaan!'],
          resultToast: '✓ Alle spoorwegmarkeringen staan kaarsrecht!',
        },
        { spectacles: ['rail_dynamite'] }
      ),
      {
        type: 'survey',
        title: 'Sectie 3: Triangulatie over de rivier',
        objectiveText: 'Meet exact de oversteekbreedte van de Canadian River met twee eindbakens.',
        targetLocation: { x: 214, z: 156 },
        radius: 18,
        surveyPoints: [
          { x: 214, z: 156, label: 'Gamma-1 — Westoever' },
          { x: 236, z: 142, label: 'Gamma-2 — Grensbaken' },
        ],
        sceneProps: [{ id: 'm07_jc', kind: 'jalon_helper', x: 236, z: 142 }],
      },
      look(
        'Omgetrapt paaltje & mocassin-sporen',
        'Inspecteer het vers vertrapte piketpaaltje en de mocassin-sporen met [F]!',
        { x: 236, z: 142 },
        'Verse mocassin-sporen! Apachen of Kiowa\'s bespieden het hele landmeterswerk!',
        {
          cluePos: { x: 236, z: 142, propKind: 'picket_clue' },
          sceneProps: [{ id: 'm07_pclue', kind: 'picket_clue', x: 236, z: 142 }],
        }
      ),
      ride(
        'Waarschuwing naar het hoofdkamp',
        'Rijd direct terug naar Bancroft om de naderende indianen te melden.',
        at('rail_camp', 0, 8),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'Die mocassin-afdrukken liegen niet — Bancroft moet dit meteen weten!' },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m08_old_shatterhand',
      title: 'Ruzie in het Kamp & De Naam Old Shatterhand',
      subtitle: 'De legendarische vuistslag tegen Rattler',
      summary:
        'Bancroft lacht Charley\'s waarschuwing weg. Wanneer de dronken Rattler whisky over de landmeetkaarten gooit, velt Charley hem met één verpletterende slag — en krijgt zijn onsterfelijke naam.',
      region: 'prairie',
      start: { x: 112, z: 54 },
      time: 18.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 70,
      honor: 16,
      challenges: [
        { id: 'm08_nodmg', label: 'Win het vuistgevecht met Rattler zonder treffer', kind: 'no_damage_duel' },
        { id: 'm08_parry', label: 'Vel Rattler met een Shatterhand-counter [Q]', kind: 'counter_parry', threshold: 1 },
      ],
    },
    [
      sayChoice(
        'Bancroft wuift de waarschuwing weg',
        'De hoofdingenieur weigert de sporen serieus te nemen terwijl Rattler dronken nadert.',
        at('rail_camp', 0, 6),
        [
          ...lines([
            ['Bancroft', 'Onzin, we hebben hier betaalde bescherming. Niemand durft de Pacific Railroad tegen te houden.'],
            ['Rattler', 'Hoor dat groentje eens piepen! Hier heb je een borrel over je mooie kaarten!'],
          ]),
          choiceLine('Charley', 'Rattler zwaait met een open whiskyfles boven het waardevolle meetwerk:', [
            {
              label: 'Bancroft nog één keer waardig waarschuwen voordat u ingrijpt.',
              honorDelta: 6,
              response: 'Genoeg gepraat! Zorg dat die dronkaard van mijn tafel wegblijft!',
              responseSpeaker: 'Bancroft',
            },
            {
              label: 'Zonder een woord direct tussen Rattler en de kaarten stappen.',
              honorDelta: 4,
              response: 'Aha, het groentje wil ruzie! Dat zal hem duur te staan komen!',
              responseSpeaker: 'Rattler',
            },
          ]),
        ],
        {
          sceneProps: [{ id: 'm08_table', kind: 'map_table', x: at('rail_camp', 6, 8).x, z: at('rail_camp', 6, 8).z }],
          sceneActors: [
            { id: 'm08_b', characterId: 'bancroft', name: 'Mr. Bancroft', x: at('rail_camp', 2, 6).x, z: at('rail_camp', 2, 6).z, yaw: 1.0 },
            { id: 'm08_r', characterId: 'rattler', name: 'Rattler', x: at('rail_camp', 7, 10).x, z: at('rail_camp', 7, 10).z, yaw: -2.2 },
          ],
        }
      ),
      holdAct(
        'Whisky over de kaarten',
        'Houd [F] ingedrukt om de natte kaarten onder Rattlers neus weg te trekken.',
        at('rail_camp', 6, 8),
        {
          verb: 'Kaarten redden',
          durationSec: 1.6,
          steps: ['Whiskystroom blokkeren...', 'Vellen veiligstellen!'],
          propSwapId: 'm08_table',
          resultToast: '✓ De kaarten zijn gered — Rattler haalt uit!',
        },
        {
          sceneProps: [{ id: 'm08_table', kind: 'map_table', x: at('rail_camp', 6, 8).x, z: at('rail_camp', 6, 8).z, state: 'initial' }],
        }
      ),
      duel(
        'Vuistgevecht tegen Rattler',
        'Sla Rattler met alléén je blote vuisten [Tab] bewusteloos (gebruik [Q] om zijn zware klap te pareren!).',
        at('rail_camp', 10, 12),
        'Rattler',
        'rattler',
        { equipWeapon: 'fists' }
      ),
      say(
        'De naam Old Shatterhand',
        'De hele ploeg zwijgt in ontzag; Sam Hawkens doopt Charley plechtig.',
        at('rail_camp', 10, 12),
        [
          ['Sam Hawkens', 'Bij mijn ziel, één enkele klap op de slaap en die beer van een kerel ligt voor pampus! Vanaf vandaag noemen we jou Old Shatterhand, als ik me niet vergis!'],
          ['Dick Stone', 'Old Shatterhand — de man met de verpletterende vuist!'],
          ['Will Parker', 'Die naam vliegt nog vóór het einde van de maand over de hele prairie.'],
        ],
        { setAlias: 'Old Shatterhand' }
      ),
      holdAct(
        'Geweer veiligstellen & kaarten drogen',
        'Houd [F] ingedrukt om Rattlers geladen geweer buiten zijn bereik te leggen.',
        at('rail_camp', 4, 4),
        {
          verb: 'Geweer ontladen & bergen',
          durationSec: 1.4,
          steps: ['Slaghoedje verwijderen...', 'Kaarten te drogen leggen...'],
          resultToast: '✓ Rattler kan voorlopig geen onheil stichten.',
        }
      ),
      eavesdropStage(
        'Rookseinen op de heuvelkam',
        'Hurk [C] bij de wachtpost aan de rand van het kamp en ontcijfer de rooksignalen in de verte.',
        at('rail_camp', -24, -18),
        {
          durationSec: 3.5,
          requireCrouch: true,
          overheardLines: [
            { speaker: 'Sam Hawkens', text: 'Zie je die korte witte rookpluim op de heuvel? Dat zijn geen herders...' },
            { speaker: 'Old Shatterhand', text: 'Drie korte stoten en één lange — ze weten exact hoe groot ons kamp is.' },
          ],
        },
        {
          timeOfDay: 22.8,
          sceneProps: [{ id: 'm08_smoke', kind: 'smoke_signal', x: at('rail_camp', -48, -42).x, z: at('rail_camp', -48, -42).z }],
        }
      ),
    ]
  ),
];

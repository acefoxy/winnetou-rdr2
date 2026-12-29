import type { MissionDef } from '../../types';
import { act, at, duel, hunt, look, mission, ride, say, stalk, survey } from './dsl';

/**
 * ACTE 2 — Bizonjacht, Grizzly & Landmeten (4 missies · 28 minimissies)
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
    },
    [
      ride(
        'Verkenningsrit naar de grasvlakte',
        'Galoppeer met Sam, Will en Dick naar de zuidelijke bizonweide.',
        { x: 155, z: 262 },
        { narrationId: 'b1_bizonvlakte' }
      ),
      look(
        'Kudde spotten met de verrekijker',
        'Gebruik je verrekijker en controleer de windrichting vanaf de lage heuvelrug.',
        { x: 185, z: 274 },
        'Een kudde van 9 zware prairiebizons met een reusachtige leidende stier; de wind waait uit het oosten!'
      ),
      say(
        'Sam daagt de greenhorn uit',
        'Sam grijnst en wijst naar de grootste stier in de kudde.',
        { x: 192, z: 278 },
        [
          ['Sam Hawkens', 'Een echte westman schiet zijn eigen avondmaal, Charley — als ik me niet vergis! Laat die Berendoder maar eens donderen, hihihi!'],
          ['Will Parker', 'Denk aan het schouderblad! Een kogel op het dikke voorhoofd ketst gewoon af.'],
        ]
      ),
      stalk(
        'Tegen de wind in sluipen',
        'Hurk [C] en nader de grazende kudde stil achter de heuvelrug.',
        { x: 218, z: 286 }
      ),
      ride(
        'Galop naast de stampende kudde',
        'Stijg op [E] en houd gelijke tred met de wegstormende bizons!',
        { x: 238, z: 294 }
      ),
      hunt(
        'De zware stier raken (vitale zone)',
        'Vel 1 bizon met een gericht schot uit de Berendoder achter het schouderblad.',
        { x: 248, z: 298 },
        'bison',
        1,
        { herd: 9 },
        { equipWeapon: 'baerentoeter' }
      ),
      hunt(
        'Tweede bizon & uitbenen',
        'Schakel nog 1 bizon uit de kudde uit en been hem uit met [F].',
        { x: 256, z: 304 },
        'bison',
        1,
        { herd: 6, skin: true }
      ),
      act(
        'Tong & lendestukken uitsnijden',
        'Snijd het beste vlees en de tong uit voor het landmeterskamp [F].',
        { x: 258, z: 304 }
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
    },
    [
      ride(
        'Terugrit langs de rivierkreek',
        'Rijd terug richting de bosrand langs de beek.',
        { x: 248, z: 245 }
      ),
      look(
        'Klauwsporen in de modder',
        'Onderzoek het vers verscheurde hert en de enorme klauwafdrukken.',
        { x: 254, z: 236 },
        'Diepe klauwsporen van een volwassen grizzlybeer — hij kan hier elk moment zijn!'
      ),
      stalk(
        'Mary slaat op hol!',
        'Nader voorzichtig door het struikgewas terwijl Sams muilezel Mary plotseling in paniek raakt.',
        { x: 262, z: 228 }
      ),
      hunt(
        'Oog in oog met de grizzly',
        'Vuur beide lopen van de Berendoder af op de aanstormende, oprijzende beer!',
        { x: 274, z: 218 },
        'grizzly',
        1,
        {},
        { equipWeapon: 'baerentoeter' }
      ),
      duel(
        'Genadeslag met het Bowie-mes',
        'Ontwijk de laatste klauwuithaal en voltooi het gevecht dichtbij!',
        { x: 278, z: 214 },
        'Gewonde Grizzlybeer',
        undefined,
        { equipWeapon: 'bowie_knife' }
      ),
      act(
        'Berenklauwen als trofee',
        'Neem de grote berenklauwen mee als herinnering aan je eerste grote gevecht [F].',
        { x: 278, z: 214 },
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
    },
    [
      say(
        'Bancroft verdeelt de meetsecties',
        'Ingenieur Bancroft geeft Charley zijn opdrachten terwijl Rattler weer smalend lacht.',
        at('rail_camp', -8, 12),
        [
          ['Bancroft', 'Sectie Alpha tot Gamma loopt recht door deze vallei tot aan de Canadian River.'],
          ['Rattler', 'Ach, die Duitse pennelikker verdwaalt nog met een kompas in zijn eigen zak!'],
        ],
        { narrationId: 'b1_spoorweg_vs_stammen' }
      ),
      ride(
        'Naar meetpunt Alpha',
        'Rijd met je koperen theodoliet en piketpalen naar het begin van de sectie.',
        { x: 108, z: 106 }
      ),
      survey(
        'Sectie 1: Theodoliet waterpas',
        'Stel de theodoliet op [F] bij de jalonstokken, lijn het kruis uit en sla de palen [Spatie].',
        { x: 108, z: 106 },
        [
          { x: 108, z: 106, label: 'Alpha-1 — Kamppeil' },
          { x: 132, z: 126, label: 'Alpha-2 — Laagvlakte' },
        ]
      ),
      survey(
        'Sectie 2: Meetketting & helling',
        'Meet de hoogteverschillen over het golvende prairiegras.',
        { x: 158, z: 116 },
        [
          { x: 158, z: 116, label: 'Beta-1 — Heuvelvoet' },
          { x: 184, z: 132, label: 'Beta-2 — Ruglijn' },
        ]
      ),
      act(
        'Piketpaaltjes slaan langs de bocht',
        'Sla de rode spoorwegmarkeringen diep in de zachte riviergrond [F].',
        { x: 196, z: 140 }
      ),
      survey(
        'Sectie 3: Triangulatie over de rivier',
        'Meet exact de oversteekbreedte van de Canadian River met twee eindbakens.',
        { x: 214, z: 156 },
        [
          { x: 214, z: 156, label: 'Gamma-1 — Westoever' },
          { x: 236, z: 142, label: 'Gamma-2 — Grensbaken' },
        ]
      ),
      look(
        'Omgetrapt paaltje & mocassin-sporen',
        'Onderzoek het vers vertrapte piketpaaltje aan de oever.',
        { x: 236, z: 142 },
        'Verse mocassin-sporen! Apachen of Kiowa\'s bespieden het hele landmeterswerk!'
      ),
      ride(
        'Waarschuwing naar het hoofdkamp',
        'Rijd direct terug naar Bancroft om de naderende indianen te melden.',
        at('rail_camp', 0, 8)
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
    },
    [
      say(
        'Bancroft wuift de waarschuwing weg',
        'De hoofdingenieur weigert de sporen serieus te nemen terwijl Rattler dronken nadert.',
        at('rail_camp', 0, 6),
        [
          ['Bancroft', 'Onzin, we hebben hier betaalde bescherming. Niemand durft de Pacific Railroad tegen te houden.'],
          ['Rattler', 'Hoor dat groentje eens piepen! Hier heb je een borrel over je mooie kaarten!'],
        ]
      ),
      act(
        'Whisky over de kaarten',
        'Stap naar voren tussen de omstanders om de landmeetkaarten te redden [F].',
        at('rail_camp', 6, 8)
      ),
      duel(
        'Vuistgevecht tegen Rattler',
        'Sla Rattler met alléén je blote vuisten [Tab] bewusteloos met één Shatterhand-klap op de slaap!',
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
        ],
        { setAlias: 'Old Shatterhand' }
      ),
      act(
        'Geweer veiligstellen & kaarten drogen',
        'Leg Rattlers geweer buiten zijn bereik en red de natte kaarten [F].',
        at('rail_camp', 4, 4)
      ),
      stalk(
        'Rookseinen op de heuvelkam',
        'Loop de nachtwacht aan de rand van het kamp en let op verre ruiter-silhouetten.',
        at('rail_camp', -24, -18),
        { timeOfDay: 22.8 }
      ),
    ]
  ),
];

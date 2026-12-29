import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_01_WINNETOU_1: BookDef = {
  id: 1,
  number: 1,
  title: 'Winnetou, het grote opperhoofd',
  originalTitle: 'Winnetou I',
  subtitle: 'Van Greenhorn tot bloedbroeder der Apachen',
  summary:
    'Charley arriveert ongewapend en te voet in St. Louis, tekent als landmeter bij Mr. Bancroft, ontvangt bij geweermaker Mr. Henry de Berendoder en Henrystutzen, krijgt van Sam Hawkens zijn Colt, lasso en mustang, voert échte spoorweg-landmetingen uit, beleeft een realistische bizonjacht en een grizzly-gevecht, redt Winnetou van de Kiowa-martelpaal en sluit na de ereproef bloedbroederschap — tot Santers verraad bij Nugget-tsil alles verandert.',
  primaryRegion: 'prairie',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'sam_hawkens',
    'will_parker',
    'dick_stone',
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
    {
      id: 'b01_m01_greenhorn',
      bookId: 1,
      missionNumber: 1,
      bookMissionIndex: 1,
      title: 'Aankomst in St. Louis & Mr. Henry\'s Smederij',
      subtitle: 'Ongewapend groentje, landmeterscontract & de Berendoder',
      summary:
        'Je komt te voet en zonder vuurwapens aan in St. Louis. Na het tekenen van je landmeterscontract bij Mr. Bancroft ontvang je in Mr. Henry\'s geweersmederij de legendarische Berendoder, je Bowie-mes en na de schietproef ook de 25-schots Henrystutzen.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: [],
      timeOfDay: 17.6,
      weather: 'clear',
      startPos: { x: -120, z: 404 },
      rewards: {
        money: 55,
        honor: 12,
        codexIds: ['codex_st_louis', 'codex_henrystutzen', 'codex_baerentoeter'],
        westmanTitle: 'Greenhorn',
      },
      stages: [
        stage(
          'b01_m01_s1',
          'travel',
          'St. Louis te voet binnenlopen',
          'Loop ongewapend door de hoofdstraat van St. Louis naar het landmeterskantoor van Mr. Bancroft.',
          lmPos('st_louis', -6, -8),
          { radius: 16 }
        ),
        stage(
          'b01_m01_s2',
          'dialogue',
          'Contract bij Mr. Bancroft',
          'Spreek met landmeter-chef Mr. Bancroft over je opdracht voor de Atlantic & Pacific Railroad.',
          lmPos('st_louis', -10, -12),
          {
            dialogueLines: [
              line(
                'Mr. Bancroft',
                'Goedendag, Charley. We zoeken een betrouwbare landmeter om het tracé door het Wilde Westen op te meten met theodoliet en jalonstokken.',
                'Hoofdingenieur',
                '#b89c68'
              ),
              line(
                'Old Shatterhand',
                'Ik heb mijn wiskundige instrumenten en mijn vuisten bij me. Een geweer of paard bezit ik nog niet.',
                'Jonge Landmeter',
                '#d4a853'
              ),
              line(
                'Mr. Bancroft',
                'Dan stuur ik je eerst naar geweermaker Mr. Henry verderop in de straat. Zonder goed staal overleef je de prairie niet!',
                'Hoofdingenieur',
                '#b89c68'
              ),
            ],
          }
        ),
        stage(
          'b01_m01_s3',
          'travel',
          'Naar Mr. Henry\'s Geweersmederij',
          'Loop naar de werkplaats van meester-geweermaker Mr. Henry aan de rand van de marktstraat.',
          lmPos('st_louis', 14, -18),
          { radius: 14 }
        ),
        stage(
          'b01_m01_s4',
          'dialogue',
          'Overhandiging van de Berendoder',
          'Mr. Henry toont zijn zware dubbelloops Berendoder en zijn Bowie-mes.',
          lmPos('st_louis', 14, -18),
          {
            unlockWeapons: ['baerentoeter', 'bowie_knife'],
            equipWeapon: 'baerentoeter',
            dialogueLines: [
              line(
                'Mr. Henry',
                'Welkom, jonge Duitser! Een man die het Wilde Westen in trekt heeft staal nodig dat nooit faalt. Neem dit Bowie-mes en mijn zwaarste meesterwerk: de dubbelloops Berendoder!',
                'Geweermaker',
                '#d4a853'
              ),
              line(
                'Old Shatterhand',
                'Een geweldig gewicht en een perfecte balans — dank u, Mr. Henry!',
                'Jonge Landmeter',
                '#d4a853',
                [
                  {
                    label: 'Zweren de wapens alleen ter verdediging te gebruiken (+Eer)',
                    honorDelta: 8,
                    response: 'Dan geef ik ze je met een gerust hart, jongen. Echte mannen sparen levens!',
                    responseSpeaker: 'Mr. Henry',
                  },
                  {
                    label: 'Direct vragen om de schietproef bij de kade',
                    honorDelta: 4,
                    response: 'Haha, gretig om te leren! Bewijs je oog eerst maar bij de rivierkade.',
                    responseSpeaker: 'Mr. Henry',
                  },
                ]
              ),
            ],
          }
        ),
        stage(
          'b01_m01_s5',
          'disarm_deadeye',
          'Schietproef bij de Rivierkade',
          'Drie havenrovers vallen de smederij-lading aan — gebruik je nieuwe Berendoder of vuistslag (ontwapenen = +Eer)!',
          lmPos('st_louis', -55, -20),
          {
            enemyGroup: enemies('St. Louis Rivierdieven', 'bandit', 3, { nonLethalBonus: true }),
          }
        ),
        stage(
          'b01_m01_s6',
          'dialogue',
          'Het Geheim van de Henrystutzen',
          'Onder de indruk van je raakvermogen vertrouwt Mr. Henry je zijn prototype 25-schots Henrystutzen toe.',
          lmPos('st_louis', -18, -14),
          {
            unlockWeapons: ['henrystutzen'],
            equipWeapon: 'henrystutzen',
            dialogueLines: [
              line(
                'Mr. Henry',
                'Bij mijn ziel, Charley — zelden zag ik zo\'n vaste hand! Neem daarom ook mijn geheime repeteerbuks: de Henrystutzen, vijfentwintig schoten zonder herladen!',
                'Geweermaker',
                '#d4a853'
              ),
              line(
                'Old Shatterhand',
                'Ik zal u trots maken, Mr. Henry. Nu op zoek naar de verkenners voor de spoorlijn!',
                'Jonge Landmeter',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m02_uitrusting',
      bookId: 1,
      missionNumber: 2,
      bookMissionIndex: 2,
      title: 'Sam Hawkens\' Westman-les & Je Eerste Mustang',
      subtitle: 'De Colt, de lasso en afscheid van St. Louis',
      summary:
        'Buiten de poorten van St. Louis ontmoet je Sam Hawkens, Will Parker en Dick Stone. Ze lachen eerst om je groentje-pak, maar geven je wel een Colt, een lasso en je eerste Spoorweg-Mustang (nog géén Apache-paard Hatatitla!).',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 10.0,
      weather: 'clear',
      startPos: { x: -95, z: 360 },
      rewards: {
        money: 65,
        honor: 12,
        westmanTitle: 'Leerling-Westman',
      },
      stages: [
        stage(
          'b01_m02_s1',
          'travel',
          'Verzamelpunt bij de Stal',
          'Loop naar de stallen aan de westkant van St. Louis om Sam Hawkens te ontmoeten.',
          lmPos('st_louis', 28, -32),
          { radius: 16 }
        ),
        stage(
          'b01_m02_s2',
          'dialogue',
          'Ontmoeting met Sam, Will & Dick',
          'Sam Hawkens, Will Parker en Dick Stone rusten je uit voor de prairie.',
          lmPos('st_louis', 28, -32),
          {
            unlockWeapons: ['colt_revolver', 'lasso'],
            unlockHorse: 'mustang',
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Hihihi! Wat een échte Greenhorn, als ik me niet vergis! Met een Berendoder en een Henrystutzen, maar nog zónder Colt, lasso of paard!',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Will Parker',
                'Hier, Charley — een eerlijke Colt en een goede vanglasso. En bij de trog staat een stevige Spoorweg-Mustang voor je klaar.',
                'Westman',
                '#859472'
              ),
              line(
                'Dick Stone',
                'Geen volbloed Apache-hengst natuurlijk, maar een taaie mustang die je veilig door de prairie draagt!',
                'Westman',
                '#9c6b4e'
              ),
            ],
          }
        ),
        stage(
          'b01_m02_s3',
          'travel',
          'Eerste Rit op de Spoorweg-Mustang',
          'Fluit [H] of stijg op [E] en rijd met Sam Hawkens het open grasland in.',
          lmPos('st_louis', 95, -55),
          { radius: 22 }
        ),
        stage(
          'b01_m02_s4',
          'track',
          'Eerste Spoorzoekles',
          'Activeer Spoorzoekersblik [G] en volg de sporen van een roversbende langs de prairieheuvel.',
          { x: 45, z: 235 },
          { trackStart: { x: -5, z: 295 }, radius: 22 }
        ),
        stage(
          'b01_m02_s5',
          'combat',
          'Prairie-bandieten bij de Wagens',
          'Verdrijf de vier vee-dieven die de voorraadwagens van het spoorwegkamp willen beroven.',
          { x: 52, z: 215 },
          { enemyGroup: enemies('Prairie-rovers', 'bandit', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b01_m02_s6',
          'dialogue',
          'Goedkeuring van Sam Hawkens',
          'Sam geeft toe dat er toch wat hout zit in de jonge Greenhorn.',
          { x: 58, z: 200 },
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Allemachtig, voor een Greenhorn rijd en schiet je verdraaid zuiver — als ik me niet vergis! Op naar het landmeterskamp!',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m03_landmeten',
      bookId: 1,
      missionNumber: 3,
      bookMissionIndex: 3,
      title: 'Landmeten voor de Pacific Railroad',
      subtitle: 'Theodoliet, piketpaaltjes & Rattlers eerste ruzie',
      summary:
        'Voor het eerst aan het echte werk uit Karl Mays boek: met de koperen theodoliet en rood-witte jalonstokken meet je het toekomstige spoorwegtracé uit, terwijl de dronken voorman Rattler de zaak saboteert en Kiowa-verkenners op de heuvelrug verschijnen.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 9.5,
      weather: 'clear',
      startPos: { x: 112, z: 92 },
      rewards: {
        money: 80,
        honor: 16,
        westmanTitle: 'Spoorweg-Landmeter',
      },
      stages: [
        stage(
          'b01_m03_s1',
          'dialogue',
          'Opdracht bij het Spoorwegkamp',
          'Ingenieur Bancroft geeft je de eerste meetsectie door de vallei.',
          lmPos('rail_camp', -8, 12),
          {
            dialogueLines: [
              line(
                'Mr. Bancroft',
                'Hier begint Sectie A, Charley. Stel je theodoliet op bij elke rode jalonstok, lijn het kruisdraad zuiver uit en sla de piketpalen in de grond!',
                'Hoofdingenieur',
                '#b89c68'
              ),
              line(
                'Rattler',
                'Belachelijk! Een snotneus met een koperen kijkertje gaat ons vertellen waar de rails moeten liggen? Schenk me nog een whisky in!',
                'Brute Voorman',
                '#a8322d'
              ),
            ],
          }
        ),
        stage(
          'b01_m03_s2',
          'survey',
          'Sectie A Uitmeten (3 Piketpalen)',
          'Loop naar elke rood-witte jalonstok, druk [F] om de theodoliet op te stellen, richt het kruis uit en sla de piketpaal [Spatie].',
          lmPos('rail_camp', -22, 26),
          {
            radius: 18,
            surveyPoints: [
              { x: 108, z: 106, label: 'Startpunt A1 — Spoorwegkamp' },
              { x: 132, z: 128, label: 'Hoogtepaal A2 — Valleihelling' },
              { x: 158, z: 116, label: 'Bochtpaal A3 — Rivieroever' },
            ],
          }
        ),
        stage(
          'b01_m03_s3',
          'duel',
          'Rattlers Sabotage',
          'De dronken Rattler en twee trawanten schoppen een piketpaal om — geef ze les met je vuistslag [Tab] (+Eer)!',
          lmPos('rail_camp', 12, 18),
          {
            enemyGroup: enemies('Rattler & Trawanten', 'bandit', 3, {
              bossName: 'Rattler',
              bossCharacterId: 'rattler',
              nonLethalBonus: true,
            }),
          }
        ),
        stage(
          'b01_m03_s4',
          'survey',
          'Sectie B op de Heuvelrug',
          'Meet de drie hoge tracépunten uit terwijl Sam de horizon in de gaten houdt.',
          { x: 185, z: 145 },
          {
            radius: 20,
            surveyPoints: [
              { x: 185, z: 145, label: 'Heuvelpunt B1 — Westrug' },
              { x: 212, z: 162, label: 'Peilpunt B2 — Uitkijkpunt' },
              { x: 236, z: 142, label: 'Grenssteen B3 — Apache-grens' },
            ],
          }
        ),
        stage(
          'b01_m03_s5',
          'investigate',
          'Kiowa-verkenners langs het Tracé',
          'Je ontdekt verse onbeslagen hoefsporen naast grenssteen B3.',
          { x: 236, z: 142 },
          { clueText: 'Verse Kiowa-sporen! De indianen volgen elke stap van de landmeters.' }
        ),
        stage(
          'b01_m03_s6',
          'dialogue',
          'Rapport bij het Kampvuur',
          'Waarschuw Sam en Bancroft dat de stammen onrustig worden.',
          lmPos('rail_camp', 0, 8),
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Hoor je dat, Will en Dick? De Kiowa\'s en Apachen vertrouwen dat ijzeren paard voor geen cent. Morgen gaan we eerst vlees jagen!',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m04_bizonjacht_grizzly',
      bookId: 1,
      missionNumber: 4,
      bookMissionIndex: 4,
      title: 'De Grote Bizonjacht & de Grizzlybeer',
      subtitle: 'Kuddejacht te paard, uitbenen & de geboorte van Old Shatterhand',
      summary:
        'De vleesvoorraad raakt op. Tegen de wind in sluip je naar een hele kudde prairiebizons, ontketent de donderende stampede en jaagt te paard met de Berendoder — gevolgd door Sams doodsangst voor een gigantische grizzlybeer.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 14.0,
      weather: 'clear',
      startPos: { x: 80, z: 240 },
      rewards: {
        money: 90,
        honor: 18,
        westmanTitle: 'Old Shatterhand',
      },
      stages: [
        stage(
          'b01_m04_s1',
          'dialogue',
          'Jachtplan met Sam Hawkens',
          'Sam legt uit hoe je bizons tegen de wind in benadert en altijd het schouderblad raakt.',
          { x: 90, z: 242 },
          {
            equipWeapon: 'baerentoeter',
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Hou altijd rekening met de wind, Charley! Bij het eerste schot stormt de hele kudde weg als donder over de grasvlakte.',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Will Parker',
                'Pak je zware Berendoder en schiet raak op de schoft — daarna de bizons netjes uitbenen met [F]!',
                'Westman',
                '#859472'
              ),
            ],
          }
        ),
        stage(
          'b01_m04_s2',
          'track',
          'Verse Bizonsporen',
          'Activeer Spoorzoekersblik [G] en volg het diepe hoefspoor over de grasvlakte.',
          { x: 195, z: 265 },
          { trackStart: { x: 105, z: 245 }, radius: 22 }
        ),
        stage(
          'b01_m04_s3',
          'investigate',
          'De Kudde Bespieden',
          'Hurk [C] en nader de grazende bizonkudde tegen de wind in zonder ze op te schrikken.',
          { x: 220, z: 282 },
          { clueText: 'Een kudde van 9 prairiebizons met een reusachtige leidende stier!', radius: 28 }
        ),
        stage(
          'b01_m04_s4',
          'hunt',
          'De Bizonjacht (Kudde & Uitbenen)',
          'Vel 2 bizons uit de stampende kudde (9 dieren!) met de Berendoder, loop ernaartoe en been ze uit met [F].',
          { x: 245, z: 298 },
          { wildlifeType: 'bison', herdSize: 9, count: 2, harvestRequired: true, radius: 48 }
        ),
        stage(
          'b01_m04_s5',
          'dialogue',
          'Noodkreet uit de Bosrand',
          'Een hartverscheurende schreeuw klinkt tussen de bomen — een kolossale grizzlybeer!',
          { x: 255, z: 245 },
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Donder en bliksem! Een grizzlybeer, zo groot als een blokhut! Hij komt recht op me af, als ik me niet vergis!',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Dick Stone',
                'Pak je Berendoder, Charley — die beer gaat zo op zijn achterpoten staan!',
                'Westman',
                '#9c6b4e'
              ),
            ],
          }
        ),
        stage(
          'b01_m04_s6',
          'hunt',
          'Het Gevecht met de Grizzlybeer',
          'Schakel de oprijzende grizzlybeer uit om Sam Hawkens te redden.',
          { x: 275, z: 220 },
          { wildlifeType: 'grizzly', count: 1, radius: 40 }
        ),
        stage(
          'b01_m04_s7',
          'dialogue',
          'De Naam Old Shatterhand',
          'Terug bij het kampvuur krijgt de jonge landmeter zijn legendarische westman-naam.',
          lmPos('rail_camp', 18, 22),
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Wat een vuist en wat een schot! Je velt een beer én een kerel met één slag. Vanaf vandaag heet je Old Shatterhand!',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Old Shatterhand',
                'Die naam draag ik met trots, Sam — zolang ik mijn kracht gebruik om onschuldigen te beschermen.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m05_klekih_petra',
      bookId: 1,
      missionNumber: 5,
      bookMissionIndex: 5,
      title: 'Klekih-petra\'s Offer & Rattlers Verraad',
      subtitle: 'De eerste ontmoeting met Winnetou en de Kiowa-hinderlaag',
      summary:
        'Intschu-tschuna, Winnetou en hun blanke leraar Klekih-petra eisen het vertrek van de landmeters. Wanneer de dronken Rattler het dodelijke schot lost, ontbrandt het geweld.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 17.5,
      weather: 'dust_storm',
      startPos: { x: 135, z: 75 },
      rewards: { money: 95, honor: 18 },
      stages: [
        stage(
          'b01_m05_s1',
          'travel',
          'Terug naar de Spoorlijn',
          'Rijd op je mustang naar het Pacific Railroad-kamp waar spanningen hoog oplopen.',
          lmPos('rail_camp', 0, 0),
          { radius: 22 }
        ),
        stage(
          'b01_m05_s2',
          'dialogue',
          'Ontmoeting met Winnetou',
          'Intschu-tschuna, Winnetou en Klekih-petra confronteren de spoorwegmannen.',
          lmPos('rail_camp', -8, -6),
          {
            dialogueLines: [
              line(
                'Intschu-tschuna',
                'De blanken leggen ijzeren banden over de graven van onze vaderen. Keer terug naar het oosten!',
                'Opperhoofd der Apachen',
                '#d4a853'
              ),
              line(
                'Klekih-petra',
                'Vrede, vrienden. Ik bid u: laat geen bloed vloeien tussen rood en blank.',
                'Witte Vader',
                '#cfd4d9'
              ),
              line(
                'Rattler',
                'Hou je mond, ouwe! Ik schiet die hele bende overhoop!',
                'Brute Voorman',
                '#a8322d'
              ),
            ],
          }
        ),
        stage(
          'b01_m05_s3',
          'cutscene',
          'Klekih-petra\'s Offer',
          'Klekih-petra werpt zich voor Winnetou en vangt Rattlers kogel op.',
          lmPos('rail_camp', -12, -8),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Klekih-petra... mijn vader, mijn leraar! Rattler zal voor deze daad boeten.',
                'Mescalero-Apache',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Stop! Hij moet berecht worden — ik sla hem neer met mijn vuist!',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m05_s4',
          'duel',
          'Shatterhand-vuistslag tegen Rattler',
          'Sla Rattler bewusteloos met je vuistslag [Tab] zodat hij rekenschap kan afleggen (+Eer).',
          lmPos('rail_camp', -18, 12),
          {
            enemyGroup: enemies('Rattler & Landmeters', 'bandit', 3, {
              bossName: 'Rattler',
              bossCharacterId: 'rattler',
              nonLethalBonus: true,
            }),
          }
        ),
        stage(
          'b01_m05_s5',
          'combat',
          'Kiowa-hinderlaag van Tangua',
          'De Kiowa\'s van Tangua vallen aan in de chaos — houd stand!',
          lmPos('kiowa_camp', 90, 20),
          {
            enemyGroup: enemies('Kiowa-krijgers', 'kiowa', 5, {
              bossName: 'Tangua',
              bossCharacterId: 'tangua',
            }),
          }
        ),
        stage(
          'b01_m05_s6',
          'dialogue',
          'Noodbericht over de Apachen',
          'Sam brengt verontrustend nieuws: Intschu-tschuna en Winnetou zijn in handen van de Kiowa\'s gevallen.',
          lmPos('kiowa_camp', 82, 16),
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Ze hebben de drie Apachen aan de martelpalen in Tangua\'s kamp gebonden! Vannacht sluipen we eropaf, als ik me niet vergis.',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m06_kiowa_bevrijding',
      bookId: 1,
      missionNumber: 6,
      bookMissionIndex: 6,
      title: 'Nachtelijke Bevrijding bij de Kiowa\'s',
      subtitle: 'Sluipen door Tangua\'s kamp & de redding van Winnetou',
      summary:
        'In het holst van de nacht sluip je het vijandelijke Kiowa-kamp binnen, luistert Tangua\'s krijgsraad af en snijdt de riemen van Intschu-tschuna en Winnetou door voordat de dageraad aanbreekt.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 23.0,
      weather: 'clear',
      startPos: { x: 25, z: -20 },
      rewards: { money: 105, honor: 20 },
      stages: [
        stage(
          'b01_m06_s1',
          'travel',
          'Nachtelijke Rit naar Tangua\'s Kamp',
          'Nader het Kiowa-kamp onder dekking van het donker.',
          lmPos('kiowa_camp', 42, 34),
          { radius: 22 }
        ),
        stage(
          'b01_m06_s2',
          'stealth_eavesdrop',
          'Afluisteren bij de Krijgsraad',
          'Hurk [C] en sluip achter de tenten om Tangua\'s plan te horen.',
          lmPos('kiowa_camp', 18, 16),
          { stealthRequired: true }
        ),
        stage(
          'b01_m06_s3',
          'track',
          'Naar de Martelpalen',
          'Sluip onopgemerkt langs de wachters naar de vastgebonden Apachen.',
          lmPos('kiowa_camp', -4, -6),
          { trackStart: { x: 18, z: 16 }, radius: 14 }
        ),
        stage(
          'b01_m06_s4',
          'dialogue',
          'De Riemen Doorgesneden',
          'Met je Bowie-mes bevrijd je Intschu-tschuna en Winnetou zonder een woord te verliezen.',
          lmPos('kiowa_camp', -4, -6),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De blanke man met de sterke vuist riskeert zijn leven voor vijanden? Winnetou zal dit nooit vergeten.',
                'Mescalero-Apache',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Snel, de wachters hebben onraad geroken! We dekken de aftocht!',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m06_s5',
          'defend',
          'Uitbraak uit het Kiowa-kamp',
          'Houd de achtervolgende Kiowa-krijgers op afstand zodat de Apachen veilig ontkomen.',
          lmPos('kiowa_camp', 24, -18),
          { enemyGroup: enemies('Kiowa-achtervolgers', 'kiowa', 5) }
        ),
        stage(
          'b01_m06_s6',
          'cutscene',
          'Gevangengenomen door de Apachen',
          'Wanneer de landmeters per ongeluk opnieuw het Apachen-kamp kruisen, worden jullie naar het Pueblo gebracht.',
          lmPos('kiowa_camp', 34, -28),
          {
            dialogueLines: [
              line(
                'Intschu-tschuna',
                'Gij reddet mijn zoon in het donker — maar de wet van het volk eist een eerproef in het Mescalero-pueblo!',
                'Opperhoofd der Apachen',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m07_bloedbroederschap',
      bookId: 1,
      missionNumber: 7,
      bookMissionIndex: 7,
      title: 'Gevangene der Apachen & Bloedbroederschap',
      subtitle: 'Nscho-tschi, de eerproef, Hatatitla & de Apache-wapens',
      summary:
        'In het Mescalero-pueblo verzorgt Nscho-tschi je wonden. Je doorstaat het eervolle duel met Intschu-tschuna zonder hem te doden — en ontvangt in de plechtige bloedbroederschap met Winnetou eindelijk Hatatitla, de Apachen-jachtboog, tomahawk en rookbuidel!',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: -40, z: 265 },
      rewards: {
        money: 130,
        honor: 28,
        codexIds: ['codex_winnetou', 'codex_apachen', 'codex_hatatitla_iltschi'],
        westmanTitle: 'Bloedbroeder van Winnetou',
      },
      stages: [
        stage(
          'b01_m07_s1',
          'travel',
          'Het Mescalero-Pueblo',
          'Betreed het terrassen-pueblo van de Mescalero-Apachen tussen de rode mesa\'s.',
          lmPos('mescalero_pueblo', 0, 8),
          { radius: 22 }
        ),
        stage(
          'b01_m07_s2',
          'dialogue',
          'Nscho-tschi\'s Zorg',
          'Winnetou\'s zus Nscho-tschi spreekt zachtmoedig tot je vóór de grote proef.',
          lmPos('mescalero_pueblo', -8, -4),
          {
            dialogueLines: [
              line(
                'Nscho-tschi',
                'Mijn broeder Winnetou zegt dat de hand van de blanke jager zwaar is als rots, maar zijn hart zacht als de ochtendwind. Leef, Shatterhand.',
                'Zus van Winnetou',
                '#3c8596'
              ),
              line(
                'Intschu-tschuna',
                'De krijgsraad spreekt: doorsta het eerlijke mes- en vuistduel tegen mij, en de weg naar vrijheid ligt open!',
                'Opperhoofd der Apachen',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m07_s3',
          'duel',
          'De Eerproef met Intschu-tschuna',
          'Overwin Intschu-tschuna zonder hem te doden — gebruik vuistslag of ontwapening!',
          lmPos('mescalero_pueblo', 18, -18),
          {
            enemyGroup: enemies('Eerproef der Apachen', 'kiowa', 1, {
              bossName: 'Intschu-tschuna',
              bossCharacterId: 'intschu_tschuna',
              nonLethalBonus: true,
            }),
          }
        ),
        stage(
          'b01_m07_s4',
          'dialogue',
          'De Bloedbroederschap & Hatatitla',
          'Door je genade sluit je voor eeuwig bloedbroederschap met Winnetou en ontvang je eindelijk het legendarische Apache-paard Hatatitla en hun wapens!',
          lmPos('mescalero_pueblo', 0, -10),
          {
            unlockHorse: 'hatatitla',
            unlockWeapons: ['bow', 'tomahawk', 'smoke_pouch'],
            equipWeapon: 'bow',
            dialogueLines: [
              line(
                'Winnetou',
                'Vanaf vandaag zijn wij één hart en één ziel. Mijn broeder heet Schar-lih — ik schenk hem Hatatitla, de tweeling van mijn eigen Iltschi, en de wapens van ons volk!',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Eeuwige trouw, mijn broeder Winnetou. Op leven en dood.',
                'Bloedbroeder',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m07_s5',
          'mounted_chase',
          'Eerste Galop op Hatatitla',
          'Stijg op [E] op je nieuwe Apache-hengst Hatatitla en rijd zij aan zij met Winnetou door de canyon!',
          lmPos('mescalero_pueblo', 68, -42),
          { radius: 24 }
        ),
        stage(
          'b01_m07_s6',
          'hunt',
          'Proef met de Apachen-Jachtboog',
          'Jaag stil op één wapiti-hert met je nieuwe Apachen-jachtboog.',
          lmPos('mescalero_pueblo', 82, -62),
          { wildlifeType: 'deer', count: 1, radius: 42 }
        ),
      ],
    },
    {
      id: 'b01_m08_nugget_tsil',
      bookId: 1,
      missionNumber: 8,
      bookMissionIndex: 8,
      title: 'Verraad bij Nugget-tsil',
      subtitle: 'Santers hinderlaag op de geheime goudberg',
      summary:
        'Intschu-tschuna en Nscho-tschi trekken naar de geheime goudberg Nugget-tsil om haar opleiding in het oosten te betalen. De verrader Santer ligt in hinderlaag.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens'],
      timeOfDay: 18.2,
      weather: 'dust_storm',
      startPos: { x: -160, z: 30 },
      rewards: {
        money: 165,
        honor: 22,
        codexIds: ['codex_nugget_tsil'],
      },
      stages: [
        stage(
          'b01_m08_s1',
          'dialogue',
          'Nscho-tschi\'s Droom',
          'Voordat ze vertrekken vertelt Nscho-tschi dat ze de wereld van haar broeder wil leren kennen.',
          { x: -160, z: 26 },
          {
            dialogueLines: [
              line(
                'Nscho-tschi',
                'Ik wil naar St. Louis reizen om te leren zoals de blanke vrouwen, zodat Old Shatterhand zich nooit voor mij hoeft te schamen.',
                'Zus van Winnetou',
                '#3c8596'
              ),
              line(
                'Winnetou',
                'Pas op, Schar-lih — ik vertrouw die stille canyon niet. Laten we hun spoor bewaken.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b01_m08_s2',
          'track',
          'Sporen richting de Goudberg',
          'Volg met Spoorzoekersblik [G] het spoor van Santers bende richting Nugget-tsil.',
          lmPos('nugget_tsil', 65, 65),
          { trackStart: { x: -175, z: 10 }, radius: 22 }
        ),
        stage(
          'b01_m08_s3',
          'investigate',
          'Kogelhulzen in de Kloof',
          'Onderzoek de verlaten schuilplaats waar Santers mannen de wacht hielden.',
          lmPos('nugget_tsil', 42, 38),
          { clueText: 'Verse hulzen en tabaksrook — Santer ligt boven op de rotswand!' }
        ),
        stage(
          'b01_m08_s4',
          'mounted_chase',
          'Stormloop naar Nugget-tsil',
          'Galoppeer in volle vaart op Hatatitla naast Winnetou naar de voet van de goudberg!',
          lmPos('nugget_tsil', 12, 16),
          { radius: 24 }
        ),
        stage(
          'b01_m08_s5',
          'combat',
          'Santers Hinderlaag',
          'Drijf Santers bandieten terug bij Nugget-tsil!',
          lmPos('nugget_tsil', 0, 0),
          {
            enemyGroup: enemies('Santers Bende', 'bandit', 6, {
              bossName: 'Santer',
              bossCharacterId: 'santer',
            }),
          }
        ),
        stage(
          'b01_m08_s6',
          'cutscene',
          'Afscheid van Intschu-tschuna en Nscho-tschi',
          'Santer weet te ontkomen na een dodelijk verraad. Winnetou zweert trouw aan zijn volk.',
          lmPos('nugget_tsil', -4, -6),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Mijn vader Intschu-tschuna... en mijn zuster Nscho-tschi zijn heengegaan naar de eeuwige jachtvelden. Santer zal zijn straf niet ontlopen!',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'We zullen hem vinden, broeder — al kost het ons het hele continent.',
                'Bloedbroeder',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
  ],
};

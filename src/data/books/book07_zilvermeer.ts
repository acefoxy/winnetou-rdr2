import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_07_ZILVERMEER: BookDef = {
  id: 7,
  number: 7,
  title: 'De schat in het Zilvermeer',
  originalTitle: 'Der Schatz im Silbersee',
  subtitle: 'Afwijkend vertelperspectief: eerst Old Firehand, daarna Winnetou & Old Shatterhand!',
  summary:
    'Trouw aan Karl Mays originele roman speel je de eerste drie missies als Old Firehand samen met Tante Droll, Hobble-Frank, Dikke Jemmy, Lange Davy, Gunstick Uncle, Humply Bill en Lord David Lindsay tegen Kornel Brinkley. In missie 4 verschijnen Winnetou en Old Shatterhand spectaculair ten tonele!',
  primaryRegion: 'prairie',
  featuredCharacters: [
    'old_firehand',
    'tante_droll',
    'hobble_frank',
    'dikke_jemmy',
    'lange_davy',
    'gunstick_uncle',
    'humply_bill',
    'lord_lindsay',
    'kornel_brinkley',
    'winnetou',
    'old_shatterhand',
  ],
  sideQuest: {
    id: 'sq_b07_silver_bounty',
    bookId: 7,
    title: 'Tramps rond Butler\'s Farm',
    region: 'prairie',
    landmarkId: 'butlers_farm',
    description: 'Schakel een groep achtergebleven Tramps van de Rode Cornel uit rond Butler\'s Farm.',
    type: 'bounty',
    rewardMoney: 115,
    rewardHonor: 16,
  },
  missions: [
    {
      id: 'b07_m01_dogfish',
      bookId: 7,
      missionNumber: 31,
      bookMissionIndex: 1,
      title: 'Aan boord van de Dogfish',
      subtitle: 'SPEEL ALS OLD FIREHAND — Overval op de Arkansas-stoomboot',
      summary:
        'Vanuit het perspectief van Old Firehand trotseer je Kornel Brinkley (de Rode Cornel) en zijn Tramps aan boord van de schoepenstoomboot Dogfish.',
      region: 'prairie',
      protagonist: 'old_firehand',
      companions: ['tante_droll', 'hobble_frank', 'gunstick_uncle', 'humply_bill', 'lord_lindsay'],
      timeOfDay: 19.5,
      weather: 'clear',
      startPos: { x: -325, z: 220 },
      rewards: { money: 115, honor: 16 },
      stages: [
        stage(
          'b07_m01_s1',
          'travel',
          'Naar de Arkansas-kade',
          'Loop als Old Firehand de aanlegsteiger op waar de stoomboot Dogfish voor anker ligt.',
          lmPos('dogfish_dock', 0, 0),
          { setPiece: 'steamboat_dogfish' }
        ),
        stage(
          'b07_m01_s2',
          'dialogue',
          'Een Bont Gezelschap',
          'Tante Droll, Gunstick Uncle, Humply Bill en Lord David Lindsay waarschuwen voor de Rode Cornel.',
          lmPos('dogfish_dock', -6, -6),
          {
            dialogueLines: [
              line(
                'Lord David Lindsay',
                'Yes, well! Dit is pas een schitterend avontuur op de Arkansas! Die meneer Brinkley heeft zelfs het plan naar het Zilvermeer gestolen!',
                'Engelse Reiziger',
                '#c9a453'
              ),
              line(
                'Tante Droll',
                'Hihihi, mijn beste Old Firehand, als ik me niet... eh, als ik goed ruik, slaan de Tramps vanavond nog toe!',
                'Speurder',
                '#d4a853'
              ),
              line(
                'Gunstick Uncle',
                'Laat ze maar komen! Humply Bill en ik hebben het kruit droog.',
                'Veteraan',
                '#9c7d52'
              ),
            ],
          }
        ),
        stage(
          'b07_m01_s3',
          'defend',
          'Overval op de Dogfish',
          'Sla de Tramps van Kornel Brinkley terug op de rivierkade en het dek van de Dogfish!',
          lmPos('dogfish_dock', 0, 8),
          {
            enemyGroup: enemies('Tramps van de Rode Cornel', 'tramp', 5, {
              bossName: 'Kornel Brinkley',
              bossCharacterId: 'kornel_brinkley',
            }),
            setPiece: 'steamboat_dogfish',
          }
        ),
        stage(
          'b07_m01_s4',
          'investigate',
          'Richting Butler\'s Farm',
          'Onderzoek het achtergelaten paardenspoor aan de oever.',
          lmPos('dogfish_dock', 28, -24),
          { clueText: 'Brinkley is op weg naar Butler\'s Farm om verse paarden en proviand te roven!' }
        ),
      ],
    },
    {
      id: 'b07_m02_butlers_farm',
      bookId: 7,
      missionNumber: 32,
      bookMissionIndex: 2,
      title: 'De Strijd om Butler\'s Farm',
      subtitle: 'SPEEL ALS OLD FIREHAND — Verdediging van de palissade',
      summary:
        'Rijd vooruit naar Butler\'s Farm om de boerderij te waarschuwen en houd met Dikke Jemmy, Lange Davy en Hobble-Frank stand tegen de Tramps.',
      region: 'prairie',
      protagonist: 'old_firehand',
      companions: ['tante_droll', 'hobble_frank', 'dikke_jemmy', 'lange_davy', 'lord_lindsay'],
      timeOfDay: 14.0,
      weather: 'dust_storm',
      startPos: { x: -115, z: 30 },
      rewards: { money: 125, honor: 18 },
      stages: [
        stage(
          'b07_m02_s1',
          'mounted_chase',
          'Haast naar Butler\'s Farm',
          'Galoppeer zo snel mogelijk naar Butler\'s Farm vóór de Rode Cornel!',
          lmPos('butlers_farm', 0, 28)
        ),
        stage(
          'b07_m02_s2',
          'dialogue',
          'Verdedigingsplan bij de Palissade',
          'Overleg met Butler, Dikke Jemmy en Lange Davy.',
          lmPos('butlers_farm', 0, 0),
          {
            dialogueLines: [
              line(
                'Dikke Jemmy',
                'Daar heb je Old Firehand! Nu hebben de Tramps geen schijn van kans meer, zeg ik je, Lange Davy!',
                'Westman',
                '#b88b4e'
              ),
              line(
                'Hobble-Frank',
                'Verschans u achter de balken — de strategische tactiek der Saksen staat op het punt te beginnen!',
                'Westman',
                '#9c7840'
              ),
            ],
          }
        ),
        stage(
          'b07_m02_s3',
          'defend',
          'Aanval op Butler\'s Farm',
          'Verdedig de poort van Butler\'s Farm tegen Brinkley\'s aanvallers!',
          lmPos('butlers_farm', 0, 12),
          { enemyGroup: enemies('Brinkley\'s Tramps', 'tramp', 6) }
        ),
        stage(
          'b07_m02_s4',
          'track',
          'Spoor naar het Westen',
          'Volg na de aftocht de sporen richting het Utah-gebied en het Zilvermeer.',
          lmPos('silver_lake', 135, 95),
          { trackStart: { x: -15, z: -135 } }
        ),
      ],
    },
    {
      id: 'b07_m03_utah_mars',
      bookId: 7,
      missionNumber: 33,
      bookMissionIndex: 3,
      title: 'De Mars door het Utah-gebied',
      subtitle: 'SPEEL ALS OLD FIREHAND — Omsingeling door Ovuts-avaht',
      summary:
        'Terwijl jullie Kornel Brinkley achtervolgen, lopen de westmannen in een hinderlaag van de Utah-krijgers onder opperhoofd Ovuts-avaht (Grote Wolf).',
      region: 'prairie',
      protagonist: 'old_firehand',
      companions: ['tante_droll', 'hobble_frank', 'gunstick_uncle', 'humply_bill', 'lord_lindsay'],
      timeOfDay: 18.0,
      weather: 'clear',
      startPos: { x: -175, z: -105 },
      rewards: { money: 135, honor: 18 },
      stages: [
        stage(
          'b07_m03_s1',
          'travel',
          'Richting de Vallei van het Zilvermeer',
          'Trek op door de ruige vallei in het noordwesten.',
          lmPos('silver_lake', 95, 75)
        ),
        stage(
          'b07_m03_s2',
          'stealth_eavesdrop',
          'Utah-wachtposten Verkennen',
          'Sluip [C] dichterbij om de omsingeling door Grote Wolf te ontdekken.',
          lmPos('silver_lake', 70, 55),
          { stealthRequired: true }
        ),
        stage(
          'b07_m03_s3',
          'combat',
          'Omsingeling in de Vallei',
          'Houd stand tegen de aanstormende Utah-krijgers van Ovuts-avaht!',
          lmPos('silver_lake', 62, 48),
          { enemyGroup: enemies('Utah-krijgers (Ovuts-avaht)', 'utah', 6, { bossName: 'Ovuts-avaht' }) }
        ),
        stage(
          'b07_m03_s4',
          'cutscene',
          'Een Hopeloze Situatie?',
          'De munitie raakt op... tot er plotseling schoten klinken vanaf de heuvelrug!',
          lmPos('silver_lake', 54, 42),
          {
            dialogueLines: [
              line(
                'Lord David Lindsay',
                'Yes, well... ik vrees dat het nu echt voorbij is met onze prachtige expeditie...',
                'Engelse Reiziger',
                '#c9a453'
              ),
              line(
                'Tante Droll',
                'Hoor ik daar een Henrystutzen?! Bij alle goede geesten — dat kan maar één paar ruiters zijn!',
                'Speurder',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b07_m06_tramp_hinderlaag',
      bookId: 7,
      missionNumber: 0,
      bookMissionIndex: 3,
      title: 'Hinderlaag van Kornel Brinkley',
      subtitle: 'Old Firehand, Tante Droll & Hobble-Frank houden stand',
      summary:
        'Nog vóór Winnetou en Old Shatterhand op het toneel verschijnen, lokt de rode Kornel Brinkley de groep in een nauwe pas. Als Old Firehand verdedig je het kamp tot hulp nabij is.',
      region: 'prairie',
      protagonist: 'old_firehand',
      companions: ['hobble_frank', 'tante_droll', 'thick_jemmy', 'tall_davy'],
      timeOfDay: 15.0,
      weather: 'clear',
      startPos: { x: -120, z: -155 },
      rewards: { money: 120, honor: 16 },
      stages: [
        stage('b07_m06_s1', 'travel', 'Mars richting het Zilvermeer', 'Leid het gezelschap als Old Firehand langs de canyonrand.', lmPos('silver_lake', 110, 80)),
        stage('b07_m06_s2', 'investigate', 'Sporen van de Tramps', 'Onderzoek de uitgebrande vuren van Brinkleys bende.', lmPos('silver_lake', 85, 65), { clueText: 'Meer dan twintig tramps trekken richting de bergpas!' }),
        stage('b07_m06_s3', 'stealth_eavesdrop', 'Brinkleys Plan Afluisteren', 'Hurk [C] en beluister waar Kornel Brinkley zijn hinderlaag legt.', lmPos('silver_lake', 62, 52), { stealthRequired: true }),
        stage('b07_m06_s4', 'defend', 'De Pas Verdedigen', 'Sla de aanval van de Tramps af met Tante Droll en Hobble-Frank!', lmPos('silver_lake', 54, 42), { enemyGroup: enemies('Brinkleys Tramps', 'tramp', 5) }),
        stage('b07_m06_s5', 'dialogue', 'Hoop aan de Horizon', 'In de verte klinkt het donderen van twee bekende hengsten — Iltschi en Hatatitla!', lmPos('silver_lake', 48, 36), {
          dialogueLines: [
            line('Old Firehand', 'Hou vol, mannen! Die ruiters op de heuvelkam — dat zijn Winnetou en Old Shatterhand!', 'Leider der Pelsjagers', '#b55635'),
          ],
        }),
      ],
    },
    {
      id: 'b07_m04_intrede_winnetou',
      bookId: 7,
      missionNumber: 34,
      bookMissionIndex: 4,
      title: 'De Intrede van Winnetou en Old Shatterhand',
      subtitle: 'TERUG NAAR OLD SHATTERHAND — Het grote ontzet!',
      summary:
        'Halverwege het boek keert het perspectief spectaculair terug naar Old Shatterhand en Winnetou! Storm de vallei binnen, ontzet Old Firehand en verover de schatkaart van Brinkley.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'tante_droll', 'hobble_frank', 'lord_lindsay'],
      timeOfDay: 19.0,
      weather: 'clear',
      startPos: { x: -215, z: -135 },
      rewards: { money: 165, honor: 24, codexIds: ['codex_zilvermeer'] },
      stages: [
        stage(
          'b07_m04_s1',
          'mounted_chase',
          'Galop op Hatatitla & Iltschi',
          'Rijd met Winnetou van de heuvelrug de vallei in om Old Firehand en zijn vrienden te ontzetten!',
          lmPos('silver_lake', 58, 42)
        ),
        stage(
          'b07_m04_s2',
          'disarm_deadeye',
          'Het Beslissende Ontzet',
          'Gebruik Scherpschutterblik [R] met de Henrystutzen om de belegeraars uiteen te jagen!',
          lmPos('silver_lake', 48, 36),
          { enemyGroup: enemies('Utah-belegeraars', 'utah', 6, { nonLethalBonus: true }) }
        ),
        stage(
          'b07_m04_s3',
          'dialogue',
          'Hereniging in de Vallei',
          'Old Firehand, Tante Droll en Hobble-Frank juichen bij de aankomst van hun redders.',
          lmPos('silver_lake', 42, 30),
          {
            dialogueLines: [
              line(
                'Old Firehand',
                'Winnetou! Old Shatterhand! Geen seconde te vroeg!',
                'Pelsjager',
                '#b55635'
              ),
              line(
                'Old Shatterhand',
                'We hoorden het spoor van de Rode Cornel al mijlenver. Nu trekken we samen op naar het Zilvermeer!',
                'Westman',
                '#d4a853'
              ),
              line(
                'Winnetou',
                'De schat in het Zilvermeer heeft alleen maar ellende gebracht. Laten we Brinkley stoppen vóór hij de heilige grot binnendringt.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b07_m04_s4',
          'stealth_eavesdrop',
          'De Schatkaart Afluisteren',
          'Sluip [C] langs de rotswand en luister naar Brinkleys plan bij het meer.',
          lmPos('silver_lake', 18, 22),
          { stealthRequired: true }
        ),
      ],
    },
    {
      id: 'b07_m05_zilvermeer',
      bookId: 7,
      missionNumber: 35,
      bookMissionIndex: 5,
      title: 'Het Zilvermeer & de Ondergang van de Rode Cornel',
      subtitle: 'De schatgrot van Nintropan-hauey',
      summary:
        'Bij het schitterende Zilvermeer ontmoeten jullie de oude schatbewaarder Nintropan-hauey. Wanneer Kornel Brinkley zijn hebzucht niet kan bedwingen, stort de schatgrot in!',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'tante_droll', 'hobble_frank', 'lord_lindsay'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: -290, z: -210 },
      rewards: { money: 220, honor: 28 },
      stages: [
        stage(
          'b07_m05_s1',
          'travel',
          'Oever van het Zilvermeer',
          'Bereik de betoverende oever van het Zilvermeer.',
          lmPos('silver_lake', 8, 12),
          { setPiece: 'silver_cave_collapse' }
        ),
        stage(
          'b07_m05_s2',
          'combat',
          'Eindstrijd om de Schatgrot',
          'Versla Kornel Brinkley (de Rode Cornel) en zijn laatste Tramps bij de grotingang!',
          lmPos('silver_lake', 0, 0),
          {
            enemyGroup: enemies('Kornel Brinkley & Tramps', 'tramp', 6, {
              bossName: 'Kornel Brinkley',
              bossCharacterId: 'kornel_brinkley',
            }),
            setPiece: 'silver_cave_collapse',
          }
        ),
        stage(
          'b07_m05_s3',
          'cutscene',
          'Instorting van de Grot van Nintropan-hauey',
          'De oude schatbewaarder laat het eeuwenoude gewelf verzegelen; Brinkley gaat ten onder aan zijn eigen hebzucht.',
          lmPos('silver_lake', -4, -6),
          {
            setPiece: 'silver_cave_collapse',
            dialogueLines: [
              line(
                'Nintropan-hauey',
                'De schat behoort aan niemand meer! De berg neemt terug wat heilig is.',
                'Oude Schatbewaarder',
                '#dfe6ee'
              ),
              line(
                'Lord David Lindsay',
                'Yes, well... geen zilver voor mij, maar wát een onvergetelijk verhaal voor Londen!',
                'Engelse Reiziger',
                '#c9a453'
              ),
            ],
          }
        ),
        stage(
          'b07_m05_s4',
          'dialogue',
          'Behouden Terugkeer',
          'Bij het spiegelende meer nemen de vrienden met diep respect afscheid van het Zilvermeer.',
          lmPos('silver_lake', 14, 16),
          {
            dialogueLines: [
              line(
                'Old Shatterhand',
                'Echte schatten liggen niet onder rotsen verborgen, maar in trouwe vriendschap.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
  ],
};

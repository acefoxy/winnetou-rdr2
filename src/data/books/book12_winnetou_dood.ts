import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_12_WINNETOU_DOOD: BookDef = {
  id: 12,
  number: 12,
  title: 'De dood van Winnetou',
  originalTitle: 'Satan und Ischariot III & Winnetou III',
  subtitle: 'Het Slot in het Oerwoud, Mount Winnetou & Santers ondergang',
  summary:
    'De ontroerende en grandioze finale van alle twaalf Karl May-boeken. Eerst reken je voorgoed af met de Meltons in Het Slot in het Oerwoud; daarna volgt de terugkeer van Santer, het tragische maar hoopvolle offer van Winnetou op Mount Winnetou, en het testament bij Nugget-tsil.',
  primaryRegion: 'rockies',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'thomas_melton',
    'harry_melton',
    'fred_walker',
    'santer',
  ],
  sideQuest: {
    id: 'sq_b12_memorial',
    bookId: 12,
    title: 'Eerbetoon op Mount Winnetou',
    region: 'rockies',
    landmarkId: 'mount_winnetou',
    description: 'Verdrijf plunderaars nabij de heilige berg en houd de rust rond Winnetou\'s gedenkteken in ere.',
    type: 'bounty',
    rewardMoney: 150,
    rewardHonor: 30,
  },
  missions: [
    {
      id: 'b12_m01_slot_oerwoud',
      bookId: 12,
      missionNumber: 56,
      bookMissionIndex: 1,
      title: 'Het Slot in het Oerwoud',
      subtitle: 'De definitieve afrekening met Thomas & Harry Melton',
      summary:
        'Terug in Mexico dringen Old Shatterhand en Winnetou door tot het overwoekerde Slot in het Oerwoud, waar de jarenlange strijd tegen de Meltons eindelijk eindigt.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 20.0,
      weather: 'rain',
      startPos: { x: -115, z: -85 },
      rewards: { money: 185, honor: 24 },
      stages: [
        stage(
          'b12_m01_s1',
          'track',
          'Door het Donkere Oerwoud',
          'Volg het modderige spoor naar het verborgen Slot in het Oerwoud.',
          lmPos('jungle_castle', 42, 35),
          { trackStart: { x: -125, z: -95 } }
        ),
        stage(
          'b12_m01_s2',
          'stealth_eavesdrop',
          'De Buitenmuur van het Slot',
          'Sluip [C] door de regen langs de wachtposten aan de poort.',
          lmPos('jungle_castle', 18, 22),
          { stealthRequired: true }
        ),
        stage(
          'b12_m01_s3',
          'combat',
          'Bestorming van het Oerwoudslot',
          'Versla Thomas en Harry Melton en hun laatste lijfwachten!',
          lmPos('jungle_castle', 0, 0),
          {
            enemyGroup: enemies('De Meltons & Garde', 'melton_guard', 6, {
              bossName: 'Harry & Thomas Melton',
              bossCharacterId: 'harry_melton',
            }),
          }
        ),
        stage(
          'b12_m01_s4',
          'dialogue',
          'De Vete is Voorbij',
          'Het schrikbewind van de broers Melton is definitief verleden tijd.',
          lmPos('jungle_castle', -6, -6),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De Meltons zijn gevallen. Nu rest er nog één schaduw tussen mij en de eeuwige vrede: Santer.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Er komt een bericht van de noordelijke spoorlijn — een zekere Fred Walker werkt met hem samen.',
                'Bloedbroeder',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b12_m02_rail_troubler',
      bookId: 12,
      missionNumber: 57,
      bookMissionIndex: 2,
      title: 'De Rail-Troubler',
      subtitle: 'Fred Walker & de terugkeer van Santer',
      summary:
        'Langs de spoorlijn in de grote prairie stuiten Old Shatterhand en Winnetou op de beruchte saboteur Fred Walker (de Rail-Troubler) en het schokkende spoor van Santer.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens'],
      timeOfDay: 16.5,
      weather: 'dust_storm',
      startPos: { x: 65, z: 65 },
      rewards: { money: 165, honor: 22 },
      stages: [
        stage(
          'b12_m02_s1',
          'travel',
          'Terug langs de Pacific Railroad',
          'Rijd met Winnetou naar het Spoorwegkamp.',
          lmPos('rail_camp', 0, 12)
        ),
        stage(
          'b12_m02_s2',
          'investigate',
          'Sabotage van de Rail-Troubler',
          'Inspecteer de ontspoorde voorraadwagon naast de spoorlijn.',
          lmPos('rail_camp', 24, -14),
          { clueText: 'Fred Walker, de Rail-Troubler, heeft een verbond gesloten met Santer en de Ogellallah-Sioux!' }
        ),
        stage(
          'b12_m02_s3',
          'duel',
          'Afrekening met Fred Walker',
          'Schakel de Rail-Troubler en zijn bende uit bij het spoor.',
          lmPos('rail_camp', 34, -24),
          {
            enemyGroup: enemies('Fred Walker & Bende', 'bandit', 5, {
              bossName: 'Fred Walker',
              bossCharacterId: 'fred_walker',
              nonLethalBonus: true,
            }),
          }
        ),
        stage(
          'b12_m02_s4',
          'dialogue',
          'Noodroep uit de Rockies',
          'Een uitgeputte bode arriveert met alarmerend nieuws.',
          lmPos('rail_camp', 0, 0),
          {
            dialogueLines: [
              line(
                'Bode',
                'Duitse kolonisten zijn door de Ogellallah-Sioux omsingeld op de Hancock-berg! Ze smeken om Winnetou!',
                'Koerier',
                '#d9ccb2'
              ),
              line(
                'Winnetou',
                'Kom, broeder Schar-lih. Een duistere stem in mijn hart zegt dat dit mijn laatste rit zal zijn — en toch rijd ik zonder vrees.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b12_m06_ave_maria_avond',
      bookId: 12,
      missionNumber: 0,
      bookMissionIndex: 3,
      title: 'Het Ave Maria in de Schemering',
      subtitle: 'De laatste rustige avond met Winnetou aan de voet van Mount Winnetou',
      summary:
        'Voordat het noodlot toeslaat bij Mount Winnetou klinkt in de stille bergvallei het Ave Maria. Winnetou voelt dat het einde nadert en deelt zijn diepste wens met zijn bloedbroeder.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 19.8,
      weather: 'clear',
      startPos: { x: 118, z: -175 },
      rewards: { money: 140, honor: 26 },
      stages: [
        stage('b12_m06_s1', 'travel', 'Klim naar de Rustplek', 'Rijd rustig naast Winnetou omhoog naar de uitzichtrots.', lmPos('mount_winnetou', -22, 34)),
        stage('b12_m06_s2', 'investigate', 'Rookseinen in de Verte', 'Bekijk de onheilspellende signalen van de Ogellallah-krijgers.', lmPos('mount_winnetou', -10, 20), { clueText: 'De vijanden omsingelen langzaam de helling — de Duitse families hebben hulp nodig.' }),
        stage('b12_m06_s3', 'dialogue', 'Winnetou\'s Voorgevoel', 'Een stille, aangrijpende avond vol broederschap.', lmPos('mount_winnetou', -10, 14), {
          dialogueLines: [
            line('Winnetou', 'Schar-lih, mijn broeder... hoor hoe de bergwind zingt als het Ave Maria. Ik voel dat ik spoedig naar mijn vader en Nscho-tschi zal gaan.', 'Groot Opperhoofd', '#c93a32'),
            line('Old Shatterhand', 'Spreek zo niet, Winnetou! Samen breken we morgen door hun linies heen!', 'Bloedbroeder', '#d4a853'),
          ],
        }),
        stage('b12_m06_s4', 'stealth_eavesdrop', 'Nachtelijke Verkenning', 'Hurk [C] en verken de zwakste plek in de omsingeling.', lmPos('mount_winnetou', 14, 18), { stealthRequired: true }),
        stage('b12_m06_s5', 'disarm_deadeye', 'Voorhoede Stil Uitschakelen', 'Schakel de drie verkenners geruisloos uit voordat ze alarm slaan.', lmPos('mount_winnetou', 18, 12), { enemyGroup: enemies('Ogellallah-verkenners', 'sioux', 3, { nonLethalBonus: true }) }),
      ],
    },
    {
      id: 'b12_m03_omsingeld_mount_winnetou',
      bookId: 12,
      missionNumber: 58,
      bookMissionIndex: 3,
      title: 'Omsingeld bij Mount Winnetou',
      subtitle: 'De laatste nacht op de Hancock-berg',
      summary:
        'Duitse landverhuizers zitten in de val op de steile hellingen van Mount Winnetou. Doorbreek de eerste blokkade en verdedig de bergtop gedurende de lange nacht.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 21.5,
      weather: 'clear',
      startPos: { x: 85, z: -135 },
      rewards: { money: 185, honor: 26 },
      stages: [
        stage(
          'b12_m03_s1',
          'mounted_chase',
          'Doorbraak naar de Bergtop',
          'Galoppeer met Winnetou door het dal naar Mount Winnetou (Hancock-berg)!',
          lmPos('mount_winnetou', -25, 38),
          { setPiece: 'mount_winnetou_siege' }
        ),
        stage(
          'b12_m03_s2',
          'combat',
          'De Sioux-blokkade Breken',
          'Sla een bres door de Ogellallah-krijgers zodat de kolonisten bereikt worden.',
          lmPos('mount_winnetou', -12, 22),
          { enemyGroup: enemies('Ogellallah-Sioux', 'sioux', 6), setPiece: 'mount_winnetou_siege' }
        ),
        stage(
          'b12_m03_s3',
          'dialogue',
          'Nacht voor de Laatste Dag',
          'Hoog boven de dennenbossen kijkt Winnetou uit over de sterrenhemel.',
          lmPos('mount_winnetou', 0, 10),
          {
            setPiece: 'mount_winnetou_siege',
            dialogueLines: [
              line(
                'Winnetou',
                'Schar-lih, hoor je het Ave Maria dat mijn ziel al lange tijd zingt? Ik weet dat ik deze berg morgen niet levend zal verlaten.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Zeg dat niet, broeder! We blijven bij elkaar tot de laatste ademtocht.',
                'Bloedbroeder',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b12_m03_s4',
          'defend',
          'Nachtelijke Verdediging',
          'Houd de berghelling de hele nacht vrij van vijandelijke aanvallen.',
          lmPos('mount_winnetou', 0, 0),
          { enemyGroup: enemies('Nachtelijke Sioux-aanval', 'sioux', 5), setPiece: 'mount_winnetou_siege' }
        ),
      ],
    },
    {
      id: 'b12_m04_dood_winnetou',
      bookId: 12,
      missionNumber: 59,
      bookMissionIndex: 4,
      title: 'De Dood van Winnetou',
      subtitle: '"Schar-lih, ik geloof in de Heiland..."',
      summary:
        'Bij zonsopgang breekt de beslissende slag los op Mount Winnetou. Winnetou vangt een kogel op om de onschuldige kolonisten te redden en sterft vredig in de armen van zijn bloedbroeder terwijl het Ave Maria over de bergen klinkt.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 6.2,
      weather: 'clear',
      startPos: { x: 135, z: -190 },
      rewards: { money: 200, honor: 35, codexIds: ['codex_mount_winnetou'] },
      stages: [
        stage(
          'b12_m04_s1',
          'defend',
          'De Beslissende Slag bij Zonsopgang',
          'Verdedig de Duitse landverhuizers tegen de massale stormaanval der Ogellallah!',
          lmPos('mount_winnetou', 0, 0),
          { enemyGroup: enemies('Ogellallah-stormaanval', 'sioux', 6), setPiece: 'mount_winnetou_siege' }
        ),
        stage(
          'b12_m04_s2',
          'combat',
          'De Redding van de Kolonisten',
          'Drijf de laatste aanvallers terug de kloof in!',
          lmPos('mount_winnetou', 12, -10),
          { enemyGroup: enemies('Laatste Sioux-krijgers', 'sioux', 4), setPiece: 'mount_winnetou_siege' }
        ),
        stage(
          'b12_m04_s3',
          'cutscene',
          'Het Ave Maria',
          'Winnetou zakt gewond neer op de bergtop. In de diepe stilte weerklinkt het Ave Maria.',
          lmPos('mount_winnetou', 0, -4),
          {
            setPiece: 'mount_winnetou_siege',
            dialogueLines: [
              line(
                'Winnetou',
                'Schar-lih... mijn broeder... het doet geen pijn meer. Hoor je hoe zacht de wind zingt? Ave Maria...',
                'Groot Opperhoofd der Apachen',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Blijf bij me, Winnetou... mijn trouwste vriend, mijn enige bloedbroeder...',
                'Bloedbroeder',
                '#d4a853'
              ),
              line(
                'Winnetou',
                'Schar-lih... ik geloof in de Heiland. Winnetou is een christen. Vaarwel...',
                'Groot Opperhoofd der Apachen',
                '#dfe6ee'
              ),
            ],
          }
        ),
        stage(
          'b12_m04_s4',
          'travel',
          'Winnetou\'s Laatste Rustplaats',
          'Sta stil bij het heilige gedenkteken op de top van Mount Winnetou.',
          lmPos('mount_winnetou', 0, 2)
        ),
      ],
    },
    {
      id: 'b12_m05_testament_santer',
      bookId: 12,
      missionNumber: 60,
      bookMissionIndex: 5,
      title: 'Het Testament van Winnetou & Santers Ondergang',
      subtitle: 'De laatste jacht bij Nugget-tsil & de erfenis van de Zilverbuks',
      summary:
        'De grote epiloog van alle twaalf boeken. Achtervolg Santer terug naar de goudberg Nugget-tsil, waar hij door zijn eigen hebzucht in de exploderende rotswand omkomt — en ontvang Winnetou\'s legendarische Zilverbuks.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens'],
      timeOfDay: 18.8,
      weather: 'dust_storm',
      startPos: { x: -215, z: -65 },
      rewards: {
        money: 500,
        honor: 50,
        unlockWeapon: 'silberbuechse',
        codexIds: ['codex_silberbuechse'],
        westmanTitle: 'Old Shatterhand — Legende van het Westen',
      },
      stages: [
        stage(
          'b12_m05_s1',
          'track',
          'Santers Laatste Spoor',
          'Volg het spoor van de voortvluchtige Santer richting Nugget-tsil.',
          lmPos('nugget_tsil', 48, 42),
          { trackStart: { x: -225, z: -75 }, setPiece: 'nugget_tsil_explosion' }
        ),
        stage(
          'b12_m05_s2',
          'mounted_chase',
          'Galop naar de Goudberg',
          'Rijd op Hatatitla naar de rotswand waar alles ooit begon!',
          lmPos('nugget_tsil', 12, 16),
          { setPiece: 'nugget_tsil_explosion' }
        ),
        stage(
          'b12_m05_s3',
          'combat',
          'De Val van Santer',
          'Rechtschapen wraak voor Intschu-tschuna, Nscho-tschi en Winnetou — stop Santer bij Nugget-tsil!',
          lmPos('nugget_tsil', 0, 0),
          {
            enemyGroup: enemies('Santer & Laatste Outlaws', 'bandit', 4, {
              bossName: 'Santer',
              bossCharacterId: 'santer',
            }),
            setPiece: 'nugget_tsil_explosion',
          }
        ),
        stage(
          'b12_m05_s4',
          'cutscene',
          'De Ontploffende Rotswand',
          'Santer steekt de verborgen buskruitlading in blinde hebzucht aan en stort de afgrond in. Het testament is vervuld.',
          lmPos('nugget_tsil', -4, -6),
          {
            setPiece: 'nugget_tsil_explosion',
            dialogueLines: [
              line(
                'Santer',
                'Het goud is van mij! Allemaal van... nee, de rots breekt!!',
                'Aartsvijand',
                '#a12522'
              ),
              line(
                'Sam Hawkens',
                'Het is volbracht, Old Shatterhand... gerechtigheid voor Winnetou, voor Intschu-tschuna en voor Nscho-tschi.',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Old Shatterhand',
                'Vaarwel, Winnetou. De Zilverbuks blijft aan mijn zijde — en jouw naam zal nooit vergeten worden onder de zon van het Wilde Westen.',
                'Bloedbroeder',
                '#dfe6ee'
              ),
            ],
          }
        ),
      ],
    },
  ],
};

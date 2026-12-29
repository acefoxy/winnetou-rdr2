import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_10_ROTSVESTING: BookDef = {
  id: 10,
  number: 10,
  title: 'De rotsvesting in Sonora',
  originalTitle: 'Die Felsenburg (Satan und Ischariot I)',
  subtitle: 'De landverhuizers, de Mimbrenjo\'s & de Heiligen Ontheiligd',
  summary:
    'In het snikhete grensland Sonora lokt de gewetenloze Harry Melton bedrogen landverhuizers naar dodelijke kwikzilvermijnen. Samen met Robert en Frank Weller, Winnetou en de Mimbrenjo\'s Nalgu-mokashi, Yuma-shetar en Yuma-tsil bestorm je de Rotsvesting Almaden Alto.',
  primaryRegion: 'south_sonora',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'harry_melton',
    'robert_weller',
    'nalgu_mokashi',
  ],
  sideQuest: {
    id: 'sq_b10_sonora_mine',
    bookId: 10,
    title: 'Gevangen Landverhuizers',
    region: 'south_sonora',
    landmarkId: 'quicksilver_mines',
    description: 'Bevrijd twee ontsnapte mijnwerkers die opgejaagd worden door Meltons ruiters.',
    type: 'rescue',
    rewardMoney: 125,
    rewardHonor: 20,
  },
  missions: [
    {
      id: 'b10_m01_schaduw_melton',
      bookId: 10,
      missionNumber: 46,
      bookMissionIndex: 1,
      title: 'De Schaduw van Harry Melton',
      subtitle: 'Robert & Frank Weller in Sonora',
      summary:
        'Ontmoet Robert en Frank Weller in het zuidelijke grensland en ontdek hoe Harry Melton Duitse landverhuizers met valse beloften naar Mexico lokt.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'robert_weller'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: -120, z: 180 },
      rewards: { money: 115, honor: 16 },
      stages: [
        stage(
          'b10_m01_s1',
          'travel',
          'Aankomst in Sonora',
          'Rijd naar het dorpsplein voor de Missiekerk van Sonora.',
          lmPos('sonora_mission', 0, 18)
        ),
        stage(
          'b10_m01_s2',
          'dialogue',
          'Waarschuwing van de Gebroeders Weller',
          'Robert en Frank Weller onthullen de omvang van Harry Meltons misdaad.',
          lmPos('sonora_mission', 0, 10),
          {
            dialogueLines: [
              line(
                'Robert Weller',
                'Harry Melton beloofde die mensen vruchtbaar land, maar hij drijft hen met de zweep de kwikzilvermijnen onder de Rotsvesting in!',
                'Bondgenoot',
                '#b58d52'
              ),
              line(
                'Old Shatterhand',
                'Dan halen we eerst de Mimbrenjo\'s erbij en maken we een eind aan die slavernij.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b10_m01_s3',
          'investigate',
          'Sporen van de Landverhuizers',
          'Doorzoek het achtergelaten kampement bij de kerk.',
          lmPos('sonora_mission', 18, -12),
          { clueText: 'Wagensporen en kettingen lopen oostwaarts rechtstreeks naar de kwikzilvermijnen!' }
        ),
        stage(
          'b10_m01_s4',
          'combat',
          'Wachters van Melton',
          'Sla de huurlingen terug die de dorpsbewoners terroriseren.',
          lmPos('sonora_mission', 24, -18),
          { enemyGroup: enemies('Meltons Huurlingen', 'melton_guard', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b10_m02_mimbrenjos',
      bookId: 10,
      missionNumber: 47,
      bookMissionIndex: 2,
      title: 'De Zonen der Mimbrenjo\'s',
      subtitle: 'Bondgenootschap met Nalgu-mokashi, Yuma-shetar & Yuma-tsil',
      summary:
        'Sluit een krachtig bondgenootschap met de trotse Mimbrenjo-krijgers om de kwikzilvermijnen en de Rotsvesting te ontzetten.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'nalgu_mokashi', 'robert_weller'],
      timeOfDay: 15.5,
      weather: 'dust_storm',
      startPos: { x: 45, z: 75 },
      rewards: { money: 130, honor: 20 },
      stages: [
        stage(
          'b10_m02_s1',
          'track',
          'Spoor van de Mimbrenjo\'s',
          'Volg het spoor met Spoorzoekersblik [G] door het cactusstruikgewas.',
          { x: 115, z: 50 },
          { trackStart: { x: 55, z: 70 } }
        ),
        stage(
          'b10_m02_s2',
          'dialogue',
          'Broeders in de Strijd',
          'Nalgu-mokashi, Yuma-shetar en Yuma-tsil sluiten zich bij Winnetou aan.',
          { x: 118, z: 48 },
          {
            dialogueLines: [
              line(
                'Nalgu-mokashi',
                'De Meltons hebben het bloed van Yuma-shetars en Yuma-tsils broeders vergoten. Wij rijden met Winnetou en Old Shatterhand ten strijde!',
                'Mimbrenjo-aanvoerder',
                '#c93a32'
              ),
              line(
                'Winnetou',
                'Samen breken wij de muren van Almaden Alto.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b10_m02_s3',
          'mounted_chase',
          'Slavendrijvers Onderscheppen',
          'Galoppeer op Hatatitla richting de mijnen om een transportwagen tegen te houden.',
          lmPos('quicksilver_mines', -35, 18)
        ),
        stage(
          'b10_m02_s4',
          'disarm_deadeye',
          'Het Transport Bevrijden',
          'Schakel Meltons opzichters met Scherpschutterblik [R] uit.',
          lmPos('quicksilver_mines', -28, 12),
          { enemyGroup: enemies('Opzichters van Melton', 'melton_guard', 5, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b10_m03_heiligen_ontheiligd',
      bookId: 10,
      missionNumber: 48,
      bookMissionIndex: 3,
      title: 'De Heiligen Ontheiligd',
      subtitle: 'De geschonden missiekerk & verkenning',
      summary:
        'Terug bij de missiekerk ontdekken jullie een schokkende heiligschennis door Meltons bandieten. Bevrijd de opgesloten dorpsbewoners en verken de bergpas.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'nalgu_mokashi', 'robert_weller'],
      timeOfDay: 21.0,
      weather: 'clear',
      startPos: { x: -75, z: 145 },
      rewards: { money: 140, honor: 22 },
      stages: [
        stage(
          'b10_m03_s1',
          'investigate',
          'Geschonden Altaar',
          'Inspecteer de binnenzijde en het voorplein van de Missiekerk van Sonora.',
          lmPos('sonora_mission', 0, 0),
          { clueText: 'De kerk is geplunderd door Harry Meltons mannen — de priester en landverhuizers zitten vast!' }
        ),
        stage(
          'b10_m03_s2',
          'combat',
          'Plunderaars Bestraffen',
          'Verdrijf de gewetenloze bandieten die zich nog in het dorp ophouden.',
          lmPos('sonora_mission', -18, 8),
          { enemyGroup: enemies('Kerkplunderaars', 'melton_guard', 5) }
        ),
        stage(
          'b10_m03_s3',
          'dialogue',
          'De Geheime Toegang',
          'Een bevrijde arbeider vertelt over een smalle achterpad de Rotsvesting in.',
          lmPos('sonora_mission', -14, 12),
          {
            dialogueLines: [
              line(
                'Oude Landverhuizer',
                'Achter de kwikzilvermijn loopt een oud waterkanaal omhoog rechtstreeks naar de binnenplaats van Almaden Alto!',
                'Overlevende',
                '#d9ccb2'
              ),
            ],
          }
        ),
        stage(
          'b10_m03_s4',
          'stealth_eavesdrop',
          'Nachtelijke Verkenning bij de Mijnen',
          'Sluip [C] langs de schijnwerpers en wachtvuren bij de kwikzilvermijnen.',
          lmPos('quicksilver_mines', 12, -16),
          { stealthRequired: true }
        ),
      ],
    },
    {
      id: 'b10_m04_infiltratie_almaden',
      bookId: 10,
      missionNumber: 49,
      bookMissionIndex: 4,
      title: 'Infiltratie van de Almaden Alto',
      subtitle: 'Bevrijding uit de kwikzilvermijnen',
      summary:
        'Dring in het holst van de nacht de kwikzilvermijnen en voorposten van de Rotsvesting binnen en bevrijd de gevangenen.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'nalgu_mokashi'],
      timeOfDay: 2.5,
      weather: 'clear',
      startPos: { x: 205, z: -20 },
      rewards: { money: 165, honor: 24 },
      stages: [
        stage(
          'b10_m04_s1',
          'stealth_eavesdrop',
          'Het Waterkanaal',
          'Sluip [C] tussen de mijnschachten naar de poort van de Rotsvesting.',
          lmPos('quicksilver_mines', 8, -22),
          { stealthRequired: true }
        ),
        stage(
          'b10_m04_s2',
          'disarm_deadeye',
          'Wachtposten bij de Poort',
          'Ontwapen de bewakers stil en snel met Scherpschutterblik [R].',
          lmPos('quicksilver_mines', 2, -2),
          { enemyGroup: enemies('Mijnwachters', 'melton_guard', 5, { nonLethalBonus: true }) }
        ),
        stage(
          'b10_m04_s3',
          'travel',
          'De Steile Beklimming',
          'Klim omhoog naar het terras aan de voet van de Rotsvesting Almaden Alto.',
          lmPos('felsenburg', -22, 35)
        ),
        stage(
          'b10_m04_s4',
          'dialogue',
          'Teken voor de Aanval',
          'Winnetou geeft het fluitsignaal aan de Mimbrenjo\'s.',
          lmPos('felsenburg', -18, 28),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De landverhuizers zijn uit de mijnen gehaald. Nu valt de Rotsvesting zelf!',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b10_m05_val_rotsvesting',
      bookId: 10,
      missionNumber: 50,
      bookMissionIndex: 5,
      title: 'Val van de Rotsvesting',
      subtitle: 'Grote bestorming met de Mimbrenjo\'s',
      summary:
        'Storm samen met Winnetou, Robert Weller en de Mimbrenjo\'s de muren van de Rotsvesting. Harry Melton weet op het nippertje richting de kust te vluchten — opmaat naar Tunis!',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'nalgu_mokashi', 'robert_weller'],
      timeOfDay: 6.5,
      weather: 'clear',
      startPos: { x: 245, z: -155 },
      rewards: { money: 210, honor: 26, codexIds: ['codex_rotsvesting'] },
      stages: [
        stage(
          'b10_m05_s1',
          'combat',
          'Bestorming van de Binnenplaats',
          'Breek door Harry Meltons belangrijkste verdedigingslinie!',
          lmPos('felsenburg', 0, 10),
          { enemyGroup: enemies('Garnizoen van Almaden Alto', 'melton_guard', 6) }
        ),
        stage(
          'b10_m05_s2',
          'duel',
          'Confrontatie met Harry Melton',
          'Drijf Harry Melton en zijn lijfwachten in het nauw op de bovenste muur.',
          lmPos('felsenburg', 0, -6),
          {
            enemyGroup: enemies('Harry Melton & Garde', 'melton_guard', 4, {
              bossName: 'Harry Melton',
              bossCharacterId: 'harry_melton',
            }),
          }
        ),
        stage(
          'b10_m05_s3',
          'investigate',
          'Scheepsticket naar Tunis',
          'Doorzoek het kantoor van de vestingcommandant nadat Melton door een geheime gang ontsnapt.',
          lmPos('felsenburg', 8, -10),
          { clueText: 'Harry Melton en zijn broer Thomas vluchten per schip overzee naar Tunis (Noord-Afrika)!' }
        ),
        stage(
          'b10_m05_s4',
          'dialogue',
          'Overzee naar de Sahara',
          'Winnetou besluit iets ongehoords: hij reist met Old Shatterhand mee over zee!',
          lmPos('felsenburg', 0, 0),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Waarheen mijn broeder Schar-lih gaat, daar gaat Winnetou mee — zelfs over het grote zoute water naar het land van de woestijnruiters!',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Dan naar Tunis, broeder! De Meltons ontsnappen niet aan hun vonnis.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b10_m06_almaden_mijn',
      bookId: 10,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Het Geheim van Almaden Alto',
      subtitle: 'De kwikzilvermijn en de zonen der Mimbrenjo\'s',
      summary:
        'Na de val van de Rotsvesting onderzoek je de beruchte kwikzilvermijnen van Sonora en bevrijd je de laatste gegijzelde mijnwerkers uit Harry Meltons schuilplaats.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 18.0,
      weather: 'dust_storm',
      startPos: { x: 145, z: 50 },
      rewards: { money: 160, honor: 22 },
      stages: [
        stage('b10_m06_s1', 'travel', 'Naar de Kwikzilvermijnen', 'Rijd de steile kloof in richting Almaden Alto.', lmPos('quicksilver_mines', -14, 16)),
        stage('b10_m06_s2', 'stealth_eavesdrop', 'Bewakers bij de Schacht', 'Hurk [C] en beluister hoeveel bewakers Harry Melton achterliet.', lmPos('quicksilver_mines', 8, 12), { stealthRequired: true }),
        stage('b10_m06_s3', 'investigate', 'Sporen van de Gevangenen', 'Vind de ketens en notities in het mijnkantoor.', lmPos('quicksilver_mines', 12, -8), { clueText: 'De Mimbrenjo-krijgers en emigranten zitten in de oostelijke galerij!' }),
        stage('b10_m06_s4', 'combat', 'Bevrijding van de Mijn', 'Drijf Meltons huurlingen terug en open de schacht.', lmPos('quicksilver_mines', 0, -4), { enemyGroup: enemies('Meltons Bewakers', 'melton_guard', 5) }),
        stage('b10_m06_s5', 'dialogue', 'Harry Meltons Vlucht', 'De mijnwerkers zijn vrij — maar Harry Melton ontsnapt richting de kust.', lmPos('sonora_mission', 12, -8), {
          dialogueLines: [
            line('Winnetou', 'Zelfs over de grote zee ontsnappen de Meltons niet aan hun straf, Schar-lih!', 'Groot Opperhoofd', '#c93a32'),
          ],
        }),
      ],
    },
  ],
};

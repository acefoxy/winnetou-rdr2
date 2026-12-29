import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_08_GOUDZOEKERS: BookDef = {
  id: 8,
  number: 8,
  title: 'Winnetou en de goudzoekers',
  originalTitle: 'Weihnacht!',
  subtitle: 'Het goud van Winnetou & Kerstnacht bij Prayer Rock',
  summary:
    'In de besneeuwde Rocky Mountains herenigt Old Shatterhand zich met zijn jeugdvriend Carpio en het gezin Hiller. Samen met Hermann Rost, Amos Sannel, Welly, Watter, Lachner en Emil Reiter nemen ze het op tegen goudzoekers Corner, Frank Sheppard en Eggly — en vieren zij de ontroerende kerstnacht bij Prayer Rock.',
  primaryRegion: 'rockies',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'carpio',
    'hiller',
    'corner',
    'yakoni_topa',
  ],
  sideQuest: {
    id: 'sq_b08_winter_hunt',
    bookId: 8,
    title: 'Winterproviand voor de Reizigers',
    region: 'rockies',
    landmarkId: 'prayer_rock',
    description: 'Jaag op wild rond de dennenhellingen zodat de reizigers de ijzige kerstnacht doorkomen.',
    type: 'hunt',
    rewardMoney: 110,
    rewardHonor: 18,
  },
  missions: [
    {
      id: 'b08_m01_carpio',
      bookId: 8,
      missionNumber: 36,
      bookMissionIndex: 1,
      title: 'Carpio & de Reizigers naar het Westen',
      subtitle: 'Hereniging met jeugdvriend Carpio & familie Hiller',
      summary:
        'Bij Jefferson City Bergpost ontmoet je je dierbare jeugdvriend Carpio en het gezin Hiller, die naar de vermiste vader Hiller zoeken.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'carpio'],
      timeOfDay: 11.5,
      weather: 'snowstorm',
      startPos: { x: 18, z: 245 },
      rewards: { money: 105, honor: 16 },
      stages: [
        stage(
          'b08_m01_s1',
          'travel',
          'De Reizigers in de Sneeuw',
          'Spreek met Carpio en de familie Hiller bij Jefferson Post.',
          lmPos('jefferson_post', 10, 6)
        ),
        stage(
          'b08_m01_s2',
          'dialogue',
          'Herinnering aan de Jeugd',
          'Carpio is verzwakt door de kou, maar zijn vriendschap is onverminderd sterk.',
          lmPos('jefferson_post', 8, 2),
          {
            dialogueLines: [
              line(
                'Carpio',
                'Charley! Wat een wonder om jou hier terug te zien. Ik wil één keer in mijn leven een echt kerstfeest in het vrije westen meemaken...',
                'Jeugdvriend',
                '#b8a991'
              ),
              line(
                'Old Shatterhand',
                'Ik zorg ervoor dat jullie veilig blijven, Carpio — en we vinden vader Hiller voordat het Kerstmis is.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b08_m01_s3',
          'investigate',
          'Spoor van Corner, Sheppard & Eggly',
          'Doorzoek het wagenkamp naar berichten over de goudzoekers.',
          lmPos('jefferson_post', 28, -22),
          { clueText: 'Corner, Frank Sheppard en Eggly hebben vader Hiller gedwongen om de goudader aan te wijzen!' }
        ),
        stage(
          'b08_m01_s4',
          'combat',
          'Overvallers bij de Pas',
          'Sla een paar handlangers van Eggly terug die de voorraden willen stelen.',
          lmPos('jefferson_post', 42, -32),
          { enemyGroup: enemies('Bende van Eggly', 'bandit', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b08_m02_sporen_sneeuw',
      bookId: 8,
      missionNumber: 37,
      bookMissionIndex: 2,
      title: 'Sporen in de Sneeuw',
      subtitle: 'Hermann Rost, Amos Sannel, Welly, Watter, Lachner & Emil Reiter',
      summary:
        'Samen met de vastberaden westmannen en reizigers Hermann Rost, Amos Sannel, Welly, Watter, Lachner en Emil Reiter volg je het besneeuwde spoor de bergen in.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'carpio'],
      timeOfDay: 14.0,
      weather: 'snowstorm',
      startPos: { x: 85, z: 185 },
      rewards: { money: 120, honor: 18 },
      stages: [
        stage(
          'b08_m02_s1',
          'track',
          'Voetsporen in de Sneeuwstorm',
          'Gebruik Spoorzoekersblik [G] om het snel verwaaiende spoor van Hiller en de goudzoekers te volgen.',
          { x: 115, z: 90 },
          { trackStart: { x: 90, z: 165 } }
        ),
        stage(
          'b08_m02_s2',
          'dialogue',
          'Hulp van de Bergmannen',
          'Hermann Rost en Amos Sannel brengen berichten van Welly, Watter, Lachner en Emil Reiter.',
          { x: 115, z: 90 },
          {
            dialogueLines: [
              line(
                'Hermann Rost',
                'Amos Sannel, Welly, Watter, Lachner en Emil Reiter wachten achter de pas. Maar pas op: Crow-krijgers onder Yakoni-topa bewaken de kloof!',
                'Duitse Reiziger',
                '#a6967c'
              ),
              line(
                'Winnetou',
                'Laat Winnetou met Yakoni-topa spreken. De rode mannen zijn onze vrienden als we met open hart komen.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b08_m02_s3',
          'hunt',
          'Vlees voor het Kampvuur',
          'Jaag op een eland/hert in de sneeuw om iedereen warm en sterk te houden.',
          { x: 180, z: 185 },
          { wildlifeType: 'deer', count: 1, radius: 50 }
        ),
        stage(
          'b08_m02_s4',
          'travel',
          'Op weg naar het Crow-gebied',
          'Trek oostwaarts langs de besneeuwde bergwanden.',
          { x: 130, z: -20 }
        ),
      ],
    },
    {
      id: 'b08_m03_crow_krijgers',
      bookId: 8,
      missionNumber: 38,
      bookMissionIndex: 3,
      title: 'De Crow-krijgers & Yakoni-topa',
      subtitle: 'Diplomatie bij Avaht-niah en Peteh',
      summary:
        'Voorkom een bloedige stammenoorlog met Yakoni-topa, Avaht-niah en Peteh zodat de weg naar het goudzoekerskamp open ligt.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou'],
      timeOfDay: 16.0,
      weather: 'clear',
      startPos: { x: 120, z: -25 },
      rewards: { money: 130, honor: 22 },
      stages: [
        stage(
          'b08_m03_s1',
          'stealth_eavesdrop',
          'Het Kamp van Yakoni-topa',
          'Nader voorzichtig [C] om te zien of de Crows vredesgezind zijn.',
          { x: 55, z: -70 },
          { stealthRequired: true }
        ),
        stage(
          'b08_m03_s2',
          'dialogue',
          'Raad met Yakoni-topa, Avaht-niah & Peteh',
          'Winnetou en Old Shatterhand bemiddelen voor vrede.',
          { x: 50, z: -75 },
          {
            dialogueLines: [
              line(
                'Yakoni-topa',
                'De goudzoekers schenden onze jachtvelden. Waarom zouden wij de blanken sparen?',
                'Crow-aanvoerder',
                '#c94c2c'
              ),
              line(
                'Winnetou',
                'Omdat Avaht-niah en Peteh weten dat Corner onze gemeenschappelijke vijand is. Laat Old Shatterhand de misdadigers straffen.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b08_m03_s3',
          'disarm_deadeye',
          'Goudzoekers-spionnen',
          'Ontwapen de verkenners van Frank Sheppard die de Crows bespioneren.',
          { x: 10, z: -115 },
          { enemyGroup: enemies('Verkenners van Sheppard', 'bandit', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b08_m03_s4',
          'travel',
          'Doorgang naar het Goudzoekerskamp',
          'Trek op richting de verborgen goudader.',
          lmPos('goldseekers_camp', 35, 28)
        ),
      ],
    },
    {
      id: 'b08_m04_goud_winnetou',
      bookId: 8,
      missionNumber: 39,
      bookMissionIndex: 4,
      title: 'Het Goud van Winnetou',
      subtitle: 'Bevrijding van vader Hiller',
      summary:
        'Corner, Frank Sheppard en Eggly hebben een geheime goudader van de Apachen ontdekt en gijzelen vader Hiller. Bevrijd hem in een felle strijd in het ijzige kamp.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'carpio'],
      timeOfDay: 13.0,
      weather: 'clear',
      startPos: { x: -18, z: -135 },
      rewards: { money: 165, honor: 22 },
      stages: [
        stage(
          'b08_m04_s1',
          'travel',
          'Overval op het Delverskamp',
          'Nader het ruwe houten kamp van de goudzoekers.',
          lmPos('goldseekers_camp', 0, 12)
        ),
        stage(
          'b08_m04_s2',
          'combat',
          'Strijd om de Goudader',
          'Versla de bewakers van Corner en Frank Sheppard!',
          lmPos('goldseekers_camp', 0, 0),
          { enemyGroup: enemies('Corner\'s Goudzoekers', 'bandit', 6, { bossName: 'Frank Sheppard' }) }
        ),
        stage(
          'b08_m04_s3',
          'dialogue',
          'Vader Hiller Bevrijd',
          'De vermiste vader valt zijn redders dankbaar in de armen.',
          lmPos('goldseekers_camp', -8, -4),
          {
            dialogueLines: [
              line(
                'Hermann Hiller',
                'God zij dank! Ik dacht dat ik mijn vrouw en dochter nooit meer zou terugzien. Snel — naar Prayer Rock voordat de sneeuwstorm opnieuw losbreekt!',
                'Vader',
                '#a6967c'
              ),
            ],
          }
        ),
        stage(
          'b08_m04_s4',
          'mounted_chase',
          'Vlucht naar Prayer Rock',
          'Breng vader Hiller door de opstekende sneeuwstorm naar de veilige kerstgrot bij Prayer Rock!',
          lmPos('prayer_rock', -25, 10)
        ),
      ],
    },
    {
      id: 'b08_m05_prayer_rock',
      bookId: 8,
      missionNumber: 40,
      bookMissionIndex: 5,
      title: 'Kerstmis bij Prayer Rock',
      subtitle: 'De kerstnacht, het kerstlied & de eindstrijd',
      summary:
        'Corner en zijn laatste bende belegeren de grot bij Prayer Rock op kerstavond. Wanneer het ontroerende kerstlied door de sneeuw weerklinkt, verstomt het geweld — gevolgd door de laatste afrekening en Carpio\'s vredig afscheid.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'carpio'],
      timeOfDay: 23.0,
      weather: 'snowstorm',
      startPos: { x: 185, z: 120 },
      rewards: { money: 200, honor: 30, codexIds: ['codex_prayer_rock'] },
      stages: [
        stage(
          'b08_m05_s1',
          'travel',
          'De Beschutte Kerstgrot',
          'Betreed de warme, door lantaarns verlichte grot onder Prayer Rock.',
          lmPos('prayer_rock', 0, 0),
          { setPiece: 'blizzard_prayer_rock' }
        ),
        stage(
          'b08_m05_s2',
          'cutscene',
          'Stille Nacht in de Rockies',
          'Terwijl buiten de sneeuwstorm loeit, zingt Old Shatterhand het kerstlied voor Carpio en het gezin Hiller.',
          lmPos('prayer_rock', -2, -2),
          {
            setPiece: 'blizzard_prayer_rock',
            dialogueLines: [
              line(
                'Old Shatterhand',
                'Stille nacht, heilige nacht... Alles slaapt, eenzaam waakt... zelfs de wapens zwijgen vanavond onder Prayer Rock.',
                'Westman',
                '#d4a853'
              ),
              line(
                'Carpio',
                'Dank je, Charley... dit is het mooiste kerstfeest van mijn leven. Nu ben ik niet meer bang...',
                'Jeugdvriend',
                '#b8a991'
              ),
            ],
          }
        ),
        stage(
          'b08_m05_s3',
          'defend',
          'De Laatste Aanval van Corner',
          'Na het aanbreken van de dag drijf je Corner en Eggly voorgoed van de helling!',
          lmPos('prayer_rock', 12, 16),
          {
            enemyGroup: enemies('Corner & Eggly', 'bandit', 5, {
              bossName: 'Corner',
              bossCharacterId: 'corner',
            }),
            setPiece: 'blizzard_prayer_rock',
          }
        ),
        stage(
          'b08_m05_s4',
          'dialogue',
          'Vrede op Aarde',
          'De familie Hiller is herenigd; Winnetou staat zwijgend naast het met sneeuw bedekte graf van Carpio.',
          lmPos('prayer_rock', -4, 6),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De geest van jouw vriend is thuis bij de Grote Geest, Schar-lih. Laat ons verder gaan met vrede in ons hart.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b08_m06_sneeuwstorm_pas',
      bookId: 8,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Overleven in de Sneeuwstorm',
      subtitle: 'Hulp aan de verdwaalde goudzoekers rond Prayer Rock',
      summary:
        'Na het ontroerende kerstfeest bij Prayer Rock steekt een bittere sneeuwstorm op. Samen met Carpio en Winnetou spoor je verdwaalde goudzoekers op en jaag je op vlees.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'carpio'],
      timeOfDay: 14.5,
      weather: 'snowstorm',
      startPos: { x: 185, z: 95 },
      rewards: { money: 145, honor: 24 },
      stages: [
        stage('b08_m06_s1', 'track', 'Sporen in de Diepe Sneeuw', 'Activeer Spoorzoekersblik [G] om de verdwaalde migranten terug te vinden.', lmPos('goldseekers_camp', 35, 35), { trackStart: { x: 175, z: 80 } }),
        stage('b08_m06_s2', 'hunt', 'Winterjacht voor het Kamp', 'Jaag op 1 wapiti-hert in de sneeuw om de hongerige reizigers te voeden.', lmPos('goldseekers_camp', 22, 18), { wildlifeType: 'deer', count: 1, radius: 44 }),
        stage('b08_m06_s3', 'investigate', 'Gebroken Slee bij de Gletsjer', 'Onderzoek de achtergelaten bagage.', lmPos('goldseekers_camp', 10, 8), { clueText: 'De gouddieven hebben hun eigen makkers in de kou achtergelaten!' }),
        stage('b08_m06_s4', 'combat', 'Wolven & Plunderaars', 'Bescherm de achtergebleven familie tegen hebzuchtige goudzoekers.', lmPos('goldseekers_camp', -8, -6), { enemyGroup: enemies('Goud-plunderaars', 'bandit', 4, { nonLethalBonus: true }) }),
        stage('b08_m06_s5', 'dialogue', 'Terug naar Prayer Rock', 'Vrede en naastenliefde overwinnen de bitterste winter.', lmPos('prayer_rock', 0, 10), {
          dialogueLines: [
            line('Winnetou', 'Het goud in de bergen is koud, Schar-lih — een goed hart verwarmt beter dan duizend kampvuren.', 'Groot Opperhoofd', '#c93a32'),
          ],
        }),
      ],
    },
  ],
};

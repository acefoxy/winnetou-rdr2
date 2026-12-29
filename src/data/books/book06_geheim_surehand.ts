import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_06_GEHEIM_SUREHAND: BookDef = {
  id: 6,
  number: 6,
  title: 'Het geheim van Old Surehand',
  originalTitle: 'Old Surehand II',
  subtitle: 'Afrekening aan de Duivelskop & Old Wabbles dood',
  summary:
    'Met Old Surehand, Apanatschka, Dick Hammerdull en Pitt Holbers trek je naar de grimmige Duivelskop in het Rotsgebergte. Daar valt het doek voor Dan Etters, sterft Old Wabble verzoend, en ontsluiert de blanke medicijnman Kolma Puschi het grote familiegeheim.',
  primaryRegion: 'rockies',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'old_surehand',
    'apanatschka',
    'dick_hammerdull',
    'pitt_holbers',
    'kolma_puschi',
    'old_wabble',
    'dan_etters',
  ],
  sideQuest: {
    id: 'sq_b06_rockies_grizzly',
    bookId: 6,
    title: 'De Grizzly van de Duivelskop',
    region: 'rockies',
    landmarkId: 'devils_head',
    description: 'Schakel een enorme grizzlybeer uit die de bergpas nabij de Duivelskop onveilig maakt.',
    type: 'hunt',
    rewardMoney: 115,
    rewardHonor: 14,
  },
  missions: [
    {
      id: 'b06_m01_hammerdull_holbers',
      bookId: 6,
      missionNumber: 26,
      bookMissionIndex: 1,
      title: 'Dick Hammerdull & Pitt Holbers',
      subtitle: 'Hulp aan de voet van de Rockies',
      summary:
        'Bij Jefferson City Bergpost ontmoet je het legendarische duo Dick Hammerdull en Pitt Holbers, die belangrijke aanwijzingen hebben over Kolma Puschi en Dan Etters.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['old_surehand', 'apanatschka', 'dick_hammerdull', 'pitt_holbers'],
      timeOfDay: 10.0,
      weather: 'clear',
      startPos: { x: -20, z: 245 },
      rewards: { money: 100, honor: 14 },
      stages: [
        stage(
          'b06_m01_s1',
          'travel',
          'Aankomst in Jefferson Post',
          'Ontmoet Dick Hammerdull en Pitt Holbers bij de handelspost.',
          lmPos('jefferson_post', -10, 0)
        ),
        stage(
          'b06_m01_s2',
          'dialogue',
          'Twee Oude Bekenden',
          'Hammerdull en Holbers vertellen over de geheimzinnige Kolma Puschi.',
          lmPos('jefferson_post', -12, -4),
          {
            dialogueLines: [
              line(
                'Dick Hammerdull',
                'Wel verdraaid, Pitt! Als dat niet Old Shatterhand is! Die kerel Old Wabble zwerft hierboven rond met Dan Etters.',
                'Westman',
                '#b3884d'
              ),
              line(
                'Pitt Holbers',
                'En die oude vrouw, Kolma Puschi — de blanke medicijnman — vroeg specifiek naar Old Surehand!',
                'Westman',
                '#8c6e46'
              ),
            ],
          }
        ),
        stage(
          'b06_m01_s3',
          'combat',
          'Bandieten bij de Bergwinkel',
          'Sla een groep handlangers van Etters terug die de bergpost binnendringen.',
          lmPos('jefferson_post', 24, -18),
          { enemyGroup: enemies('Etters\' Ruiters', 'bandit', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b06_m01_s4',
          'track',
          'Spoor naar de Pas',
          'Volg het spoor westwaarts de hoge naaldbossen in.',
          { x: -115, z: 140 },
          { trackStart: { x: -30, z: 215 } }
        ),
      ],
    },
    {
      id: 'b06_m02_blanke_medicijnman',
      bookId: 6,
      missionNumber: 27,
      bookMissionIndex: 2,
      title: 'De Blanke Medicijnman',
      subtitle: 'Ontmoeting met Kolma Puschi',
      summary:
        'Hoog in de dennenbossen vind je de wijze Kolma Puschi, die Old Surehand diep raakt voordat ze waarschuwt voor een hinderlaag bij de Duivelskop.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka', 'kolma_puschi'],
      timeOfDay: 15.0,
      weather: 'rain',
      startPos: { x: -150, z: 95 },
      rewards: { money: 120, honor: 18 },
      stages: [
        stage(
          'b06_m02_s1',
          'travel',
          'De Schuilplaats in het Woud',
          'Bereik de hut van Kolma Puschi op de berghelling.',
          { x: -175, z: 45 }
        ),
        stage(
          'b06_m02_s2',
          'dialogue',
          'Fluisteringen uit het Verleden',
          'Kolma Puschi kijkt Old Surehand en Apanatschka doordringend aan.',
          { x: -175, z: 45 },
          {
            dialogueLines: [
              line(
                'Kolma Puschi',
                'De schuld van Dan Etters weegt zwaar, zonen. Wanneer de Duivelskop spreekt, zal jullie bloedband voor iedereen duidelijk worden.',
                'De Blanke Medicijnman',
                '#c9b48d'
              ),
              line(
                'Old Surehand',
                'Wie bent u toch... mijn hart herkent uw stem uit een droom die ik al jaren meedraag.',
                'Westman',
                '#d1a447'
              ),
            ],
          }
        ),
        stage(
          'b06_m02_s3',
          'stealth_eavesdrop',
          'Spoor langs de Klip',
          'Sluip [C] langs de vijandelijke uitkijkpost om hun posities op de Duivelskop te verkennen.',
          lmPos('devils_head', 65, 50),
          { stealthRequired: true }
        ),
        stage(
          'b06_m02_s4',
          'disarm_deadeye',
          'Uitkijkposten Ontwapenen',
          'Schakel de uitkijkposten stil uit met Scherpschutterblik [R].',
          lmPos('devils_head', 60, 46),
          { enemyGroup: enemies('Bende van Etters', 'bandit', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b06_m03_op_weg_duivelskop',
      bookId: 6,
      missionNumber: 28,
      bookMissionIndex: 3,
      title: 'Op weg naar de Duivelskop',
      subtitle: 'Hinderlagen op de besneeuwde pas',
      summary:
        'Beklim de gevaarlijke bergpas richting de tweegehorende rotsformatie De Duivelskop, door weer en wind en zware beschietingen.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka', 'dick_hammerdull', 'pitt_holbers'],
      timeOfDay: 17.5,
      weather: 'snowstorm',
      startPos: { x: -185, z: 20 },
      rewards: { money: 135, honor: 18, codexIds: ['codex_duivelskop'] },
      stages: [
        stage(
          'b06_m03_s1',
          'travel',
          'De Besneeuwde Bergpas',
          'Rijd stapvoets langs de rotshelling richting de Duivelskop.',
          lmPos('devils_head', 28, 34)
        ),
        stage(
          'b06_m03_s2',
          'combat',
          'Beschieting vanaf de Kliffen',
          'Sla de eerste verdedigingslinie van Dan Etters terug.',
          lmPos('devils_head', 18, 22),
          { enemyGroup: enemies('Vogelvrije Schutters', 'bandit', 5) }
        ),
        stage(
          'b06_m03_s3',
          'investigate',
          'Kruitspoor aan de Rotswand',
          'Controleer de rotsingang naar de top van de Duivelskop.',
          lmPos('devils_head', 8, 10),
          { clueText: 'Dan Etters en Old Wabble hebben zich verschanst tussen de twee rotshoorns!' }
        ),
        stage(
          'b06_m03_s4',
          'defend',
          'Nachtelijke Stormaanval',
          'Houd stand tot Winnetou en Old Surehand de achterzijde omsingelen.',
          lmPos('devils_head', 10, 12),
          { enemyGroup: enemies('Comanche-huurlingen', 'comanche', 5) }
        ),
      ],
    },
    {
      id: 'b06_m04_afrekening_duivelskop',
      bookId: 6,
      missionNumber: 29,
      bookMissionIndex: 4,
      title: 'Afrekening aan de Duivelskop',
      subtitle: 'Gevangenneming van Etters & Old Wabbles dood',
      summary:
        'De grote belegering bij de Duivelskop. Dan Etters wordt voorgoed verslagen en de oude cowboykoning Old Wabble sterft na een ontroerende laatste verzoening.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka', 'dick_hammerdull', 'pitt_holbers'],
      timeOfDay: 7.0,
      weather: 'clear',
      startPos: { x: -215, z: -25 },
      rewards: { money: 170, honor: 24 },
      stages: [
        stage(
          'b06_m04_s1',
          'combat',
          'Bestorming van de Rotshoorns',
          'Bestorm de top van de Duivelskop en versla Dan Etters en zijn laatste getrouwen!',
          lmPos('devils_head', 0, 0),
          {
            enemyGroup: enemies('Dan Etters & Lijfwachten', 'bandit', 6, {
              bossName: 'Dan Etters',
              bossCharacterId: 'dan_etters',
            }),
          }
        ),
        stage(
          'b06_m04_s2',
          'cutscene',
          'Old Wabbles Laatste Uur',
          'Zwaargewond en berouwvol spreekt de oude cowboykoning voor het laatst met Old Shatterhand.',
          lmPos('devils_head', -6, -4),
          {
            dialogueLines: [
              line(
                'Old Wabble',
                'Mijn trots was mijn ondergang, Old Shatterhand... Zeg me dat de Heer een ouwe zondaar zoals ik kan vergeven.',
                'Cowboykoning',
                '#9c7850',
                [
                  {
                    label: 'Hem vergeving en vrede toezeggen (+Eer)',
                    honorDelta: 12,
                    response: 'Dank je, Old Shatterhand... ik sterf in vrede...',
                    responseSpeaker: 'Old Wabble',
                  },
                  {
                    label: 'In stilte naast hem bidden (+Eer)',
                    honorDelta: 10,
                    response: 'Zijn hand ontspant in de stilte van het Rotsgebergte.',
                    responseSpeaker: 'Verteller',
                  },
                ]
              ),
            ],
          }
        ),
        stage(
          'b06_m04_s3',
          'dialogue',
          'Etters in Boeien',
          'Dick Hammerdull en Pitt Holbers binden Dan Etters stevig vast.',
          lmPos('devils_head', 4, -6),
          {
            dialogueLines: [
              line(
                'Dick Hammerdull',
                'Die loopt nergens meer heen, Old Surehand! Het recht heeft eindelijk gezegevierd.',
                'Westman',
                '#b3884d'
              ),
            ],
          }
        ),
        stage(
          'b06_m04_s4',
          'travel',
          'Naar de Vlakte voor het Vonnis',
          'Begeleid het gezelschap omlaag naar de open bergweide waar Kolma Puschi wacht.',
          lmPos('devils_head', 48, 38)
        ),
      ],
    },
    {
      id: 'b06_m05_geheim_ontsluierd',
      bookId: 6,
      missionNumber: 30,
      bookMissionIndex: 5,
      title: 'Het Geheim Ontsluierd',
      subtitle: 'Moeder en broers verenigd',
      summary:
        'Kolma Puschi onthult eindelijk de volledige waarheid: zij is de moeder van zowel Old Surehand als Apanatschka!',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka', 'dick_hammerdull', 'pitt_holbers'],
      timeOfDay: 18.0,
      weather: 'clear',
      startPos: { x: -195, z: -20 },
      rewards: { money: 190, honor: 26 },
      stages: [
        stage(
          'b06_m05_s1',
          'travel',
          'De Vergaderplaats',
          'Kom samen aan de voet van de Duivelskop bij ondergaande zon.',
          lmPos('devils_head', 38, 22)
        ),
        stage(
          'b06_m05_s2',
          'dialogue',
          'De Grote Onthulling',
          'Kolma Puschi spreekt de verlossende woorden.',
          lmPos('devils_head', 36, 20),
          {
            dialogueLines: [
              line(
                'Kolma Puschi',
                'Mijn lieve zonen... Old Surehand en Apanatschka zijn kinderen uit dezelfde schoot. De duistere jaren zijn voorbij.',
                'Moeder',
                '#c9b48d'
              ),
              line(
                'Old Surehand',
                'Moeder... broer! Nu heb ik eindelijk alles terug waar ik naar verlangde.',
                'Westman',
                '#d1a447'
              ),
              line(
                'Apanatschka',
                'Vrede tussen de Comanches en onze blanke broeders zal de mooiste erfenis van vandaag zijn.',
                'Comanche-aanvoerder',
                '#3b8c80'
              ),
            ],
          }
        ),
        stage(
          'b06_m05_s3',
          'hunt',
          'Feestmaal in het Kamp',
          'Breng vers wild mee terug voor het verzoeningsmaal in het bergkamp.',
          { x: -120, z: 25 },
          { wildlifeType: 'deer', count: 1, radius: 55 }
        ),
        stage(
          'b06_m05_s4',
          'cutscene',
          'Vrede over het Rotsgebergte',
          'Bij het kampvuur bezegelen alle vrienden de vrede in de Rockies.',
          lmPos('jefferson_post', 0, 8),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Laten we rusten, broeder. In het oosten wacht een schip op de Arkansas — de Dogfish...',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b06_m06_kolma_puschi',
      bookId: 6,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Het Geheim van Kolma Puschi',
      subtitle: 'Apanatschka, Dick Hammerdull & Pitt Holbers in de Rockies',
      summary:
        'Na de onthulling aan de Duivelskop verzamelen Old Surehand, Apanatschka, Dick Hammerdull en Pitt Holbers zich voor de verzoening rond het geheime verleden van Kolma Puschi.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'dick_hammerdull', 'pitt_holbers'],
      timeOfDay: 16.5,
      weather: 'clear',
      startPos: { x: -200, z: -20 },
      rewards: { money: 155, honor: 22 },
      stages: [
        stage('b06_m06_s1', 'travel', 'Afdaling van de Duivelskop', 'Trek met Old Surehand langs de hellingen van de Duivelskop naar de bergvallei.', lmPos('devils_head', 42, 34)),
        stage('b06_m06_s2', 'investigate', 'Sporen van Old Wabbles Kamp', 'Doorzoek de verlaten tent op brieven en dagboekpagina\'s.', lmPos('devils_head', 55, 22), { clueText: 'Een vergeelde brief bevestigt eindelijk Old Surehands ware afkomst!' }),
        stage('b06_m06_s3', 'track', 'Naar de Comanche-wachters', 'Volg het spoor langs de rotsrichel om een hinderlaag te voorkomen.', lmPos('jefferson_post', -36, -42), { trackStart: { x: -185, z: -38 } }),
        stage('b06_m06_s4', 'duel', 'Afrekening met de Laatste Schurk', 'Ontwapen de huurling die de brieven wil stelen.', lmPos('jefferson_post', -18, -28), { enemyGroup: enemies('Brievendieven', 'bandit', 4, { nonLethalBonus: true }) }),
        stage('b06_m06_s5', 'dialogue', 'Hereniging der Broeders', 'Dick Hammerdull en Pitt Holbers schieten in de lach terwijl de familie herenigd wordt.', lmPos('jefferson_post', 0, 8), {
          dialogueLines: [
            line('Dick Hammerdull', 'Hihaha! Nooit gedacht dat die stijfkoppige Old Surehand ooit zou glimlachen, Pitt!', 'Westman', '#9c6b4e'),
            line('Winnetou', 'De schaduw van het verleden is geweken. Vrede zij met alle stammen!', 'Groot Opperhoofd', '#c93a32'),
          ],
        }),
      ],
    },
  ],
};

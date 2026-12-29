import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_01_WINNETOU_1: BookDef = {
  id: 1,
  number: 1,
  title: 'Winnetou, het grote opperhoofd',
  originalTitle: 'Winnetou I',
  subtitle: 'Van Greenhorn tot bloedbroeder der Apachen',
  summary:
    'Charley arriveert als groentje in St. Louis, ontvangt bij geweermaker Mr. Henry de Berendoder en Henrystutzen, leert het Wilde Westen kennen via Sam Hawkens, Will Parker en Dick Stone, en vindt in Winnetou zijn bloedbroeder voor het leven — tot Santers verraad bij Nugget-tsil alles verandert.',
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
      title: 'De Greenhorn van St. Louis',
      subtitle: 'Mr. Henry, de Berendoder & de Henrystutzen',
      summary:
        'Je komt aan in het bruisende St. Louis. Bij Mr. Henry\'s geweersmederij test je de legendarische Berendoder en 25-schots Henrystutzen, en ontmoet je Sam Hawkens, Will Parker en Dick Stone.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 17.6,
      weather: 'clear',
      startPos: { x: -120, z: 404 },
      rewards: {
        money: 50,
        honor: 10,
        codexIds: ['codex_st_louis', 'codex_henrystutzen', 'codex_baerentoeter'],
        westmanTitle: 'Greenhorn',
      },
      stages: [
        stage(
          'b01_m01_s1',
          'travel',
          'Poort naar het Westen',
          'Loop of rijd door de stadspoort van St. Louis naar Mr. Henry\'s geweersmederij.',
          lmPos('st_louis', -6, -8),
          { radius: 16 }
        ),
        stage(
          'b01_m01_s2',
          'dialogue',
          'Mr. Henry\'s Smederij',
          'Spreek met geweermaker Mr. Henry over de Berendoder en Henrystutzen.',
          lmPos('st_louis', -10, -12),
          {
            dialogueLines: [
              line(
                'Mr. Henry',
                'Welkom in St. Louis, jonge landmeter! Een man die het Wilde Westen in trekt heeft wapens nodig die nooit falen. Deze zware dubbelloops noemt men de Berendoder — en deze repeteerbuks schiet vijfentwintig keer achter elkaar: mijn Henrystutzen.',
                'Geweermaker',
                '#d4a853'
              ),
              line(
                'Sam Hawkens',
                'Hihihi! Wat een échte Greenhorn, als ik me niet vergis! Die twee geweren zijn bijna zwaarder dan hijzelf, Will en Dick!',
                'Oude Westman',
                '#a38252',
                [
                  {
                    label: 'Beleefd blijven en luisteren naar Sam (+Eer)',
                    honorDelta: 8,
                    response: 'Ha! Een bescheiden Greenhorn. Dan maak ik een echte westman van je, Charley!',
                    responseSpeaker: 'Sam Hawkens',
                  },
                  {
                    label: 'Zelfverzekerd een schietproef aanbieden',
                    honorDelta: 4,
                    response: 'Kijk eens aan, lef heeft-ie! Laat dan maar eens zien of je recht kunt schieten.',
                    responseSpeaker: 'Sam Hawkens',
                  },
                ]
              ),
              line(
                'Will Parker',
                'Kom mee naar de schietbaan buiten de stad, Charley. Dan zien we of die Henrystutzen net zo goed is als Mr. Henry zegt.',
                'Westman',
                '#859472'
              ),
            ],
          }
        ),
        stage(
          'b01_m01_s3',
          'disarm_deadeye',
          'Eerste Schietproef',
          'Schakel de drie bandieten bij de rivierkade uit met Scherpschutterblik [R] of je vuistslag (ontwapenen = +Eer).',
          lmPos('st_louis', -55, -20),
          {
            enemyGroup: enemies('St. Louis Rivierdieven', 'bandit', 3, { nonLethalBonus: true }),
          }
        ),
        stage(
          'b01_m01_s4',
          'travel',
          'Opstijgen & Vertrek',
          'Fluit op Hatatitla [H], stijg op [E] en rijd met Sam Hawkens richting de open prairie.',
          lmPos('st_louis', 95, -55),
          { radius: 22 }
        ),
        stage(
          'b01_m01_s5',
          'dialogue',
          'Op weg naar het Spoorwegkamp',
          'Bespreek de route naar de Pacific Railroad met Sam Hawkens en Dick Stone.',
          lmPos('st_louis', 95, -55),
          {
            dialogueLines: [
              line(
                'Dick Stone',
                'Niet slecht geschoten voor iemand vers van het schip! Met dat oog word je misschien nog eens gevaarlijk.',
                'Westman',
                '#9c6b4e'
              ),
              line(
                'Sam Hawkens',
                'Op naar het Spoorwegkamp en de bizonvlakte. Blijf dicht bij mijn oude muilezel Mary, als ik me niet vergis!',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m02_grizzly',
      bookId: 1,
      missionNumber: 2,
      bookMissionIndex: 2,
      title: 'Bizonjacht & de Grizzlybeer',
      subtitle: 'De geboorte van Old Shatterhand',
      summary:
        'Op de grote prairie jaag je naast Sam Hawkens op bizons en neem je het in een bloedstollende confrontatie op tegen een woedende grizzlybeer.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 14.0,
      weather: 'clear',
      startPos: { x: 80, z: 240 },
      rewards: {
        money: 75,
        honor: 15,
        westmanTitle: 'Jonge Westman',
      },
      stages: [
        stage(
          'b01_m02_s1',
          'track',
          'Verse Bizonsporen',
          'Activeer Spoorzoekersblik [G] en volg het bizonspoor over de grasvlakte.',
          { x: 215, z: 270 },
          { trackStart: { x: 105, z: 245 }, radius: 22 }
        ),
        stage(
          'b01_m02_s2',
          'hunt',
          'De Bizonjacht',
          'Jaag op 2 bizons met de Berendoder of Henrystutzen om vlees voor het kamp te verzamelen.',
          { x: 235, z: 295 },
          { wildlifeType: 'bison', count: 2, radius: 42 }
        ),
        stage(
          'b01_m02_s3',
          'dialogue',
          'Kreet uit het Bos',
          'Een angstschreeuw klinkt vanaf de bosrand — Sam wordt aangevallen!',
          { x: 255, z: 245 },
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Donder en bliksem! Een grizzlybeer, zo groot als een saloon! Charley, pas op, als ik me niet vergis!',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Will Parker',
                'Gebruik de Berendoder op afstand of geef die kolos de volle laag!',
                'Westman',
                '#859472'
              ),
            ],
          }
        ),
        stage(
          'b01_m02_s4',
          'hunt',
          'De Grizzlybeer',
          'Schakel de aanstormende grizzlybeer uit om Sam Hawkens te redden.',
          { x: 275, z: 220 },
          { wildlifeType: 'grizzly', count: 1, radius: 38 }
        ),
        stage(
          'b01_m02_s5',
          'dialogue',
          'De Naam Old Shatterhand',
          'Terug in het kamp wordt je heldendaad gevierd.',
          lmPos('rail_camp', 18, 22),
          {
            dialogueLines: [
              line(
                'Sam Hawkens',
                'Wat een vuist en wat een geweer! Je slaat een kerel met één klap neer als een omgevelde eik. Vanaf vandaag noemen we je Old Shatterhand!',
                'Oude Westman',
                '#a38252'
              ),
              line(
                'Old Shatterhand',
                'Die naam is een eer, Sam — zolang ik mijn kracht gebruik om levens te sparen en niet te nemen.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b01_m03_klekih_petra',
      bookId: 1,
      missionNumber: 3,
      bookMissionIndex: 3,
      title: 'Klekih-petra en de Landmeters',
      subtitle: 'Rattlers verraad & de Kiowa-hinderlaag',
      summary:
        'Bij het spoorwegkamp botst de brute Rattler met Intschu-tschuna, Winnetou en hun blanke leraar Klekih-petra. Wanneer Rattler het dodelijke schot lost, breekt de oorlog uit.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 17.5,
      weather: 'dust_storm',
      startPos: { x: 135, z: 75 },
      rewards: {
        money: 90,
        honor: 18,
      },
      stages: [
        stage(
          'b01_m03_s1',
          'travel',
          'Terug naar de Spoorlijn',
          'Rijd naar het Pacific Railroad spoorwegkamp waar onrust is uitgebroken.',
          lmPos('rail_camp', 0, 0),
          { radius: 22 }
        ),
        stage(
          'b01_m03_s2',
          'dialogue',
          'Ontmoeting met Winnetou',
          'Intschu-tschuna, Winnetou en Klekih-petra eisen dat de landmeters het Apache-land verlaten.',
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
          'b01_m03_s3',
          'cutscene',
          'Klekih-petra\'s Offer',
          'Klekih-petra werpt zich voor Winnetou en wordt dodelijk getroffen door Rattler.',
          lmPos('rail_camp', -12, -8),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Klekih-petra... mijn vader, mijn leraar! Dit zal de blanke Rattler duur te staan komen.',
                'Mescalero-Apache',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Houd Rattler tegen en sla hem bewusteloos met je vuist — hij moet rekenschap afleggen!',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m03_s4',
          'duel',
          'Shatterhand-vuistslag tegen Rattler',
          'Geef Rattler en zijn dronken trawanten de volle laag (bij voorkeur met je vuistslag [Tab]!).',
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
          'b01_m03_s5',
          'combat',
          'Kiowa-hinderlaag van Tangua',
          'De Kiowa\'s van Tangua vallen het kamp aan — verdedig jezelf en trek terug naar het zuidwesten.',
          lmPos('kiowa_camp', 90, 20),
          {
            enemyGroup: enemies('Kiowa-krijgers', 'kiowa', 5, {
              bossName: 'Tangua',
              bossCharacterId: 'tangua',
            }),
          }
        ),
      ],
    },
    {
      id: 'b01_m04_bloedbroederschap',
      bookId: 1,
      missionNumber: 4,
      bookMissionIndex: 4,
      title: 'Gevangene van de Apachen',
      subtitle: 'Nscho-tschi, de ereproef & bloedbroederschap',
      summary:
        'In het Mescalero-pueblo verzorgt Nscho-tschi je wonden. Je staat in het water- en mesduel tegenover Intschu-tschuna en sluit daarna eeuwige bloedbroederschap met Winnetou.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: -40, z: 265 },
      rewards: {
        money: 120,
        honor: 25,
        codexIds: ['codex_winnetou', 'codex_apachen', 'codex_hatatitla_iltschi'],
        westmanTitle: 'Bloedbroeder van Winnetou',
      },
      stages: [
        stage(
          'b01_m04_s1',
          'travel',
          'Het Mescalero-Pueblo',
          'Betreed het imposante adobe-pueblo van de Mescalero-Apachen.',
          lmPos('mescalero_pueblo', 0, 8),
          { radius: 22 }
        ),
        stage(
          'b01_m04_s2',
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
                'De krijgsraad spreekt: de vreemdeling zwemt de rivier over. Als hij de oever levend bereikt tegen mijn mes, is hij vrij!',
                'Opperhoofd der Apachen',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b01_m04_s3',
          'duel',
          'De Eerproef met Intschu-tschuna',
          'Overwin het eervolle gevecht zonder Intschu-tschuna te doden — gebruik vuistslag of ontwapening!',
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
          'b01_m04_s4',
          'dialogue',
          'De Bloedbroederschap',
          'Door je genade sluit je voor eeuwig bloedbroederschap met Winnetou en ontvang je Hatatitla.',
          lmPos('mescalero_pueblo', 0, -10),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Vanaf vandaag zijn wij één hart en één ziel. Mijn broeder heet Schar-lih — en hij rijdt op Hatatitla, de tweeling van mijn eigen Iltschi.',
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
      ],
    },
    {
      id: 'b01_m05_nugget_tsil',
      bookId: 1,
      missionNumber: 5,
      bookMissionIndex: 5,
      title: 'Verraad bij Nugget-tsil',
      subtitle: 'Santers hinderlaag op de goudberg',
      summary:
        'Intschu-tschuna en Nscho-tschi trekken naar de geheime goudberg Nugget-tsil om haar opleiding in het oosten te betalen. De verrader Santer ligt in hinderlaag.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens'],
      timeOfDay: 18.2,
      weather: 'dust_storm',
      startPos: { x: -160, z: 30 },
      rewards: {
        money: 150,
        honor: 20,
        codexIds: ['codex_nugget_tsil'],
      },
      stages: [
        stage(
          'b01_m05_s1',
          'track',
          'Sporen richting de Goudberg',
          'Volg met Spoorzoekersblik [G] het spoor van Santers bende richting Nugget-tsil.',
          lmPos('nugget_tsil', 65, 65),
          { trackStart: { x: -175, z: 10 }, radius: 22 }
        ),
        stage(
          'b01_m05_s2',
          'travel',
          'Op naar Nugget-tsil',
          'Galoppeer op Hatatitla naast Winnetou (op Iltschi) naar de rotswand van Nugget-tsil.',
          lmPos('nugget_tsil', 12, 16),
          { radius: 24 }
        ),
        stage(
          'b01_m05_s3',
          'combat',
          'Santers Hinderlaag',
          'Drijf Santers bandieten terug bij de voet van de goudberg!',
          lmPos('nugget_tsil', 0, 0),
          {
            enemyGroup: enemies('Santers Bende', 'bandit', 6, {
              bossName: 'Santer',
              bossCharacterId: 'santer',
            }),
          }
        ),
        stage(
          'b01_m05_s4',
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

import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_09_OLIEKONING: BookDef = {
  id: 9,
  number: 9,
  title: 'De Oliekoning',
  originalTitle: 'Der Ölprinz',
  subtitle: 'De Petroleumkoning, Duitse landverhuizers & vuur over Gloomy Water',
  summary:
    'De gewetenloze zwendelaar Grinley (de Oliekoning) wil een waardeloos oliemeer bij Gloomy Water verkopen aan bankier Rollins en werkt samen met schurken Poller en Buttler. Met Hobble-Frank, Tante Droll, Sam Hawkens, Will Parker en Dick Stone red je Rosalie Ebersbachs landverhuizers.',
  primaryRegion: 'prairie',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'hobble_frank',
    'tante_droll',
    'sam_hawkens',
    'will_parker',
    'dick_stone',
    'grinley',
    'rosalie_ebersbach',
  ],
  sideQuest: {
    id: 'sq_b09_oil_scouts',
    bookId: 9,
    title: 'Handlangers bij Gloomy Water',
    region: 'prairie',
    landmarkId: 'gloomy_water',
    description: 'Schakel Buttlers verkenners uit die rond het olieveld de waterbronnen vergiftigen.',
    type: 'bounty',
    rewardMoney: 120,
    rewardHonor: 16,
  },
  missions: [
    {
      id: 'b09_m01_petroleumkoning',
      bookId: 9,
      missionNumber: 41,
      bookMissionIndex: 1,
      title: 'De Petroleumkoning & Bankier Rollins',
      subtitle: 'Hereniging met Sam, Will, Dick, Hobble-Frank & Tante Droll',
      summary:
        'De onweerstaanbare bende westmannen — Sam Hawkens, Will Parker, Dick Stone, Hobble-Frank en Tante Droll — ontmaskert samen met jou de zwendelpraktijken van Grinley.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone', 'hobble_frank', 'tante_droll'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: 140, z: -60 },
      rewards: { money: 110, honor: 14 },
      stages: [
        stage(
          'b09_m01_s1',
          'travel',
          'Samenkomst op de Prairie',
          'Ontmoet Sam Hawkens, Hobble-Frank en Tante Droll nabij Butler\'s Farm.',
          lmPos('butlers_farm', 35, -20)
        ),
        stage(
          'b09_m01_s2',
          'dialogue',
          'De Oliekoning ontmaskerd',
          'Tante Droll en Sam leggen de smerige plannen van Grinley en Buttler uit.',
          lmPos('butlers_farm', 32, -22),
          {
            dialogueLines: [
              line(
                'Tante Droll',
                'Die zogenaamde Petroleumkoning Grinley verkoopt lucht in vaten! Hij heeft bij Gloomy Water zelfs olie uit tonnen in de plas gegoten om bankier Rollins te misleiden.',
                'Speurder',
                '#d4a853'
              ),
              line(
                'Sam Hawkens',
                'En Poller lokt de Duitse landverhuizers recht in een hinderlaag, als ik me niet vergis!',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
        stage(
          'b09_m01_s3',
          'investigate',
          'Valse Oliecontracten',
          'Onderzoek de verlaten koets van Grinley\'s agent.',
          lmPos('gloomy_water', -75, 65),
          { clueText: 'Een vals koopcontract voor bankier Rollins en een kaart van de route van de landverhuizers!' }
        ),
        stage(
          'b09_m01_s4',
          'disarm_deadeye',
          'Agenten van Grinley',
          'Schakel de gewapende bewakers van het oliecontract uit met Scherpschutterblik [R].',
          lmPos('gloomy_water', -68, 60),
          { enemyGroup: enemies('Handlangers van Grinley', 'bandit', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b09_m02_landverhuizers',
      bookId: 9,
      missionNumber: 42,
      bookMissionIndex: 2,
      title: 'De Duitse Landverhuizers',
      subtitle: 'Rosalie Ebersbach & de verraders Poller en Buttler',
      summary:
        'Bescherm het wagenkonvooi onder de kordate Rosalie Ebersbach en ontmasker de verraderlijke gids Poller.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['hobble_frank', 'tante_droll', 'sam_hawkens'],
      timeOfDay: 14.5,
      weather: 'dust_storm',
      startPos: { x: 85, z: -135 },
      rewards: { money: 120, honor: 18 },
      stages: [
        stage(
          'b09_m02_s1',
          'travel',
          'Het Wagenkonvooi',
          'Rijd naar het kamp van de Duitse landverhuizers.',
          lmPos('gloomy_water', -110, 35)
        ),
        stage(
          'b09_m02_s2',
          'dialogue',
          'Rosalie Ebersbach neemt het Woord',
          'Rosalie wantrouwt gids Poller volkomen.',
          lmPos('gloomy_water', -108, 32),
          {
            dialogueLines: [
              line(
                'Rosalie Ebersbach',
                'Ik laat mijn mensen niet als schapen naar de slachtbank leiden door die schurk Poller! Zegt u me waarheen we moeten, meneer Shatterhand.',
                'Leidster der Landverhuizers',
                '#d9ccb2'
              ),
              line(
                'Hobble-Frank',
                'Een vrouw naar mijn Saksische hart! Laat u die Poller maar aan ons over.',
                'Westman',
                '#9c7840'
              ),
            ],
          }
        ),
        stage(
          'b09_m02_s3',
          'stealth_eavesdrop',
          'Poller en Buttler Afluisteren',
          'Sluip [C] achter de huifkarren om Poller en Buttler te betrappen.',
          lmPos('gloomy_water', -88, 12),
          { stealthRequired: true }
        ),
        stage(
          'b09_m02_s4',
          'duel',
          'Poller Neerslaan',
          'Stop Poller en Buttlers voorhoede voordat ze het konvooi overvallen.',
          lmPos('gloomy_water', -84, 8),
          { enemyGroup: enemies('Poller & Buttlers Bende', 'bandit', 4, { bossName: 'Poller', nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b09_m03_nijoras',
      bookId: 9,
      missionNumber: 43,
      bookMissionIndex: 3,
      title: 'De Hinderlaag bij de Nijora\'s',
      subtitle: 'Opperhoofd Mokaschi & Shi-So',
      summary:
        'Navajo- en Nijora-krijgers zijn opgezet tegen de landverhuizers. Met Winnetou aan je zijde voorkom je een bloedbad.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens', 'tante_droll'],
      timeOfDay: 22.0,
      weather: 'clear',
      startPos: { x: 160, z: -265 },
      rewards: { money: 135, honor: 20 },
      stages: [
        stage(
          'b09_m03_s1',
          'track',
          'Spoor van de Ontvoerde Verkenners',
          'Volg met Spoorzoekersblik [G] het spoor naar het Navajo-kamp.',
          { x: 265, z: -295 },
          { trackStart: { x: 175, z: -275 } }
        ),
        stage(
          'b09_m03_s2',
          'stealth_eavesdrop',
          'Krijgsberaad van Mokaschi',
          'Luister ongemerkt [C] naar opperhoofd Mokaschi en de jonge Shi-So.',
          { x: 280, z: -305 },
          { stealthRequired: true }
        ),
        stage(
          'b09_m03_s3',
          'dialogue',
          'Winnetou Spreekt',
          'Winnetou onthult het bedrog van de Oliekoning.',
          { x: 282, z: -302 },
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Mokaschi, de blanke leugenaar Grinley heeft ook uw volk bedrogen. De landverhuizers komen in vrede.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Help ons de Oliekoning bij Gloomy Water te stoppen — dan is het land weer rustig.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b09_m03_s4',
          'combat',
          'De Bende van Buttler',
          'Drijf de bandieten uiteen die het Navajo-kamp bespioneren.',
          { x: 268, z: -265 },
          { enemyGroup: enemies('Buttlers Bandieten', 'bandit', 5) }
        ),
      ],
    },
    {
      id: 'b09_m04_gloomy_water',
      bookId: 9,
      missionNumber: 44,
      bookMissionIndex: 4,
      title: 'Vuur over Gloomy Water',
      subtitle: 'Ontmaskering aan het brandende oliemeer',
      summary:
        'De grote climax van de oliezwendel! Het zwarte meer Gloomy Water vliegt in brand terwijl Grinley bankier Rollins probeert af te zetten.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens', 'will_parker', 'dick_stone', 'hobble_frank', 'tante_droll'],
      timeOfDay: 20.5,
      weather: 'dust_storm',
      startPos: { x: 205, z: -135 },
      rewards: { money: 170, honor: 24 },
      stages: [
        stage(
          'b09_m04_s1',
          'travel',
          'Naar het Olieveld',
          'Storm op de brandende boortorens van Gloomy Water af.',
          lmPos('gloomy_water', 0, 18),
          { setPiece: 'burning_oil' }
        ),
        stage(
          'b09_m04_s2',
          'dialogue',
          'Grinley\'s Zwendel Gebroken',
          'Bankier Rollins hoort eindelijk de waarheid over het "rijke olieveld".',
          lmPos('gloomy_water', 0, 10),
          {
            setPiece: 'burning_oil',
            dialogueLines: [
              line(
                'Grinley',
                'Verdomme! Wie heeft die boortorens in brand gestoken?! Mijn miljoenen gaan in rook op!',
                'De Oliekoning',
                '#d4a853'
              ),
              line(
                'Tante Droll',
                'Uw oplichterij is doorzien, meneer de Petroleumkoning — het enige wat hier brandt is uw eigen leugen!',
                'Speurder',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b09_m04_s3',
          'combat',
          'Vuurgevecht in de Vlammen',
          'Versla Grinley, Buttler en de hele bende tussen de oplaaiende olievuren!',
          lmPos('gloomy_water', 0, 0),
          {
            enemyGroup: enemies('Grinley & Buttler\'s Bende', 'bandit', 6, {
              bossName: 'Grinley (De Oliekoning)',
              bossCharacterId: 'grinley',
            }),
            setPiece: 'burning_oil',
          }
        ),
        stage(
          'b09_m04_s4',
          'mounted_chase',
          'Achtervolging van de Vluchtende Oliekoning',
          'Zet de achtervolging in om te zorgen dat geen enkele schurk ontkomt.',
          lmPos('gloomy_water', 45, -45)
        ),
      ],
    },
    {
      id: 'b09_m05_winnetou_overwinnaar',
      bookId: 9,
      missionNumber: 45,
      bookMissionIndex: 5,
      title: 'Winnetou als Overwinnaar',
      subtitle: 'Veilige doortocht voor Rosalie Ebersbach',
      summary:
        'De beslissende slag in de kloof waar Winnetou vrede afdwingt, de overgebleven schurken uitschakelt en het kolonistenkonvooi veilig verder begeleidt.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sam_hawkens', 'hobble_frank', 'tante_droll'],
      timeOfDay: 8.5,
      weather: 'clear',
      startPos: { x: 185, z: -225 },
      rewards: { money: 195, honor: 26 },
      stages: [
        stage(
          'b09_m05_s1',
          'travel',
          'Terug naar de Landverhuizers',
          'Sluit je weer aan bij het konvooi van Rosalie Ebersbach.',
          lmPos('butlers_farm', 18, -10)
        ),
        stage(
          'b09_m05_s2',
          'defend',
          'Laatste Uitval van Buttler',
          'Verdedig het konvooi tegen een wanhopige laatste overval.',
          lmPos('butlers_farm', 10, 0),
          { enemyGroup: enemies('Restanten van Buttlers Bende', 'bandit', 5) }
        ),
        stage(
          'b09_m05_s3',
          'dialogue',
          'Dankbaarheid der Landverhuizers',
          'Rosalie Ebersbach en bankier Rollins danken Winnetou en alle westmannen.',
          lmPos('butlers_farm', 0, 0),
          {
            dialogueLines: [
              line(
                'Rosalie Ebersbach',
                'Dankzij u en de edele Winnetou bereiken wij heelhuids ons nieuwe vaderland!',
                'Leidster',
                '#d9ccb2'
              ),
              line(
                'Winnetou',
                'Ga in vrede. In het zuiden wacht een nieuwe schaduw: de naam Melton...',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b09_m05_s4',
          'travel',
          'Afscheid langs de Prairie',
          'Rijd met Winnetou westwaarts de opkomende zon tegemoet.',
          lmPos('st_louis', 90, -120)
        ),
      ],
    },
    {
      id: 'b09_m06_emigranten_karavaan',
      bookId: 9,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Karavaan naar het Gloomy Water',
      subtitle: 'Hobble-Frank, Tante Droll & de zwendel van de Olieprins',
      summary:
        'Begeleid de Duitse landverhuizers veilig voorbij de moerassen van Gloomy Water, controleer het valse olieterrein en reken de laatste handlangers van de Olieprins in.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'hobble_frank', 'tante_droll', 'sam_hawkens'],
      timeOfDay: 13.0,
      weather: 'clear',
      startPos: { x: 185, z: -135 },
      rewards: { money: 150, honor: 22 },
      stages: [
        stage('b09_m06_s1', 'travel', 'Wagenburcht bij Gloomy Water', 'Rijd naar de huifkarren van de Duitse emigranten.', lmPos('gloomy_water', -20, 22)),
        stage('b09_m06_s2', 'investigate', 'De Valse Oliebron', 'Onderzoek de drijvende teerlaag bij de waterplas.', lmPos('gloomy_water', 10, 8), { clueText: 'De Olieprins goot gewoon vaten petroleum in het water om arme boeren op te lichten!' }),
        stage('b09_m06_s3', 'track', 'Spoor naar de Vluchtroute', 'Volg de haastige karresporen van de medeplichtigen.', lmPos('butlers_farm', 42, -18), { trackStart: { x: 230, z: -170 } }),
        stage('b09_m06_s4', 'disarm_deadeye', 'Medeplichtigen Ontwapenen', 'Arresteer de oplichters met Scherpschutterblik [R] (+Eer).', lmPos('butlers_farm', 32, -8), { enemyGroup: enemies('Olie-zwendelaars', 'bandit', 4, { nonLethalBonus: true }) }),
        stage('b09_m06_s5', 'dialogue', 'Dank van de Emigranten', 'De families kunnen hun geld terugkrijgen en veilig verder reizen.', lmPos('butlers_farm', 18, 6), {
          dialogueLines: [
            line('Sam Hawkens', 'Een prachtdag, als ik me niet vergis! Die emigranten zijn veilig en de Olieprins is ontmaskerd!', 'Oude Westman', '#a38252'),
          ],
        }),
      ],
    },
  ],
};

import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_02_OLD_SHATTERHAND: BookDef = {
  id: 2,
  number: 2,
  title: 'Old Shatterhand',
  originalTitle: 'Winnetou II',
  subtitle: 'Old Shatterhand als detective & De pelsjagers van de Rio Pecos',
  summary:
    'Twee grote avonturen in één boek: eerst speurt Old Shatterhand met Old Death als detective in New Orleans naar de ontvoerde zoon van bankier Ohlert; daarna herenigt hij zich met Winnetou, Sam Hawkens, Will Parker, Dick Stone en Old Firehand in de bloederige strijd tegen Parranoh.',
  primaryRegion: 'canyons',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'old_death',
    'old_firehand',
    'ribanna',
    'sam_hawkens',
    'will_parker',
    'dick_stone',
    'parranoh',
    'santer',
  ],
  sideQuest: {
    id: 'sq_b02_pecos_wolf',
    bookId: 2,
    title: 'Wolvenjacht aan de Rio Pecos',
    region: 'canyons',
    landmarkId: 'rio_pecos_gorge',
    description: 'Schakel een roedel wolven uit die het kamp van de pelsjagers langs de Rio Pecos bedreigt.',
    type: 'hunt',
    rewardMoney: 80,
    rewardHonor: 12,
  },
  missions: [
    {
      id: 'b02_m01_new_orleans',
      bookId: 2,
      missionNumber: 6,
      bookMissionIndex: 1,
      title: 'Detective in New Orleans',
      subtitle: 'Old Shatterhand als detective & Old Death',
      summary:
        'In de zwoele havenstad New Orleans onderzoek je met de taaie scout Old Death de duistere zwendel van Gibson rond bankier Ohlert.',
      region: 'south_sonora',
      protagonist: 'old_shatterhand',
      companions: ['old_death'],
      timeOfDay: 21.0,
      weather: 'rain',
      startPos: { x: -240, z: 295 },
      rewards: { money: 85, honor: 14 },
      stages: [
        stage(
          'b02_m01_s1',
          'investigate',
          'Sporen bij de Haven',
          'Doorzoek de havenkade van New Orleans op aanwijzingen naar bankier Ohlerts zoon.',
          lmPos('new_orleans', -12, 10),
          { clueText: 'Een verscheurde wisselbrief van Gibson en modderige hoefsporen richting het westen!' }
        ),
        stage(
          'b02_m01_s2',
          'stealth_eavesdrop',
          'Afluisteren bij de Saloon',
          'Hurk [C] en luister onopgemerkt naar het gesprek tussen Gibson en zijn handlangers.',
          lmPos('new_orleans', 16, -6),
          { stealthRequired: true }
        ),
        stage(
          'b02_m01_s3',
          'dialogue',
          'Old Death sluit zich aan',
          'De magere veteraan Old Death biedt zijn hulp aan.',
          lmPos('new_orleans', 18, -14),
          {
            dialogueLines: [
              line(
                'Old Death',
                'Ik ken die schurk Gibson door en door, sir. Zijn spoor loopt rechtstreeks naar de Rio Pecos en de Comanches.',
                'Scout',
                '#a6a095'
              ),
              line(
                'Old Shatterhand',
                'Dan halen we eerst de bewijsstukken terug zonder onnodig bloedvergieten.',
                'Detective',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b02_m01_s4',
          'disarm_deadeye',
          'Ontmaskering in de Steeg',
          'Ontwapen Gibson en zijn bende in New Orleans met Scherpschutterblik [R].',
          lmPos('new_orleans', -8, -24),
          { enemyGroup: enemies('Gibsons Bende', 'bandit', 4, { nonLethalBonus: true, bossName: 'Gibson' }) }
        ),
      ],
    },
    {
      id: 'b02_m02_rio_pecos',
      bookId: 2,
      missionNumber: 7,
      bookMissionIndex: 2,
      title: 'De Jacht op de Rio Pecos',
      subtitle: 'Redding van Ohlert & Old Death\'s offer',
      summary:
        'Achtervolging door de rode kloof van de Rio Pecos. Comanches leggen een hinderlaag aan, waarna Old Death zijn leven opoffert om de jonge Ohlert te redden.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['old_death', 'winnetou'],
      timeOfDay: 15.5,
      weather: 'clear',
      startPos: { x: 110, z: 45 },
      rewards: { money: 110, honor: 20 },
      stages: [
        stage(
          'b02_m02_s1',
          'track',
          'Hoefsporen in de Kloof',
          'Volg het spoor van de ontvoerde jonge Ohlert langs de Rio Pecos.',
          lmPos('rio_pecos_gorge', 10, 12),
          { trackStart: { x: 100, z: 30 } }
        ),
        stage(
          'b02_m02_s2',
          'mounted_chase',
          'Achtervolging langs de Rivier',
          'Galoppeer op Hatatitla door de Rio Pecos-kloof naar de wachtende Comanches.',
          lmPos('rio_pecos_gorge', -12, -16),
          { radius: 26 }
        ),
        stage(
          'b02_m02_s3',
          'combat',
          'Comanche-hinderlaag',
          'Breek door de vijandelijke linie en bescherm Old Death en de jonge Ohlert.',
          lmPos('rio_pecos_gorge', 0, -4),
          { enemyGroup: enemies('Comanche-overvallers', 'comanche', 5) }
        ),
        stage(
          'b02_m02_s4',
          'cutscene',
          'Het Offer van Old Death',
          'Old Death sluit in vrede zijn ogen nadat de jonge Ohlert veilig is gered.',
          lmPos('rio_pecos_gorge', 6, -6),
          {
            dialogueLines: [
              line(
                'Old Death',
                'De jongen is vrij, Old Shatterhand... een mooiere dood kan een oude scout zich niet wensen.',
                'Scout',
                '#a6a095'
              ),
              line(
                'Winnetou',
                'Mijn blanke broeder was trouw tot zijn laatste ademtocht. Laten we hem eervol begraven.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b02_m03_pelsjagers',
      bookId: 2,
      missionNumber: 8,
      bookMissionIndex: 3,
      title: 'De Pelsjagers van Old Firehand',
      subtitle: 'Hereniging & het verhaal van Ribanna',
      summary:
        'Deel 2 van het boek: Sam Hawkens, Will Parker en Dick Stone leiden je samen met Winnetou naar de schuilplaats van Old Firehand en het aangrijpende geheim van Ribanna.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'sam_hawkens', 'will_parker', 'dick_stone'],
      timeOfDay: 19.0,
      weather: 'clear',
      startPos: { x: -165, z: 145 },
      rewards: { money: 100, honor: 16 },
      stages: [
        stage(
          'b02_m03_s1',
          'travel',
          'Naar Old Firehands Blokhut',
          'Rijd met je oude vrienden de zijvallei in naar Old Firehands kamp.',
          lmPos('firehand_lodge', 0, 12)
        ),
        stage(
          'b02_m03_s2',
          'dialogue',
          'Herinnering aan Ribanna',
          'Bij het kampvuur vertellen Winnetou en Old Firehand over de nobele Assiniboine-roos Ribanna.',
          lmPos('firehand_lodge', 0, 0),
          {
            dialogueLines: [
              line(
                'Old Firehand',
                'Jullie beiden droegen haar in jullie hart... en toch schonk ze mij haar zoon Harry. Nu dreigt Parranoh alles wat mij lief is te vernietigen.',
                'Leider der Pelsjagers',
                '#b55635'
              ),
              line(
                'Winnetou',
                'Mijn broeder Old Firehand en mijn broeder Schar-lih staan aan mijn zijde. Ribanna\'s zoon zal veilig zijn.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Sam Hawkens',
                'En vergeet mij niet, als ik me niet vergis! Mijn Liddy heeft ook nog een appeltje te schillen met die renegade!',
                'Oude Westman',
                '#a38252'
              ),
            ],
          }
        ),
        stage(
          'b02_m03_s3',
          'investigate',
          'Waarschuwing in het Olie-dal',
          'Verken de sporen van Parranohs verkenners rondom het kamp.',
          lmPos('firehand_lodge', 55, -20),
          { clueText: 'Ponca-pijlen gericht op Oil Valley — ze bereiden een aanval voor!' }
        ),
        stage(
          'b02_m03_s4',
          'combat',
          'Ponca-verkenners Verdrijven',
          'Sla de voorhoede van de Ponca\'s af voordat ze Fort Niobrara kunnen waarschuwen.',
          lmPos('firehand_lodge', 50, -35),
          { enemyGroup: enemies('Ponca-verkenners', 'ponca', 4) }
        ),
      ],
    },
    {
      id: 'b02_m04_oil_valley',
      bookId: 2,
      missionNumber: 9,
      bookMissionIndex: 4,
      title: 'Strijd om het Olie-dal & Fort Niobrara',
      subtitle: 'Brandende oliebronnen tegen Parranoh',
      summary:
        'Parranoh (Tim Kroner) en de Ponca\'s omsingelen de pelsjagers in Oil Valley. Red Harry en verdedig de kloof temidden van het oplaaiende olievoorraad.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'sam_hawkens'],
      timeOfDay: 22.0,
      weather: 'dust_storm',
      startPos: { x: 195, z: 120 },
      rewards: { money: 140, honor: 20 },
      stages: [
        stage(
          'b02_m04_s1',
          'travel',
          'Opmars naar Oil Valley',
          'Spoed je door de nachtelijke kloof naar de brandende oliebronnen.',
          lmPos('oil_valley', 0, 18),
          { setPiece: 'burning_oil' }
        ),
        stage(
          'b02_m04_s2',
          'defend',
          'Verdediging in het Vuur',
          'Houd de Ponca-aanvallers op afstand terwijl het oliedal in lichterlaaie staat!',
          lmPos('oil_valley', 0, 0),
          { enemyGroup: enemies('Ponca-aanvallers', 'ponca', 6), setPiece: 'burning_oil' }
        ),
        stage(
          'b02_m04_s3',
          'travel',
          'Doorbraak naar Fort Niobrara',
          'Esporteer Old Firehand en Harry veilig naar de poorten van Fort Niobrara.',
          lmPos('fort_niobrara', 0, 22)
        ),
        stage(
          'b02_m04_s4',
          'dialogue',
          'Krijgsraad in Fort Niobrara',
          'Bereid de tegenaanval op het Ponca-kamp voor.',
          lmPos('fort_niobrara', 0, 4),
          {
            dialogueLines: [
              line(
                'Old Firehand',
                'Harry is veilig binnen de palissade. Nu rekenen we voorgoed af met Parranoh!',
                'Leider der Pelsjagers',
                '#b55635'
              ),
              line(
                'Dick Stone',
                'Zadel de paarden! Bij zonsopgang bestormen we dat Ponca-kamp.',
                'Westman',
                '#9c6b4e'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b02_m05_parranoh',
      bookId: 2,
      missionNumber: 10,
      bookMissionIndex: 5,
      title: 'Afrekening met Parranoh & Santers Spoor',
      subtitle: 'De laatste strijd der pelsjagers',
      summary:
        'Besluip het Ponca-kamp, bevrijd de gevangenen, confronteer Parranoh en ontdek een nieuw, gloeiend spoor van aartsvijand Santer.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'sam_hawkens'],
      timeOfDay: 5.5,
      weather: 'clear',
      startPos: { x: 270, z: -155 },
      rewards: { money: 175, honor: 24 },
      stages: [
        stage(
          'b02_m05_s1',
          'stealth_eavesdrop',
          'Sluipen langs de Wachtposten',
          'Nader het Ponca-kamp in stilte [C] en ontdek waar de gevangenen worden bewaakt.',
          lmPos('ponca_camp', -28, 12),
          { stealthRequired: true }
        ),
        stage(
          'b02_m05_s2',
          'duel',
          'Afrekening met Parranoh',
          'Versla Parranoh (Tim Kroner) en zijn lijfwachten in het hart van het kamp.',
          lmPos('ponca_camp', 0, 0),
          {
            enemyGroup: enemies('Parranoh & Ponca-garde', 'ponca', 5, {
              bossName: 'Parranoh',
              bossCharacterId: 'parranoh',
            }),
          }
        ),
        stage(
          'b02_m05_s3',
          'investigate',
          'Santers Brief',
          'Doorzoek Parranohs tent op aanwijzingen naar Santer.',
          lmPos('ponca_camp', 10, -8),
          { clueText: 'Santer is gezien in gezelschap van spoorwegbandieten richting het noorden!' }
        ),
        stage(
          'b02_m05_s4',
          'dialogue',
          'Het Spoor Blijft Warm',
          'Afscheid van Old Firehand aan de Rio Pecos.',
          lmPos('ponca_camp', 6, -4),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De schuld van Ribanna is gewroken — en Santers naam staat opnieuw geschreven in het zand. Wij rusten niet.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Firehand',
                'Ga met God, broeders. Mijn blokhut staat altijd open voor jullie.',
                'Pelsjager',
                '#b55635'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b02_m06_mississippi_spoor',
      bookId: 2,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Het Mississippi-Spoor van Santer',
      subtitle: 'Nachtelijke achtervolging langs de rivier & Old Firehands afscheid',
      summary:
        'Na de val van Parranoh duiken verse geruchten op over Santer bij de oude oversteekplaats. Old Shatterhand, Winnetou en Old Firehand volgen het spoor door de nevelige kloof.',
      region: 'canyons',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_firehand', 'sam_hawkens'],
      timeOfDay: 19.5,
      weather: 'clear',
      startPos: { x: 80, z: -20 },
      rewards: { money: 135, honor: 18 },
      stages: [
        stage('b02_m06_s1', 'investigate', 'Bericht bij Fort Niobrara', 'Lees het telegram over een verdachte ruiter bij de Rio Pecos.', lmPos('fort_niobrara', -12, 10), { clueText: 'Santer werd gezien met valse papieren en een gestolen hengst!' }),
        stage('b02_m06_s2', 'track', 'Kloofspoor bij Schemering', 'Volg de haastige hoefsporen langs de rotswand van de Rio Pecos.', lmPos('rio_pecos_gorge', -20, 12), { trackStart: { x: 95, z: -15 } }),
        stage('b02_m06_s3', 'stealth_eavesdrop', 'Smoke-signalen Afluisteren', 'Hurk [C] en bespied Santers koeriers bij hun nachtelijk kampvuur.', lmPos('rio_pecos_gorge', 16, -24), { stealthRequired: true }),
        stage('b02_m06_s4', 'mounted_chase', 'Achtervolging op Hatatitla', 'Galoppeer achter de koerier aan door de nauwe canyon!', lmPos('oil_valley', -30, 15), { radius: 26 }),
        stage('b02_m06_s5', 'disarm_deadeye', 'Santers Koerier Ontwapenen', 'Ontwapen de bende zonder bloedbad met Scherpschutterblik [R].', lmPos('oil_valley', -20, 0), { enemyGroup: enemies('Santers Koeriers', 'bandit', 4, { nonLethalBonus: true }) }),
        stage('b02_m06_s6', 'dialogue', 'Opnieuw op Jacht', 'Bespreek het nieuwe spoor naar de Rocky Mountains.', lmPos('oil_valley', -10, 6), {
          dialogueLines: [
            line('Winnetou', 'Santer vlucht steeds dieper het gebergte in, Schar-lih. Maar de gerechtigheid haalt hem in.', 'Groot Opperhoofd', '#c93a32'),
            line('Sam Hawkens', 'Dan trekken we verder noordwaarts — op naar de berenjagers, als ik me niet vergis!', 'Oude Westman', '#a38252'),
          ],
        }),
      ],
    },
  ],
};

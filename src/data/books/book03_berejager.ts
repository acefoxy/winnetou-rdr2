import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_03_BEREJAGER: BookDef = {
  id: 3,
  number: 3,
  title: 'De zoon van de berejager',
  originalTitle: 'Unter Geiern (Der Sohn des Bärenjägers & Der Geist des Llano Estacado)',
  subtitle: 'Het geheim van de witte bison & de Geiers',
  summary:
    'Samen met Hobble-Frank, Dikke Jemmy, Lange Davy, Bob en de jonge Martin Baumann red je vader Baumann uit handen van de Sioux met hulp van Wohkadeh (Witte Bison). Daarna trek je naar de Llano Estacado waar Bloody Fox de moorddadige Geiers bestrijdt.',
  primaryRegion: 'llano',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'hobble_frank',
    'dikke_jemmy',
    'lange_davy',
    'martin_baumann',
    'vader_baumann',
    'bob',
    'bloody_fox',
    'wohkadeh',
  ],
  sideQuest: {
    id: 'sq_b03_llano_mustangs',
    bookId: 3,
    title: 'Mustangs van de Zoutvlakte',
    region: 'llano',
    landmarkId: 'salt_outlook',
    description: 'Verken de zoutvlakte en tem of jaag op een zeldzaam dier nabij de Zoutvlakte-uitkijk.',
    type: 'tracking',
    rewardMoney: 90,
    rewardHonor: 14,
  },
  missions: [
    {
      id: 'b03_m01_zoon_berejager',
      bookId: 3,
      missionNumber: 11,
      bookMissionIndex: 1,
      title: 'De Zoon van de Berejager',
      subtitle: 'Martin Baumann, Hobble-Frank, Jemmy & Davy',
      summary:
        'Vader Baumann is door de Sioux ontvoerd naar het Rotsgebergte. Vorm een bont maar dapper reddingsteam met Martin, Bob, Hobble-Frank, Dikke Jemmy en Lange Davy.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['martin_baumann', 'hobble_frank', 'dikke_jemmy', 'lange_davy', 'bob'],
      timeOfDay: 9.0,
      weather: 'clear',
      startPos: { x: 0, z: 290 },
      rewards: { money: 85, honor: 14 },
      stages: [
        stage(
          'b03_m01_s1',
          'travel',
          'Verzamelpunt Jefferson Post',
          'Rijd de bergpost binnen om het gezelschap van Martin Baumann te ontmoeten.',
          lmPos('jefferson_post', 0, 12)
        ),
        stage(
          'b03_m01_s2',
          'dialogue',
          'De Roep om Hulp',
          'Martin smeekt je hulp om zijn vader uit de klauwen van de Sioux te bevrijden.',
          lmPos('jefferson_post', 0, 0),
          {
            dialogueLines: [
              line(
                'Martin Baumann',
                'Mijn vader is gevangen genomen bij Hellemond! De Sioux willen hem bij volle maan terechtstellen.',
                'Zoon van de Berejager',
                '#6a8f4f'
              ),
              line(
                'Hobble-Frank',
                'Een onrechtvaardige calamiteit, dat is het! Mijn Saksische gemoed kookt over — wij gaan mee, hè Jemmy en Davy?',
                'Westman',
                '#9c7840'
              ),
              line(
                'Bob',
                'Bob gaat altijd mee voor meester Baumann!',
                'Trouwe Bediende',
                '#596b80'
              ),
            ],
          }
        ),
        stage(
          'b03_m01_s3',
          'track',
          'Sporen richting Hellemond',
          'Zoek met [G] het bergspoor van de Sioux-krijgers.',
          lmPos('hellemond_pass', 45, 70),
          { trackStart: { x: -10, z: 225 } }
        ),
        stage(
          'b03_m01_s4',
          'combat',
          'Sioux-wachtpost op de Pas',
          'Schakel de verkenners uit zodat jullie ongemerkt dichterbij kunnen komen.',
          lmPos('hellemond_pass', 25, 35),
          { enemyGroup: enemies('Sioux-verkenners', 'sioux', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b03_m02_witte_bison',
      bookId: 3,
      missionNumber: 12,
      bookMissionIndex: 2,
      title: 'Het Geheim van de Witte Bison',
      subtitle: 'Ontmoeting met Wohkadeh',
      summary:
        'Hoog in de Rockies kruis je het pad van de blanke Sioux-krijger Wohkadeh (Witte Bison) en luister je het nachtelijke krijgsberaad af.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'martin_baumann', 'hobble_frank', 'wohkadeh'],
      timeOfDay: 22.5,
      weather: 'clear',
      startPos: { x: -45, z: 145 },
      rewards: { money: 105, honor: 18 },
      stages: [
        stage(
          'b03_m02_s1',
          'stealth_eavesdrop',
          'Afluisteren bij het Kampvuur',
          'Nader het kampvuur gehurkt [C] om het plan van de Sioux op te vangen.',
          lmPos('hellemond_pass', -8, 12),
          { stealthRequired: true }
        ),
        stage(
          'b03_m02_s2',
          'dialogue',
          'Het Geheim van Wohkadeh',
          'De jonge blanke krijger Wohkadeh onthult waar vader Baumann wordt vastgehouden.',
          lmPos('hellemond_pass', -12, 8),
          {
            dialogueLines: [
              line(
                'Wohkadeh',
                'Ik ben opgegroeid bij de Sioux, maar mijn hart kiest voor gerechtigheid. Uw vader ligt gebonden achter de grote kloof.',
                'Witte Bison',
                '#e8e2d5'
              ),
              line(
                'Old Shatterhand',
                'Jij zult een brug zijn tussen beide volkeren, Wohkadeh. Laten we dit zonder zinloos bloedbad oplossen.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b03_m02_s3',
          'hunt',
          'Proviand voor de Bergtocht',
          'Jaag op een hert in de vallei om het bevrijde gezelschap straks te kunnen voeden.',
          { x: -165, z: 185 },
          { wildlifeType: 'deer', count: 1, radius: 48 }
        ),
        stage(
          'b03_m02_s4',
          'travel',
          'Stelling innemen boven de Kloof',
          'Neem samen met Dikke Jemmy en Lange Davy positie in bij de ingang van Hellemond.',
          lmPos('hellemond_pass', 0, -6)
        ),
      ],
    },
    {
      id: 'b03_m03_gieren_rotsgebergte',
      bookId: 3,
      missionNumber: 13,
      bookMissionIndex: 3,
      title: 'De Gieren van het Rotsgebergte',
      subtitle: 'Old Shatterhand verslaat de Sioux',
      summary:
        'Bevrijd berejager Baumann en breek de omsingeling van de Sioux door slim gebruik te maken van Scherpschutterblik en je vuistslag.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'martin_baumann', 'hobble_frank', 'dikke_jemmy', 'lange_davy'],
      timeOfDay: 6.5,
      weather: 'clear',
      startPos: { x: -120, z: 105 },
      rewards: { money: 140, honor: 22 },
      stages: [
        stage(
          'b03_m03_s1',
          'disarm_deadeye',
          'Bewakers Ontwapenen',
          'Ontwapen de kampbewakers rond de gevangenis-tent met Scherpschutterblik [R].',
          lmPos('hellemond_pass', 0, 0),
          { enemyGroup: enemies('Sioux-bewakers', 'sioux', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b03_m03_s2',
          'dialogue',
          'Vader & Zoon Herenigd',
          'Martin snijdt de touwen van berejager Baumann los.',
          lmPos('hellemond_pass', -4, -4),
          {
            dialogueLines: [
              line(
                'Berejager Baumann',
                'Martin! Mijn jongen... en Old Shatterhand zelf! Ik dacht dat mijn laatste uur geslagen had.',
                'Berejager',
                '#a38968'
              ),
              line(
                'Winnetou',
                'Nog niet uit het dal — daar komen de Sioux-ruiters van het opperhoofd!',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b03_m03_s3',
          'combat',
          'Old Shatterhand verslaat de Sioux',
          'Sla de grote tegenaanval van de Sioux terug bij de rotsengte!',
          lmPos('hellemond_pass', 18, -14),
          { enemyGroup: enemies('Sioux-oorlogsbende', 'sioux', 6, { nonLethalBonus: true }) }
        ),
        stage(
          'b03_m03_s4',
          'travel',
          'Veilig terug naar Jefferson Post',
          'Begeleid vader en zoon Baumann terug naar de bergpost.',
          lmPos('jefferson_post', 0, 12)
        ),
      ],
    },
    {
      id: 'b03_m04_geest_llano',
      bookId: 3,
      missionNumber: 14,
      bookMissionIndex: 4,
      title: 'De Geest van de Llano Estacado',
      subtitle: 'De verraderlijke stakenroute van de Geiers',
      summary:
        'In de genadeloze zoutwoestijn verplaatsen de Geiers onder Stewart en de schijnheilige Mormoon Burton de wegwijzerstaken om reizigers te laten omkomen.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'hobble_frank', 'bloody_fox'],
      timeOfDay: 13.0,
      weather: 'sandstorm',
      startPos: { x: -290, z: 230 },
      rewards: { money: 130, honor: 18, codexIds: ['codex_llano_estacado'] },
      stages: [
        stage(
          'b03_m04_s1',
          'investigate',
          'Valse Wegwijzerstaken',
          'Onderzoek de verplaatste houten staken langs de route door de Llano Estacado.',
          lmPos('geier_stakes', 0, 0),
          { clueText: 'De staken zijn gisteravond opzettelijk verplaatst richting de droge zoutpan — het werk van de Geiers!' }
        ),
        stage(
          'b03_m04_s2',
          'track',
          'Spoor in het Woestijnzand',
          'Gebruik Spoorzoekersblik [G] om door de zandstorm heen het spoor van Stewart en Burton te volgen.',
          lmPos('geier_stakes', 80, -60),
          { trackStart: { x: -230, z: 180 } }
        ),
        stage(
          'b03_m04_s3',
          'combat',
          'Hinderlaag van de Geiers',
          'Drijf de bandieten van Stewart uiteen die een reizigerswagen beroven.',
          lmPos('geier_stakes', 75, -55),
          { enemyGroup: enemies('Geiers-bandieten', 'geier', 5, { bossName: 'Stewart' }) }
        ),
        stage(
          'b03_m04_s4',
          'dialogue',
          'Een Ruiterschaduw in de Storm',
          'Een snelle ruiter — de geheimzinnige Bloody Fox — wijst jullie de weg naar zijn geheime oase.',
          lmPos('geier_stakes', 95, -75),
          {
            dialogueLines: [
              line(
                'Bloody Fox',
                'De Llano vergeeft geen zwakheid. Volg mij naar de Cactusoase — daar zal Burton zijn straf vinden!',
                'De Geest van de Llano',
                '#b92b27'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b03_m05_bloody_fox',
      bookId: 3,
      missionNumber: 15,
      bookMissionIndex: 5,
      title: 'Bloody Fox & de Ontmaskering',
      subtitle: 'Verdediging van de geheime cactusoase',
      summary:
        'Burton en de laatste Geiers vallen de verborgen Cactusoase van Bloody Fox aan. Samen met Winnetou en Hobble-Frank maak je voorgoed een einde aan hun terreur.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'bloody_fox', 'hobble_frank'],
      timeOfDay: 17.0,
      weather: 'clear',
      startPos: { x: -45, z: 85 },
      rewards: { money: 165, honor: 25 },
      stages: [
        stage(
          'b03_m05_s1',
          'travel',
          'De Geheime Cactusoase',
          'Rijd door de hoge cactushaag de groene oase van Bloody Fox binnen.',
          lmPos('bloody_fox_oasis', 0, 8)
        ),
        stage(
          'b03_m05_s2',
          'dialogue',
          'De Ontmaskering van Burton',
          'Bloody Fox herkent Burton als de moordenaar van zijn ouders.',
          lmPos('bloody_fox_oasis', 0, 0),
          {
            dialogueLines: [
              line(
                'Bloody Fox',
                'Jaren heb ik als geest door de zoutwoestijn gereden om dit moment te bereiken. Burton, u kunt zich niet langer verschuilen!',
                'Oase-bewaker',
                '#b92b27'
              ),
              line(
                'Old Shatterhand',
                'De wet en de hemel oordelen — houd de oase vrij en reken eerlijk met hem af.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
        stage(
          'b03_m05_s3',
          'defend',
          'Slag om de Cactusoase',
          'Verdedig de bron tegen de laatste aanval van Burton en de Geiers!',
          lmPos('bloody_fox_oasis', 0, 0),
          { enemyGroup: enemies('Burton & de Geiers', 'geier', 6, { bossName: 'Burton' }) }
        ),
        stage(
          'b03_m05_s4',
          'cutscene',
          'Vrede over de Llano',
          'De stakenroute is weer veilig voor alle reizigers.',
          lmPos('bloody_fox_oasis', 8, -8),
          {
            dialogueLines: [
              line(
                'Hobble-Frank',
                'Nou, dat liep af als een Saksische klok — precies op tijd en zonder een enkel druppeltje olie te verspillen!',
                'Westman',
                '#9c7840'
              ),
              line(
                'Winnetou',
                'Bloody Fox heeft zijn vrede hervonden. Wij trekken verder naar de spoorlijn.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b03_m06_helmond_redding',
      bookId: 3,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'De Bizonjacht bij Hellemond Pass',
      subtitle: 'Kuddejacht met Hobble-Frank, Dikke Jemmy & Lange Davy',
      summary:
        'Na de bevrijding van de Baumans vullen Old Shatterhand, Winnetou, Hobble-Frank, Dikke Jemmy en Lange Davy de voorraad aan bij een grote bizonkudde en verdrijven de laatste rovers.',
      region: 'rockies',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'hobble_frank', 'thick_jemmy', 'tall_davy'],
      timeOfDay: 11.5,
      weather: 'clear',
      startPos: { x: -95, z: 95 },
      rewards: { money: 140, honor: 18 },
      stages: [
        stage('b03_m06_s1', 'dialogue', 'Raad bij Hellemond Pass', 'Hobble-Frank prijst zijn eigen schietkunst terwijl Dikke Jemmy en Lange Davy gniffelen.', lmPos('hellemond_pass', 0, 10), {
          dialogueLines: [
            line('Hobble-Frank', 'Zie je wel, mijn heren, dat is mijn wereldberoemde jagersinstinct! Een bizon ruik ik op twee mijl!', 'Westman', '#9e845c'),
            line('Dikke Jemmy', 'Dan mag je eerst maar eens zorgen dat je niet van je paard rolt, Frank!', 'Westman', '#82715c'),
          ],
        }),
        stage('b03_m06_s2', 'track', 'Kuddesporen in het Dal', 'Volg de verse sporen van een grote bizonkudde richting de alpenweide.', lmPos('hellemond_pass', 38, -28), { trackStart: { x: -95, z: 85 } }),
        stage('b03_m06_s3', 'hunt', 'Bergbizonjacht (Uitbenen)', 'Vel 2 bizons uit de stampende kudde en been ze uit met [F].', lmPos('hellemond_pass', 48, -42), { wildlifeType: 'bison', herdSize: 7, count: 2, harvestRequired: true, radius: 48 }),
        stage('b03_m06_s4', 'investigate', 'Verlaten Kamp van de Gieren', 'Onderzoek de smeulende resten langs het pad.', lmPos('hellemond_pass', 64, -18), { clueText: 'Sporen van overvallers die op de terugkerende jagers loeren!' }),
        stage('b03_m06_s5', 'combat', 'Afrekening bij de Pas', 'Sla de laatste overvallers terug uit Hellemond Pass.', lmPos('hellemond_pass', 72, -10), { enemyGroup: enemies('Achterblijvende Gieren', 'geier', 5) }),
        stage('b03_m06_s6', 'dialogue', 'Huldiging van de Zoon van de Berejager', 'Vader en zoon Bauman danken hun redders.', lmPos('hellemond_pass', 12, 8), {
          dialogueLines: [
            line('Winnetou', 'Vrede woont weer in deze bergen. Laten wij afscheid nemen als broeders.', 'Groot Opperhoofd', '#c93a32'),
          ],
        }),
      ],
    },
  ],
};

import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_11_BEDOEIENEN: BookDef = {
  id: 11,
  number: 11,
  title: 'Winnetou bij de bedoeïenen',
  originalTitle: 'Krüger Bei & Satan und Ischariot II',
  subtitle: 'Overzee naar Tunis, Old Shatterhand als detective & Het graf van de Comanche',
  summary:
    'De klopjacht op Thomas en Harry Melton voert Old Shatterhand en Winnetou over de oceaan naar Tunis en de gloeiende Sahara! Daar sluiten ze vriendschap met de oppermachtige Krüger Bei, ontmaskeren ze een complot in de bazaars en jagen ze door een zandstorm op de moordenaars.',
  primaryRegion: 'sahara',
  featuredCharacters: ['old_shatterhand', 'winnetou', 'kruger_bei', 'thomas_melton', 'harry_melton'],
  sideQuest: {
    id: 'sq_b11_desert_raiders',
    bookId: 11,
    title: 'Woestijnrovers bij de Oase',
    region: 'sahara',
    landmarkId: 'bedouin_oasis',
    description: 'Verjaag een groep rovers die karavanen op weg naar de Bedoeïenenoase overvallen.',
    type: 'bounty',
    rewardMoney: 135,
    rewardHonor: 18,
  },
  missions: [
    {
      id: 'b11_m01_overzee_tunis',
      bookId: 11,
      missionNumber: 51,
      bookMissionIndex: 1,
      title: 'Overzee naar Tunis',
      subtitle: 'Winnetou in Noord-Afrika & Krüger Bei',
      summary:
        'Aangekomen in de zonovergoten havenstad Tunis wekt de trotse verschijning van Winnetou groot ontzag. Bij het paleis ontmoeten jullie de kleurrijke maar machtige Krüger Bei.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 11.0,
      weather: 'clear',
      startPos: { x: -265, z: 270 },
      rewards: { money: 130, honor: 18, codexIds: ['codex_tunis'] },
      stages: [
        stage(
          'b11_m01_s1',
          'travel',
          'Havenpoort van Tunis',
          'Wandel met Winnetou door de witgekalkte havenstad Tunis.',
          lmPos('tunis_harbor', 0, 8)
        ),
        stage(
          'b11_m01_s2',
          'combat',
          'Overval in de Bazaar',
          'Stop vier gehuurde sluipmoordenaars van de Meltons in de smalle steegjes van Tunis.',
          lmPos('tunis_harbor', 18, -14),
          { enemyGroup: enemies('Bazaar-sluipmoordenaars', 'bedouin', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b11_m01_s3',
          'travel',
          'Naar het Paleis van Krüger Bei',
          'Rijd oostwaarts tussen de palmbomen door naar de residentie van Krüger Bei.',
          lmPos('kruger_bei_palace', 0, 14)
        ),
        stage(
          'b11_m01_s4',
          'dialogue',
          'Krüger Bei de Oppermachtige',
          'De opvliegende maar grootmoedige commandant verwelkomt zijn landgenoot en het Apache-opperhoofd.',
          lmPos('kruger_bei_palace', 0, 0),
          {
            dialogueLines: [
              line(
                'Krüger Bei',
                'Donderwetter! Een echte Duitser en het grootste opperhoofd van Amerika in mijn paleis! Zegt u mij wie u zoekt — Krüger Bei regelt het meteen!',
                'Commandant van Tunis',
                '#e0b44c'
              ),
              line(
                'Old Shatterhand',
                'We jagen op de broers Thomas en Harry Melton. Ze hebben zich hier in Tunis verborgen en smeden een gevaarlijk complot.',
                'Detective',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b11_m02_detective_tunis',
      bookId: 11,
      missionNumber: 52,
      bookMissionIndex: 2,
      title: 'Old Shatterhand als Detective in Tunis',
      subtitle: 'Thomas Meltons complot ontmaskerd',
      summary:
        'Besluip de paleistuinen en bazaars van Tunis om Thomas Meltons samenzwering tegen Krüger Bei en een gevangen Duitse familie bloot te leggen.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 22.0,
      weather: 'clear',
      startPos: { x: -115, z: 175 },
      rewards: { money: 140, honor: 20 },
      stages: [
        stage(
          'b11_m02_s1',
          'stealth_eavesdrop',
          'Afluisteren in de Paleistuin',
          'Sluip [C] door de schaduw van de dadelpalmen om de verraders af te luisteren.',
          lmPos('kruger_bei_palace', 24, -18),
          { stealthRequired: true }
        ),
        stage(
          'b11_m02_s2',
          'investigate',
          'De Geheime Brief van Melton',
          'Onderzoek het achtergelaten kistje bij de muur van de residentie.',
          lmPos('kruger_bei_palace', 28, -22),
          { clueText: 'Thomas Melton vertrekt vanavond met zijn gijzelaars naar de Bedoeïenenoase in de Sahara!' }
        ),
        stage(
          'b11_m02_s3',
          'disarm_deadeye',
          'De Samenzweerders Inrekenen',
          'Gebruik Scherpschutterblik [R] om de handlangers levend te ontwapenen.',
          lmPos('tunis_harbor', -12, -26),
          { enemyGroup: enemies('Handlangers van Thomas Melton', 'melton_guard', 5, { nonLethalBonus: true }) }
        ),
        stage(
          'b11_m02_s4',
          'dialogue',
          'Voorbereiding voor de Sahara',
          'Krüger Bei rust een snelle ruiterexpeditie uit.',
          lmPos('kruger_bei_palace', 0, 8),
          {
            dialogueLines: [
              line(
                'Krüger Bei',
                'Zadelt de snelste paarden en kamelen! Die schurken zullen ontdekken wat de woede van Krüger Bei betekent!',
                'Commandant van Tunis',
                '#e0b44c'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b11_m03_kruger_bei_sahara',
      bookId: 11,
      missionNumber: 53,
      bookMissionIndex: 3,
      title: 'Krüger Bei de Oppermachtige',
      subtitle: 'Winnetou wint het respect van de bedoeïenen',
      summary:
        'Trek de gouden zandduinen van de Sahara in. Bij de Bedoeïenenoase dwingt Winnetou diep ontzag af bij de trotse woestijnruiters.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 15.0,
      weather: 'clear',
      startPos: { x: 15, z: 65 },
      rewards: { money: 150, honor: 22 },
      stages: [
        stage(
          'b11_m03_s1',
          'travel',
          'Door de Zandduinen',
          'Rijd diep de Sahara in richting de Bedoeïenenoase.',
          lmPos('bedouin_oasis', -25, 25)
        ),
        stage(
          'b11_m03_s2',
          'dialogue',
          'Een Apache onder de Bedoeïenen',
          'De bedoeïenenstammen zijn verbluft over Winnetou\'s waardigheid en de Zilverbuks.',
          lmPos('bedouin_oasis', 0, 0),
          {
            dialogueLines: [
              line(
                'Bedoeïenen-sjeik',
                'Bij de zon van de woestijn: wie is deze edele prins uit het verre westen? Zijn blik is als die van een adelaar!',
                'Sjeik',
                '#d4a853'
              ),
              line(
                'Winnetou',
                'Vrede voor de ruiters der duinen. Wij zoeken slechts twee kwaadaardige honden die uw gastvrijheid schenden: de broers Melton.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b11_m03_s3',
          'duel',
          'Proef van de Woestijn',
          'Toon de sterkte van Old Shatterhand tegen vijandige woestijnrovers (non-lethal = +Eer!).',
          lmPos('bedouin_oasis', 24, -16),
          { enemyGroup: enemies('Vijandige Woestijnrovers', 'bedouin', 5, { nonLethalBonus: true }) }
        ),
        stage(
          'b11_m03_s4',
          'track',
          'Het Karavaanspoor',
          'Volg met Spoorzoekersblik [G] het spoor van de Meltons dieper de woestijn in.',
          lmPos('comanche_grave', -65, 55),
          { trackStart: { x: 130, z: -70 } }
        ),
      ],
    },
    {
      id: 'b11_m04_graf_comanche',
      bookId: 11,
      missionNumber: 54,
      bookMissionIndex: 4,
      title: 'Het Graf van de Comanche',
      subtitle: 'Eed van gerechtigheid in de duinen',
      summary:
        'Bij een eenzaam grafmounument in de woestijn vinden jullie het bewijs van een gruwelijke moord door de Meltons.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 18.0,
      weather: 'dust_storm',
      startPos: { x: 195, z: -155 },
      rewards: { money: 160, honor: 24 },
      stages: [
        stage(
          'b11_m04_s1',
          'travel',
          'Naar het Graf van de Comanche',
          'Bereik de eenzame steen in de oostelijke duinen.',
          lmPos('comanche_grave', 0, 8)
        ),
        stage(
          'b11_m04_s2',
          'investigate',
          'Sporen van de Moordenaar',
          'Onderzoek de gedenksteen en het zand rondom het graf.',
          lmPos('comanche_grave', 0, 0),
          { clueText: 'Thomas en Harry Melton hebben hier hun laatste hinderlaag gelegd — ze vluchten westwaarts naar de Duinpas!' }
        ),
        stage(
          'b11_m04_s3',
          'combat',
          'Hinderlaag bij het Graf',
          'Versla de huurmoordenaars die Melton achterliet om zijn sporen uit te wissen.',
          lmPos('comanche_grave', -18, 12),
          { enemyGroup: enemies('Achterblijvers van Melton', 'melton_guard', 5) }
        ),
        stage(
          'b11_m04_s4',
          'dialogue',
          'De Eed in het Zand',
          'Winnetou legt zijn hand op het graf.',
          lmPos('comanche_grave', 4, -4),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'Ook al vluchten de Meltons terug naar Amerika — de schaduw van dit graf zal hen volgen tot in hun laatste schuilplaats.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b11_m05_jacht_moordenaar',
      bookId: 11,
      missionNumber: 55,
      bookMissionIndex: 5,
      title: 'Jacht op een Moordenaar',
      subtitle: 'Zandstorm-achtervolging op Thomas & Harry Melton',
      summary:
        'Achtervolg de Meltons dwars door een razende Sahara-zandstorm, bevrijd hun gijzelaars en drijf hen uit Afrika terug naar Mexico.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 16.5,
      weather: 'sandstorm',
      startPos: { x: -20, z: -135 },
      rewards: { money: 205, honor: 26 },
      stages: [
        stage(
          'b11_m05_s1',
          'mounted_chase',
          'Door de Razende Zandstorm',
          'Galoppeer naar de Duinpas waar de Meltons hun kamp hebben opgeslagen.',
          lmPos('melton_dune_pass', 30, 18)
        ),
        stage(
          'b11_m05_s2',
          'combat',
          'Slag in de Duinpas',
          'Breek door de bewaking van Thomas en Harry Melton en bevrijd de gevangenen!',
          lmPos('melton_dune_pass', 0, 0),
          {
            enemyGroup: enemies('Thomas Melton & Woestijnhuursoldaten', 'melton_guard', 6, {
              bossName: 'Thomas Melton',
              bossCharacterId: 'thomas_melton',
            }),
          }
        ),
        stage(
          'b11_m05_s3',
          'dialogue',
          'Afscheid van Krüger Bei',
          'De gegijzelde familie is veilig terug in Tunis, maar de Meltons ontsnappen op een smokkelschip naar Mexico.',
          lmPos('tunis_harbor', 0, 8),
          {
            dialogueLines: [
              line(
                'Krüger Bei',
                'Mijn paleis en mijn hart staan altijd open voor jullie, Old Shatterhand en Winnetou! Maak daar in het Oerwoudslot voorgoed een eind aan die boeven!',
                'Commandant van Tunis',
                '#e0b44c'
              ),
            ],
          }
        ),
        stage(
          'b11_m05_s4',
          'travel',
          'Scheep naar Amerika',
          'Keer terug naar de havenkade van Tunis voor de overtocht naar de finale in Mexico en het Wilde Westen.',
          lmPos('tunis_harbor', -12, 18)
        ),
      ],
    },
    {
      id: 'b11_m06_oase_sahara',
      bookId: 11,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Zandstorm bij de Bedoeïenenoase',
      subtitle: 'De laatste jacht met Krüger Bei door de Sahara',
      summary:
        'Nog één keer doorkruisen Old Shatterhand, Winnetou en de machtige Krüger Bei de hete duinen van de Sahara om de laatste bondgenoten van de Meltons uit te schakelen.',
      region: 'sahara',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'kruger_bei'],
      timeOfDay: 16.0,
      weather: 'sandstorm',
      startPos: { x: 60, z: 0 },
      rewards: { money: 170, honor: 24 },
      stages: [
        stage('b11_m06_s1', 'track', 'Kameelsporen in de Duinen', 'Volg het spoor van Meltons handlangers voordat de zandstorm alles uitwist.', lmPos('melton_dune_pass', 30, 32), { trackStart: { x: 75, z: -15 } }),
        stage('b11_m06_s2', 'hunt', 'Woestijnproviand', 'Vind voedsel bij de rand van de oase.', lmPos('bedouin_oasis', -25, 22), { wildlifeType: 'camel', count: 1, radius: 42 }),
        stage('b11_m06_s3', 'mounted_chase', 'Rit door de Duinenpas', 'Galoppeer naast Krüger Bei de duinenpas in.', lmPos('melton_dune_pass', 0, 8), { radius: 26 }),
        stage('b11_m06_s4', 'combat', 'Bedoeïenen-overvallers', 'Breek door de laatste linie in het zand.', lmPos('melton_dune_pass', 0, -4), { enemyGroup: enemies('Woestijnrovers', 'bedouin', 5) }),
        stage('b11_m06_s5', 'dialogue', 'Krüger Bei\'s Eeuwige Vriendschap', 'Afscheid aan de rand van de Sahara.', lmPos('kruger_bei_palace', 0, 12), {
          dialogueLines: [
            line('Krüger Bei', 'Mijn paleis staat altijd open voor Winnetou en Old Shatterhand. Goede reis naar het Wilde Westen!', 'Machtige Bei van Tunis', '#d4a853'),
          ],
        }),
      ],
    },
  ],
};

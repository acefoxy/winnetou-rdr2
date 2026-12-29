import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_05_OASE_LLANO: BookDef = {
  id: 5,
  number: 5,
  title: 'De oase in de Llano Estacado',
  originalTitle: 'Old Surehand I',
  subtitle: 'Old Surehand, Old Wabble & de bevrijding uit het Comanche-kamp',
  summary:
    'Terug in de zoutwoestijn met Hobble-Frank, Bob, Old Wabble en Bloody Fox kruis je het pad van de nobele Old Surehand en Apanatschka. Wanneer Dan Etters en Old Wabbles verraad hen in handen van Vupa-Umugi spelen, volgt een spectaculaire bevrijdingsactie.',
  primaryRegion: 'llano',
  featuredCharacters: [
    'old_shatterhand',
    'winnetou',
    'old_wabble',
    'old_surehand',
    'hobble_frank',
    'bob',
    'apanatschka',
    'bloody_fox',
    'dan_etters',
  ],
  sideQuest: {
    id: 'sq_b05_desert_rescue',
    bookId: 5,
    title: 'Verdwaalde Reiziger in de Llano',
    region: 'llano',
    landmarkId: 'bloody_fox_oasis',
    description: 'Bevrijd een karavaanreiziger nabij de oude stakenroute en begeleid hem naar de Cactusoase.',
    type: 'rescue',
    rewardMoney: 105,
    rewardHonor: 18,
  },
  missions: [
    {
      id: 'b05_m01_naar_cactusoase',
      bookId: 5,
      missionNumber: 21,
      bookMissionIndex: 1,
      title: 'Naar de Cactusoase',
      subtitle: 'Hereniging met Old Wabble, Hobble-Frank & Bob',
      summary:
        'Je doorkruist de verzengende Llano Estacado samen met de nukkige cowboykoning Old Wabble, Hobble-Frank en Bob op weg naar Bloody Fox\' oase.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['hobble_frank', 'bob', 'old_wabble', 'bloody_fox'],
      timeOfDay: 14.5,
      weather: 'clear',
      startPos: { x: 245, z: 165 },
      rewards: { money: 95, honor: 14 },
      stages: [
        stage(
          'b05_m01_s1',
          'travel',
          'Uitzicht op de Zoutvlakte',
          'Begin de tocht vanaf de Zoutvlakte-uitkijk richting de oase.',
          lmPos('salt_outlook', -25, -18)
        ),
        stage(
          'b05_m01_s2',
          'dialogue',
          'Old Wabbles Hoogmoed',
          'De oude cowboykoning schept op over zijn verleden, terwijl Hobble-Frank hem fijntjes plaagt.',
          lmPos('salt_outlook', -28, -22),
          {
            dialogueLines: [
              line(
                'Old Wabble',
                'Ik ben de koning der cowboys! Geen enkele jongeling — ook geen Old Shatterhand — vertelt mij hoe ik een spoor moet lezen!',
                'Cowboykoning',
                '#9c7850'
              ),
              line(
                'Hobble-Frank',
                'Nou nou, majesteit, als ik u een Saksisch advies mag geven: in de woestijn regeert niet de trots, maar het water!',
                'Westman',
                '#9c7840'
              ),
            ],
          }
        ),
        stage(
          'b05_m01_s3',
          'track',
          'Water vinden in de Llano',
          'Volg het vage cactussen-spoor met Spoorzoekersblik [G] naar de geheime bron.',
          lmPos('bloody_fox_oasis', 48, 22),
          { trackStart: { x: 185, z: 115 } }
        ),
        stage(
          'b05_m01_s4',
          'travel',
          'Binnenkomst in de Cactusoase',
          'Bereik de schaduwrijke bron van Bloody Fox.',
          lmPos('bloody_fox_oasis', 0, 8)
        ),
      ],
    },
    {
      id: 'b05_m02_spoor_surehand',
      bookId: 5,
      missionNumber: 22,
      bookMissionIndex: 2,
      title: 'Het Spoor van Old Surehand',
      subtitle: 'Ontmoeting met Old Surehand & Apanatschka',
      summary:
        'Twee mysterieuze ruiters naderen de oase: Old Surehand, de schutter met de zekere hand, en zijn trouwe jonge Comanche-vriend Apanatschka.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka', 'bloody_fox'],
      timeOfDay: 20.5,
      weather: 'clear',
      startPos: { x: 25, z: 58 },
      rewards: { money: 115, honor: 16 },
      stages: [
        stage(
          'b05_m02_s1',
          'dialogue',
          'De Schutter met de Zekere Hand',
          'Old Surehand en Apanatschka zoeken schuilplaats in de oase.',
          lmPos('bloody_fox_oasis', -6, -4),
          {
            dialogueLines: [
              line(
                'Old Surehand',
                'Ik jaag op de schurk die mijn familie verwoestte — een man die zich Generaal Douglas noemt, maar eigenlijk Dan Etters heet.',
                'Westman',
                '#d1a447'
              ),
              line(
                'Apanatschka',
                'Zijn krijgers volgen ons door de hele Llano. Onze geweren en Winnetou\'s raad zijn nu harder nodig dan ooit.',
                'Comanche-aanvoerder',
                '#3b8c80'
              ),
            ],
          }
        ),
        stage(
          'b05_m02_s2',
          'stealth_eavesdrop',
          'Spionnen aan de Oase-rand',
          'Sluip [C] door de cactussen om Dan Etters\' verkenners te beluisteren.',
          lmPos('bloody_fox_oasis', 62, -45),
          { stealthRequired: true }
        ),
        stage(
          'b05_m02_s3',
          'disarm_deadeye',
          'Verkenners Uitschakelen',
          'Gebruik Scherpschutterblik [R] om de verkenners van Etters stil uit te schakelen.',
          lmPos('bloody_fox_oasis', 68, -50),
          { enemyGroup: enemies('Verkenners van Generaal Douglas', 'bandit', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b05_m02_s4',
          'hunt',
          'Nachtelijke Jacht',
          'Drijf de jagende coyote-wolven bij de oaserand uiteen.',
          lmPos('bloody_fox_oasis', 90, -85),
          { wildlifeType: 'wolf', count: 2, radius: 42 }
        ),
      ],
    },
    {
      id: 'b05_m03_generaal_douglas',
      bookId: 5,
      missionNumber: 23,
      bookMissionIndex: 3,
      title: 'De Val van Generaal Douglas',
      subtitle: 'Hinderlaag van Dan Etters & Vupa-Umugi',
      summary:
        'Dan Etters lokt Old Surehand in een dodelijke val bij de Comanches van opperhoofd Vupa-Umugi.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'old_surehand', 'apanatschka'],
      timeOfDay: 11.0,
      weather: 'dust_storm',
      startPos: { x: 140, z: -60 },
      rewards: { money: 130, honor: 18 },
      stages: [
        stage(
          'b05_m03_s1',
          'travel',
          'Naar de Kloof van Vupa-Umugi',
          'Rijd met Old Surehand richting het Comanche-kamp.',
          lmPos('comanche_vupa', -70, 55)
        ),
        stage(
          'b05_m03_s2',
          'combat',
          'De Hinderlaag van Etters',
          'Vecht je door de eerste ring Comanche-krijgers en bandieten heen!',
          lmPos('comanche_vupa', -58, 45),
          { enemyGroup: enemies('Etters & Comanche-krijgers', 'comanche', 5) }
        ),
        stage(
          'b05_m03_s3',
          'cutscene',
          'Old Surehand Gevangen',
          'Tijdens het stof van het gevecht wordt Old Surehand omsingeld en meegevoerd.',
          lmPos('comanche_vupa', -35, 25),
          {
            dialogueLines: [
              line(
                'Dan Etters',
                'Bind hem op de martelpaal! Niemand redt Old Surehand nu nog!',
                'Generaal Douglas',
                '#c0392b'
              ),
              line(
                'Old Wabble',
                'Pah... ik trek mijn eigen plan wel. Ik ga niet sterven voor een paar snotneuzen!',
                'Cowboykoning',
                '#9c7850'
              ),
            ],
          }
        ),
        stage(
          'b05_m03_s4',
          'travel',
          'Tactische Terugtocht',
          'Verzamel je metgezellen op veilige afstand van het Comanche-kamp.',
          lmPos('bloody_fox_oasis', 110, -45)
        ),
      ],
    },
    {
      id: 'b05_m04_wabble_verraad',
      bookId: 5,
      missionNumber: 24,
      bookMissionIndex: 4,
      title: 'Old Wabbles Verraad',
      subtitle: 'Spoorzoeken in een razende zandstorm',
      summary:
        'Verblind door jaloezie en hoogmoed loopt Old Wabble over naar Dan Etters. Achtervolg het spoor dwars door een zandstorm voordat het te laat is.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'apanatschka', 'hobble_frank'],
      timeOfDay: 16.5,
      weather: 'sandstorm',
      startPos: { x: 115, z: -45 },
      rewards: { money: 140, honor: 20 },
      stages: [
        stage(
          'b05_m04_s1',
          'investigate',
          'Bewijs van Verraad',
          'Onderzoek het achtergelaten kamp van Old Wabble.',
          { x: 130, z: -72 },
          { clueText: 'Old Wabble heeft jullie positie verklapt en rijdt rechtstreeks naar het Comanche-kamp!' }
        ),
        stage(
          'b05_m04_s2',
          'track',
          'Spoor door de Zandstorm',
          'Volg het verwaaiende hoefspoor met Spoorzoekersblik [G].',
          lmPos('comanche_vupa', -48, 30),
          { trackStart: { x: 145, z: -85 } }
        ),
        stage(
          'b05_m04_s3',
          'mounted_chase',
          'Tegen de Klok in',
          'Rijd snel naar de achterkant van het kamp van Vupa-Umugi.',
          lmPos('comanche_vupa', -24, -18)
        ),
        stage(
          'b05_m04_s4',
          'combat',
          'Wachtpost bij de Achterkloof',
          'Schakel de bewakers uit om de nachtelijke redding voor te bereiden.',
          lmPos('comanche_vupa', -16, -24),
          { enemyGroup: enemies('Comanche-buitenwacht', 'comanche', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b05_m05_bevrijding_surehand',
      bookId: 5,
      missionNumber: 25,
      bookMissionIndex: 5,
      title: 'De Bevrijding van Old Surehand',
      subtitle: 'Nachtelijke sluipoperatie & ontsnapping',
      summary:
        'Samen met Winnetou en Apanatschka snijd je Old Surehand los van de martelpaal en ontsnap je dwars door de slapende Llano Estacado.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'apanatschka', 'old_surehand', 'bloody_fox'],
      timeOfDay: 2.0,
      weather: 'clear',
      startPos: { x: 215, z: -185 },
      rewards: { money: 190, honor: 26 },
      stages: [
        stage(
          'b05_m05_s1',
          'stealth_eavesdrop',
          'Geruisloos het Kamp in',
          'Sluip [C] langs de wachtvuren naar de martelpaal.',
          lmPos('comanche_vupa', 0, 8),
          { stealthRequired: true }
        ),
        stage(
          'b05_m05_s2',
          'disarm_deadeye',
          'De Wachters bij de Paal',
          'Schakel de laatste twee schildwachten razendsnel uit met Scherpschutterblik [R].',
          lmPos('comanche_vupa', 0, 0),
          { enemyGroup: enemies('Paalwachters', 'comanche', 4, { nonLethalBonus: true }) }
        ),
        stage(
          'b05_m05_s3',
          'dialogue',
          'Losgesneden!',
          'Winnetou snijdt Old Surehands boeien door.',
          lmPos('comanche_vupa', 4, -4),
          {
            dialogueLines: [
              line(
                'Old Surehand',
                'Mijn broeders... jullie kwamen midden door de hel voor mij. Dit vergeet ik mijn leven lang niet!',
                'Westman',
                '#d1a447'
              ),
              line(
                'Winnetou',
                'Naar de paarden! Dan Etters en Old Wabble zijn gevlucht naar het Rotsgebergte — daar wacht de afrekening.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
            ],
          }
        ),
        stage(
          'b05_m05_s4',
          'mounted_chase',
          'Ontsnapping naar de Oase',
          'Galoppeer in volle vaart terug naar de veilige Cactusoase van Bloody Fox!',
          lmPos('bloody_fox_oasis', 0, 6),
          { radius: 28 }
        ),
      ],
    },
    {
      id: 'b05_m06_stakers_llano',
      bookId: 5,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'De Wegwijzer-Palen van de Llano',
      subtitle: 'De verraderlijke stakingen van de Llano Estacado herstellen',
      summary:
        'De "Stakers" hebben de houten wegwijzerpalen verplaatst om karavanen de dood in te sturen. Met Bloody Fox en je theodoliet zet je de echte route door de woestijn weer uit.',
      region: 'llano',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'bloody_fox', 'hobble_frank'],
      timeOfDay: 8.5,
      weather: 'dust_storm',
      startPos: { x: -20, z: 65 },
      rewards: { money: 150, honor: 24 },
      stages: [
        stage('b05_m06_s1', 'dialogue', 'Bloody Fox\' Waarschuwing', 'Bloody Fox toont de valse wegwijzers die naar de zoutvlakte leiden.', lmPos('bloody_fox_oasis', -6, 12), {
          dialogueLines: [
            line('Bloody Fox', 'De Stakers hebben alle palen verzet. Wie ze volgt verdorst binnen twee dagen in de Llano.', 'Heer der Oase', '#c93a32'),
            line('Old Shatterhand', 'Met mijn theodoliet en sterrenpeiling zetten we de echte route weer kaarsrecht uit!', 'Westman', '#d4a853'),
          ],
        }),
        stage('b05_m06_s2', 'survey', 'Woestijnroute Uitpeilen (3 Palen)', 'Stel de theodoliet op [F] en zet de drie veilige waterpalen opnieuw uit.', lmPos('geier_stakes', 20, -10), {
          surveyPoints: [
            { x: -222, z: 184, label: 'Waterpaal W1 — Cactusoase-Peiling' },
            { x: -195, z: 162, label: 'Waterpaal W2 — Rode Zandrug' },
            { x: -168, z: 145, label: 'Waterpaal W3 — Bronnenkoers' },
          ],
        }),
        stage('b05_m06_s3', 'track', 'Spoor van de Stakers', 'Volg de verse sporen van de bende die de karavanen in de val lokte.', lmPos('sioux_llano_camp', 45, 55), { trackStart: { x: -168, z: 145 } }),
        stage('b05_m06_s4', 'stealth_eavesdrop', 'Valstrik Afluisteren', 'Hurk [C] en beluister het plan van de Stakers bij hun tent.', lmPos('sioux_llano_camp', 18, 22), { stealthRequired: true }),
        stage('b05_m06_s5', 'disarm_deadeye', 'De Stakers Ontwapenen', 'Schakel de bende uit met Scherpschutterblik [R] (+Eer).', lmPos('sioux_llano_camp', 8, 12), { enemyGroup: enemies('Llano-Stakers', 'bandit', 5, { nonLethalBonus: true }) }),
        stage('b05_m06_s6', 'dialogue', 'Veilige Passage door de Llano', 'De route naar de Cactusoase is gered.', lmPos('bloody_fox_oasis', 0, 8), {
          dialogueLines: [
            line('Bloody Fox', 'Duizenden reizigers danken hun leven aan jullie peiling, Old Shatterhand!', 'Heer der Oase', '#c93a32'),
          ],
        }),
      ],
    },
  ],
};

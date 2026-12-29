import type { BookDef } from '../../types';
import { enemies, line, lmPos, stage } from './helpers';

export const BOOK_04_ZWARTE_MUSTANG: BookDef = {
  id: 4,
  number: 4,
  title: 'De Zwarte Mustang',
  originalTitle: 'Halbblut / Der Schwarze Mustang',
  subtitle: 'De Halfbloed & de overval op de Pacific Railroad',
  summary:
    'De sluwe halfbloed Ik-Senanda werkt in het geheim samen met Comanche-opperhoofd Tokvi-Kava (de Zwarte Mustang) om de nieuwe spoorlijn te vernietigen. Met Hobble-Frank en Sans-Ear voorkom je een treinramp.',
  primaryRegion: 'prairie',
  featuredCharacters: ['old_shatterhand', 'winnetou', 'hobble_frank', 'sans_ear', 'ik_senanda', 'tokvi_kava'],
  sideQuest: {
    id: 'sq_b04_rail_patrol',
    bookId: 4,
    title: 'Patrouille langs de Rails',
    region: 'prairie',
    landmarkId: 'rail_camp',
    description: 'Schakel saboteurs uit die dwarsliggers bij de Oostelijke Spoorbrug proberen te vernielen.',
    type: 'bounty',
    rewardMoney: 95,
    rewardHonor: 15,
  },
  missions: [
    {
      id: 'b04_m01_spoorweg_gevaar',
      bookId: 4,
      missionNumber: 16,
      bookMissionIndex: 1,
      title: 'Spoorweg in Gevaar',
      subtitle: 'Sabotage langs de lijn met Hobble-Frank',
      summary:
        'Ingenieur Timpe roept je hulp in: langs het nieuwe spoortracé verdwijnen explosieven en duiken verdachte Comanche-verkenners op.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'hobble_frank'],
      timeOfDay: 11.5,
      weather: 'clear',
      startPos: { x: 85, z: 95 },
      rewards: { money: 95, honor: 14 },
      stages: [
        stage(
          'b04_m01_s1',
          'travel',
          'Inspectie bij het Spoorwegkamp',
          'Rijd naar het Pacific Railroad kamp en spreek met de ingenieurs.',
          lmPos('rail_camp', 0, 8)
        ),
        stage(
          'b04_m01_s2',
          'investigate',
          'Gestolen Explosieven',
          'Doorzoek het materiaaldepot op sporen van sabotage.',
          lmPos('rail_camp', 22, -10),
          { clueText: 'Drie kisten buskruit ontbreken — en de sporen wijzen naar de kleren van een halfbloed gids!' }
        ),
        stage(
          'b04_m01_s3',
          'track',
          'Volg het Spoor langs de Rails',
          'Gebruik Spoorzoekersblik [G] om het spoor oostwaarts richting de spoorbrug te volgen.',
          lmPos('rail_bridge_east', -55, -20),
          { trackStart: { x: 135, z: 35 } }
        ),
        stage(
          'b04_m01_s4',
          'combat',
          'Saboteurs onderscheppen',
          'Stop de handlangers die de rails bij de bocht proberen op te blazen.',
          lmPos('rail_bridge_east', -35, -10),
          { enemyGroup: enemies('Spoorwegsaboteurs', 'bandit', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b04_m02_halfbloed',
      bookId: 4,
      missionNumber: 17,
      bookMissionIndex: 2,
      title: 'De Halfbloed Ik-Senanda',
      subtitle: 'Ontmoeting met Sans-Ear',
      summary:
        'De oorloze veteraan Sans-Ear ontmaskert samen met jou de dubbele rol van Ik-Senanda.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sans_ear', 'hobble_frank'],
      timeOfDay: 16.0,
      weather: 'dust_storm',
      startPos: { x: 185, z: 120 },
      rewards: { money: 110, honor: 16 },
      stages: [
        stage(
          'b04_m02_s1',
          'dialogue',
          'Waarschuwing van Sans-Ear',
          'Sans-Ear kent het gezicht van de verrader Ik-Senanda.',
          lmPos('rail_camp', 60, 45),
          {
            dialogueLines: [
              line(
                'Sans-Ear',
                'Ik heb misschien geen oren meer, maar mijn ogen zien scherp genoeg: die zogenaamd trouwe gids Ik-Senanda spioneert voor de Zwarte Mustang.',
                'Westman',
                '#877662'
              ),
              line(
                'Hobble-Frank',
                'Een psychologische wolf in schaapskleren! Kom, we pakken hem bij zijn kladden!',
                'Westman',
                '#9c7840'
              ),
            ],
          }
        ),
        stage(
          'b04_m02_s2',
          'stealth_eavesdrop',
          'Geheime Ontmoeting',
          'Sluip [C] langs de heuvel om Ik-Senanda en een Comanche-bode af te luisteren.',
          lmPos('rail_bridge_east', -12, 35),
          { stealthRequired: true }
        ),
        stage(
          'b04_m02_s3',
          'mounted_chase',
          'Achtervolging van de Spion',
          'Ik-Senanda vlucht! Achtervolg hem te paard naar de oostelijke brug.',
          lmPos('rail_bridge_east', 20, -15),
          { radius: 24 }
        ),
        stage(
          'b04_m02_s4',
          'disarm_deadeye',
          'Handlangers Ontwapenen',
          'Schakel de Comanche-wachters uit die Ik-Senanda\'s aftocht dekken.',
          lmPos('rail_bridge_east', 10, -8),
          { enemyGroup: enemies('Escorte van Ik-Senanda', 'comanche', 4, { nonLethalBonus: true }) }
        ),
      ],
    },
    {
      id: 'b04_m03_kloof_tokvi_kava',
      bookId: 4,
      missionNumber: 18,
      bookMissionIndex: 3,
      title: 'In de Kloof van Tokvi-Kava',
      subtitle: 'Verkenning van het bergkamp',
      summary:
        'Besluip het verborgen kamp van Tokvi-Kava (de Zwarte Mustang) om de ontvoerde ingenieurs te lokaliseren.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sans_ear'],
      timeOfDay: 23.0,
      weather: 'clear',
      startPos: { x: 240, z: -40 },
      rewards: { money: 120, honor: 18 },
      stages: [
        stage(
          'b04_m03_s1',
          'track',
          'Spoor van de Zwarte Mustang',
          'Volg het nachtelijke hoefspoor vanaf de spoorlijn richting het noordoosten.',
          { x: 350, z: -120 },
          { trackStart: { x: 265, z: -60 } }
        ),
        stage(
          'b04_m03_s2',
          'stealth_eavesdrop',
          'Afluisteren bij de Wachtvuren',
          'Kom gehurkt dichterbij [C] zonder alarm te slaan.',
          { x: 380, z: -145 },
          { stealthRequired: true }
        ),
        stage(
          'b04_m03_s3',
          'investigate',
          'Overvalplan Ontdekt',
          'Bestudeer de geschetste spoorlijnkaart naast de hoofdtent.',
          { x: 392, z: -158 },
          { clueText: 'De Zwarte Mustang valt morgenvroeg de stoomtrein aan bij de Oostelijke Spoorbrug!' }
        ),
        stage(
          'b04_m03_s4',
          'travel',
          'Snel naar de Spoorbrug',
          'Verlaat het kamp en rijd in volle galop naar de spoorbrug voordat de trein arriveert.',
          lmPos('rail_bridge_east', 0, 12)
        ),
      ],
    },
    {
      id: 'b04_m04_treinoverval',
      bookId: 4,
      missionNumber: 19,
      bookMissionIndex: 4,
      title: 'De Treinoverval Verijdeld',
      subtitle: 'Actie naast de rijdende Pacific Railroad-stoomtrein',
      summary:
        'De stoomtrein nadert op volle snelheid! Galoppeer naast de rails, ontmantel de explosieven en sla de Comanche-overval van Tokvi-Kava af.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sans_ear', 'hobble_frank'],
      timeOfDay: 8.5,
      weather: 'clear',
      startPos: { x: 385, z: 225 },
      rewards: { money: 160, honor: 24 },
      stages: [
        stage(
          'b04_m04_s1',
          'mounted_chase',
          'Race naast de Stoomtrein',
          'Galoppeer in volle vaart naast de aanstormende stoomtrein naar de Oostelijke Spoorbrug!',
          lmPos('rail_bridge_east', 20, 8),
          { setPiece: 'steam_train', radius: 28 }
        ),
        stage(
          'b04_m04_s2',
          'investigate',
          'Lont bij de Brug',
          'Snijd de brandende lont van de dynamietlading op de spoorbrug door.',
          lmPos('rail_bridge_east', 0, 0),
          { setPiece: 'steam_train', clueText: 'De lont is gedoofd! De stoomtrein dendert veilig over de brug!' }
        ),
        stage(
          'b04_m04_s3',
          'combat',
          'Aanval op de Trein',
          'Verdedig de locomotief en passagiers tegen de bestormende Comanches!',
          lmPos('rail_bridge_east', -12, 12),
          { enemyGroup: enemies('Tokvi-Kava\'s Ruiters', 'comanche', 6, { mounted: true }), setPiece: 'steam_train' }
        ),
        stage(
          'b04_m04_s4',
          'dialogue',
          'De Reizigers zijn Gered',
          'De machinist blaast op de stoomfluit uit dankbaarheid.',
          lmPos('rail_bridge_east', -18, 10),
          {
            dialogueLines: [
              line(
                'Winnetou',
                'De trein is veilig, broeder — maar Tokvi-Kava en Ik-Senanda zijn nog niet verslagen.',
                'Groot Opperhoofd',
                '#c93a32'
              ),
              line(
                'Old Shatterhand',
                'Vanavond beëindigen we dit voorgoed.',
                'Westman',
                '#d4a853'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b04_m05_einde_zwarte_mustang',
      bookId: 4,
      missionNumber: 20,
      bookMissionIndex: 5,
      title: 'Het Einde van de Zwarte Mustang',
      subtitle: 'Duel met Ik-Senanda en Tokvi-Kava',
      summary:
        'De beslissende nachtelijke aanval om de ingenieurs te bevrijden, met een vuistslag-confrontatie tegen Ik-Senanda en een eervol duel met de Zwarte Mustang.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'sans_ear', 'hobble_frank'],
      timeOfDay: 20.5,
      weather: 'rain',
      startPos: { x: 315, z: -90 },
      rewards: { money: 185, honor: 25 },
      stages: [
        stage(
          'b04_m05_s1',
          'travel',
          'Naar de Schuilplaats',
          'Rijd naar het regenachtige kamp ten noordoosten van de spoorlijn.',
          { x: 365, z: -140 }
        ),
        stage(
          'b04_m05_s2',
          'duel',
          'Ik-Senanda Neerslaan',
          'Geef de verrader Ik-Senanda een onvergetelijke Shatterhand-vuistslag!',
          { x: 380, z: -155 },
          {
            enemyGroup: enemies('Ik-Senanda & Wachters', 'comanche', 3, {
              bossName: 'Ik-Senanda',
              bossCharacterId: 'ik_senanda',
              nonLethalBonus: true,
            }),
          }
        ),
        stage(
          'b04_m05_s3',
          'duel',
          'Duel met de Zwarte Mustang',
          'Confronteer opperhoofd Tokvi-Kava in een beslissende strijd.',
          { x: 398, z: -162 },
          {
            enemyGroup: enemies('Tokvi-Kava', 'comanche', 4, {
              bossName: 'Tokvi-Kava',
              bossCharacterId: 'tokvi_kava',
            }),
          }
        ),
        stage(
          'b04_m05_s4',
          'dialogue',
          'Spoorweg Vrij',
          'De gevangen ingenieurs worden bevrijd en vrede keert terug langs de lijn.',
          lmPos('rail_camp', 0, 0),
          {
            dialogueLines: [
              line(
                'Hobble-Frank',
                'De Zwarte Mustang is afgezadelde geschiedenis! Dat noem ik nou klassieke overwinning!',
                'Westman',
                '#9c7840'
              ),
              line(
                'Sans-Ear',
                'Goede reis verder, kameraden. Onze paden kruisen elkaar vast nog eens.',
                'Westman',
                '#877662'
              ),
            ],
          }
        ),
      ],
    },
    {
      id: 'b04_m06_spoorweg_meting',
      bookId: 4,
      missionNumber: 0,
      bookMissionIndex: 6,
      title: 'Herstel van het Spoorwegtracé',
      subtitle: 'Opnieuw landmeten met Hobble-Frank & Sans-Ear',
      summary:
        'De Zwarte Mustang en zijn Comanches hebben de piketpalen langs de oostelijke spoorbrug weggerukt. Met de theodoliet herstel je het volledige tracé en beveilig je de brug.',
      region: 'prairie',
      protagonist: 'old_shatterhand',
      companions: ['winnetou', 'hobble_frank', 'sans_ear'],
      timeOfDay: 10.5,
      weather: 'clear',
      startPos: { x: 300, z: 195 },
      rewards: { money: 145, honor: 20 },
      stages: [
        stage('b04_m06_s1', 'travel', 'Inspectie bij de Oostbrug', 'Rijd naar de oostelijke spoorbrug waar de ingenieurs hulp vragen.', lmPos('rail_bridge_east', -18, 22)),
        stage('b04_m06_s2', 'investigate', 'Gesaboteerde Meetstokken', 'Bekijk de omvergeworpen jalonstokken langs de rivieroever.', lmPos('rail_bridge_east', -10, 12), { clueText: 'Comanche-bijlen hebben alle piketpalen omgehakt — het hele tracé moet opnieuw worden gemeten!' }),
        stage('b04_m06_s3', 'survey', 'Brugtracé Opnieuw Uitmeten', 'Gebruik je theodoliet [F] bij elke rood-witte jalonstok en sla 3 nieuwe piketpalen.', lmPos('rail_bridge_east', 0, 10), {
          surveyPoints: [
            { x: 326, z: 178, label: 'Brugpeil P1 — Westelijk Landhoofd' },
            { x: 350, z: 162, label: 'Brugpeil P2 — Middenoverspanning' },
            { x: 372, z: 148, label: 'Brugpeil P3 — Oostelijke Dijk' },
          ],
        }),
        stage('b04_m06_s4', 'stealth_eavesdrop', 'Verkenners in het Riet', 'Hurk [C] en luister de achtergebleven spoorweg-saboteurs af.', lmPos('rail_bridge_east', 32, -22), { stealthRequired: true }),
        stage('b04_m06_s5', 'defend', 'Verdedig de Nieuwe Piketpalen', 'Sla de Comanche-aanval op het herstelde tracé af.', lmPos('rail_bridge_east', 18, -8), { enemyGroup: enemies('Comanche-saboteurs', 'comanche', 5) }),
        stage('b04_m06_s6', 'dialogue', 'De Eerste Stoomtrein Kan Rijden', 'Sans-Ear en Hobble-Frank vieren de veilige brug.', lmPos('rail_bridge_east', 0, 6), {
          dialogueLines: [
            line('Hobble-Frank', 'Dat heb je met Duitse grondigheid gemeten, Old Shatterhand! Geen millimeter scheef!', 'Westman', '#9e845c'),
            line('Old Shatterhand', 'Nu kan de spoorlijn eindelijk verder — en de vrede keert terug.', 'Westman', '#d4a853'),
          ],
        }),
      ],
    },
  ],
};

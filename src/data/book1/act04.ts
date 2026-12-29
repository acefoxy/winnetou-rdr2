import type { MissionDef } from '../../types';
import { act, at, duel, fight, mission, ride, say, stalk } from './dsl';

/**
 * ACTE 4 — Kiowa-Hinderlaag, De Haarlok & Gevangenschap (4 missies · 27 minimissies)
 */
export const ACT_04_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m12_overval_apachen',
      title: 'De Overval op de Apachen',
      subtitle: 'Hinderlaag bij de rivierbocht onder strikte eercode',
      summary:
        'Tangua\'s Kiowa\'s vallen een klein kamp van de Apachen aan en nemen Intschu-tschuna en Winnetou gevangen. Old Shatterhand weigert één enkele Apache te verwonden.',
      region: 'prairie',
      start: { x: -185, z: 120 },
      time: 15.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 55,
      honor: 14,
    },
    [
      ride(
        'Met de Kiowa\'s naar de rivierbocht',
        'Rijd zwijgend mee in de richting van het kleine Apache-kamp.',
        at('kiowa_camp', -38, -28)
      ),
      stalk(
        'Poging om de Apachen te waarschuwen',
        'Sluip langs de rand van de heuvel om zonder argwaan een waarschuwingssignaal te geven.',
        at('kiowa_camp', -54, -42)
      ),
      fight(
        'Overval zonder bloedbad',
        'Verdedig jezelf en ontwapen aanvallers zonder op de Apachen te schieten (+Eer).',
        at('kiowa_camp', -62, -48),
        'kiowa',
        4,
        'Kiowa-aanvallers'
      ),
      act(
        'Intschu-tschuna & Winnetou geboeid',
        'Kijk machteloos toe hoe de twee Apachen worden overmeesterd en naar het Kiowa-kamp gesleept [F].',
        at('kiowa_camp', -52, -40)
      ),
      say(
        'Besluit tot nachtelijke redding',
        'Terug aan de rand van het Kiowa-kamp smeed je met Sam een gewaagd plan.',
        at('kiowa_camp', 48, 22),
        [
          ['Old Shatterhand', 'Die twee edele mannen sterven niet aan Tangua\'s martelpaal. Vannacht snijd ik hun riemen door!'],
          ['Sam Hawkens', 'Een waaghalsstuk, als ik me niet vergis — maar reken op mij en mijn oude Liddy!'],
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m13_haarlok',
      title: 'De Nachtelijke Redding & Winnetou\'s Haarlok',
      subtitle: 'Sluipen in het donker & het beslissende bewijsstuk',
      summary:
        'In het holst van de nacht maak je je gezicht zwart met as, sluip je langs de wachters, snijd je Intschu-tschuna en Winnetou los — én knip je stiekem één haarlok van Winnetou af als onweerlegbaar bewijs.',
      region: 'prairie',
      start: { x: -165, z: 145 },
      time: 23.5,
      companions: ['sam_hawkens'],
      money: 80,
      honor: 24,
    },
    [
      act(
        'Gezicht donker maken met as',
        'Wacht tot het kamp slaapt, doe je sporen uit en smeer as op je gezicht [F].',
        at('kiowa_camp', 42, 26)
      ),
      stalk(
        'Voorbij de buitenste wachters',
        'Hurk [C] en sluip geruisloos door het hoge gras langs de Kiowa-kijkkegels.',
        at('kiowa_camp', 24, 18)
      ),
      stalk(
        'Patrouille weglokken',
        'Gebruik het lokfluitje [B] om de patrouillerende krijger bij de tenten weg te lokken.',
        at('kiowa_camp', 14, 10)
      ),
      stalk(
        'Bewaker bij de martelpalen',
        'Schakel de bewaker stil uit met een Shatterhand-knockout [F] zonder alarm te slaan.',
        at('kiowa_camp', 2, 2)
      ),
      act(
        'Riemen van Intschu-tschuna doorsnijden',
        'Snijd geluidloos de leren boeien van het oude opperhoofd door in het duister [F].',
        at('kiowa_camp', -4, -4)
      ),
      act(
        'Boeien van Winnetou doorsnijden',
        'Bevrijd de jonge Winnetou zonder dat hij jouw gezicht kan zien [F].',
        at('kiowa_camp', -6, -6)
      ),
      act(
        'De Haarlok van Winnetou',
        'Knip stiekem een lok van Winnetou\'s zwarte haar af en berg die diep in je jaszak op [F]!',
        at('kiowa_camp', -6, -6),
        { addItem: 'winnetou_hairlock' }
      ),
      act(
        'Wapens en paarden losmaken',
        'Maak de paarden aan de rand van het kamp los zodat de Apachen kunnen ontkomen [F].',
        at('kiowa_camp', -18, 12)
      ),
      stalk(
        'Ongezien terug naar je eigen kamp',
        'Kruip stil door het donkere gras terug voordat de dageraad aanbreekt.',
        at('kiowa_camp', 42, 28)
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m14_knieschot_tangua',
      title: 'Tangua\'s Razernij & Het Schot door Beide Knieën',
      subtitle: 'De oorsprong van Tangua\'s eeuwige haat',
      summary:
        'Bij zonsopgang ontdekt Tangua de lege martelpalen en omsingelt het klaverblad. Om een slachting te voorkomen schiet Old Shatterhand het opperhoofd met uiterste precisie door beide knieën — niet dodelijk, wel voorgoed verlamd.',
      region: 'prairie',
      start: { x: -182, z: 132 },
      time: 6.8,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 80,
      honor: 18,
    },
    [
      say(
        'Tangua\'s ontdekking bij zonsopgang',
        'Het woedende opperhoofd beschuldigt de landmeters van verraad.',
        at('kiowa_camp', 18, 12),
        [
          ['Tangua', 'De Apachen zijn weg! De bleekgezichten hebben het mes geleend! Sterf, honden!'],
        ]
      ),
      act(
        'Omsingeling door Kiowa-krijgers',
        'Stap kalm tussen Sam, Dick, Will en de aanstormende krijgers in [F].',
        at('kiowa_camp', 16, 10)
      ),
      say(
        'Uitdaging om bloedbad te voorkomen',
        'Old Shatterhand weigert Tangua te doden, maar waarschuwt hem voor zijn schot.',
        at('kiowa_camp', 14, 8),
        [
          ['Old Shatterhand', 'Ik wil jouw bloed niet, Tangua — maar als je nog één stap zet, loop je nooit meer!'],
          ['Tangua', 'Pah! Een laffe hond durft niet te schieten!'],
        ]
      ),
      duel(
        'Het legendarische dubbele knieschot',
        'Paréer Tangua\'s aanval en schakel hem niet-dodelijk uit met het beroemde knieschot!',
        at('kiowa_camp', 10, 6),
        'Tangua',
        'tangua',
        { rep: { kiowas: -100 }, equipWeapon: 'baerentoeter' }
      ),
      fight(
        'Uitbreken naar de paarden',
        'Houd de geschrokken Kiowa-krijgers op afstand onder dekking van Sam, Dick en Will.',
        at('kiowa_camp', 30, 18),
        'kiowa',
        5,
        'Kiowa-krijgers'
      ),
      ride(
        'Vlucht naar het rivierkamp',
        'Galoppeer in volle vaart terug naar het landmeterskamp langs de rivier.',
        at('rail_camp', -20, 18)
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m15_wraak_apachen',
      title: 'De Wraak van de Apachen & Het Duel met Winnetou',
      subtitle: 'De steekwond, gevangenneming & koortsige mars',
      summary:
        'Honderden Apachen omsingelen het kamp. Rattler schiet in paniek, Winnetou valt aan (nog onwetend van de redding!) en Old Shatterhand wordt zwaargewond en ontwapend meegevoerd naar het Mescalero-pueblo.',
      region: 'prairie',
      start: { x: 96, z: 54 },
      time: 16.5,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 85,
      honor: 18,
    },
    [
      act(
        'Wagens barricaderen',
        'Schuif de voorraadwagens in een verdedigingskring rond het kamp [F].',
        at('rail_camp', -6, 10)
      ),
      say(
        'Rattler opent het vuur',
        'Old Shatterhand wil onderhandelen, maar de paniekerige Rattler verpest alles.',
        at('rail_camp', -6, 6),
        [
          ['Old Shatterhand', 'Niet schieten! Ik kan hen bewijzen dat wij niet hun vijanden zijn!'],
          ['Rattler', 'Schiet die rooie duivels neer!'],
        ]
      ),
      fight(
        'Verdediging onder eercode',
        'Ontwapen de aanvallers of sla ze bewusteloos — dood geen enkele Apache!',
        at('rail_camp', -12, -2),
        'kiowa',
        5,
        'Apache-aanvallers'
      ),
      duel(
        'Het mesduel met Winnetou',
        'Winnetou stormt op je af met zijn mes! Incasseer zijn snelle aanval maar sla hem eervol bewusteloos met je vuist!',
        at('rail_camp', -8, -8),
        'Winnetou',
        'winnetou',
        { equipWeapon: 'fists' }
      ),
      act(
        'Overmeesterd & ontwapend',
        'Intschu-tschuna\'s krijgers nemen je Berendoder, Colt, Bowie-mes, lasso en jas in beslag [F].',
        at('rail_camp', -6, -8),
        { lockWeapons: ['baerentoeter', 'colt_revolver', 'bowie_knife', 'lasso'] }
      ),
      ride(
        'De gevangenenmars in koorts',
        'Zwaargewond en gebonden word je naar de rode canyons van de Mescalero-Apachen gevoerd.',
        at('rail_camp', -55, -24),
        { narrationId: 'b1_koortsdromen', weather: 'dust_storm' }
      ),
      say(
        'Aankomst bij het Mescalero-pueblo',
        'Voor de terrassen van het adobe-pueblo stort Old Shatterhand uitgeput neer.',
        at('rail_camp', -64, -30),
        [
          ['Intschu-tschuna', 'Breng de blanke man naar het huis van mijn dochter Nscho-tschi. Hij sterft niet voordat de Grote Raad gesproken heeft!'],
        ]
      ),
    ]
  ),
];

import type { MissionDef } from '../../types';
import { act, at, cut, duel, look, mission, ride, say, stalk } from './dsl';

/**
 * ACTE 3 — Klekih-petra & De Bloedwraak (3 missies · 18 minimissies)
 */
export const ACT_03_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m09_drie_ruiters',
      title: 'De Drie Ruiters',
      subtitle: 'Intschu-tschuna, Winnetou & Klekih-petra',
      summary:
        'Drie indrukwekkende ruiters naderen het spoorwegkamp zonder getrokken wapens: het opperhoofd Intschu-tschuna, zijn jonge zoon Winnetou en hun blanke Duitse leermeester Klekih-petra.',
      region: 'prairie',
      start: { x: 118, z: 62 },
      time: 16.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 50,
      honor: 12,
      codex: ['codex_winnetou'],
    },
    [
      act(
        'Alarm in het spoorwegkamp',
        'Pak je verrekijker bij de wagens — drie rustige ruiters naderen uit het westen [F].',
        at('rail_camp', -12, 8)
      ),
      say(
        'Eerste aanblik van Winnetou',
        'Intschu-tschuna, de jonge Winnetou (zonder verentooi, met zijn Zilverbuks) en Klekih-petra houden stil.',
        at('rail_camp', -8, -4),
        [
          ['Intschu-tschuna', 'Mijn broederen, wij komen in vrede maar met ernstig woord.'],
          ['Winnetou', 'Mijn oog ziet een jonge blanke man wiens gezicht eerlijk is.'],
        ],
        { narrationId: 'b1_portret_winnetou' }
      ),
      say(
        'De eis der Apachen',
        'Intschu-tschuna eist dat het landmeten op de grond van zijn vaderen direct stopt.',
        at('rail_camp', -8, -6),
        [
          ['Intschu-tschuna', 'De ijzeren weg snijdt dwars door het land van de Mescalero-Apachen. Keer terug voordat er bloed vloeit!'],
          ['Bancroft', 'Wij hebben vergunning uit het oosten en stoppen voor niemand.'],
        ]
      ),
      say(
        'Heimelijk Duits met Klekih-petra',
        'De grijsaard met de lange zilverwitte baard spreekt zachtjes Duits met Old Shatterhand.',
        at('rail_camp', -14, -8),
        [
          ['Klekih-petra', 'U komt uit het oude vaderland, jongeman? Ik vluchtte in 1848 en wijd mijn laatste dagen aan deze edele jongeling Winnetou.'],
          ['Old Shatterhand', 'Uw ziel straalt vrede uit, vader. Ik zal alles doen om bloedvergieten te voorkomen.'],
        ]
      ),
      look(
        'Rattler sluipt naar de whisky',
        'Houd de achterkant van de wagens in de gaten — Rattler grijpt naar een fles en zijn geweer!',
        at('rail_camp', 14, -10),
        'De dronken Rattler laadt zijn geweer terwijl hij zijn blik strak op Winnetou richt!'
      ),
      say(
        'Klekih-petra\'s laatste bede',
        'De witte vader smeekt Old Shatterhand om Winnetou\'s vriend te blijven.',
        at('rail_camp', -12, -8),
        [
          ['Klekih-petra', 'Beloof mij één ding: maak mijn werk af en sta naast Winnetou als de duisternis valt.'],
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m10_moord_klekih',
      title: 'De Moord op Klekih-petra',
      subtitle: 'Rattlers laffe kogel & de bloedwraak der Apachen',
      summary:
        'De dronken Rattler stormt tevoorschijn en schiet op Winnetou. Klekih-petra springt ertussen en sterft in Old Shatterhands armen — waarna Intschu-tschuna en Winnetou bloedwraak zweren.',
      region: 'prairie',
      start: { x: 102, z: 38 },
      time: 17.8,
      weather: 'dust_storm',
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 60,
      honor: 16,
    },
    [
      act(
        'Rattler richt op Winnetou!',
        'Kijk op naar de wagens — Rattler duikt met opgeheven geweer op [F]!',
        at('rail_camp', -4, -6)
      ),
      duel(
        'Te late sprint op Rattler',
        'Storm vooruit om Rattler neer te slaan voordat het schot valt!',
        at('rail_camp', 2, -8),
        'Rattler',
        'rattler',
        { equipWeapon: 'fists' }
      ),
      act(
        'Klekih-petra vangt de kogel op',
        'Kniel neer naast Klekih-petra en Winnetou bij de bloedspatten in het stof [F].',
        at('rail_camp', -10, -8)
      ),
      cut(
        'Sterfscène van Klekih-petra',
        'De laatste woorden van de witte vader klinken zacht in het Duits.',
        at('rail_camp', -10, -8),
        [
          ['Klekih-petra', 'Winnetou... mijn kind... volg deze man. Old Shatterhand... maak mijn werk af...'],
          ['Winnetou', 'Vader! Witte vader! Dit bloed zal gewroken worden!'],
        ],
        { narrationId: 'b1_klekih_verleden' }
      ),
      say(
        'Eed van bloedwraak',
        'Intschu-tschuna en Winnetou nemen het lichaam mee en rijden waardig weg.',
        at('rail_camp', -14, -12),
        [
          ['Intschu-tschuna', 'Tussen de blanken en de Apachen ligt nu het bloed van onze vader. Wij keren terug met het oorlogslied!'],
        ]
      ),
      act(
        'Rattler binden & Bancrofts weigering',
        'Bind Rattler vast en eis van Bancroft dat hij de moordenaar uitlevert [F].',
        at('rail_camp', 4, 2)
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m11_verbond_kiowas',
      title: 'Verbond met de Kiowa\'s',
      subtitle: 'Tangua, Pida & het dubbele verraad',
      summary:
        'Bancroft vlucht in paniek naar het gebied van de Kiowa\'s en sluit tegen Old Shatterhands advies een verbond met het trotse opperhoofd Tangua.',
      region: 'prairie',
      start: { x: -120, z: 140 },
      time: 18.8,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 60,
      honor: 12,
    },
    [
      ride(
        'Geforceerde mars naar Kiowa-gebied',
        'Rijd westwaarts door de hoge prairie terwijl Apache-verkenners op afstand volgen.',
        at('kiowa_camp', 78, 22),
        { narrationId: 'b1_kiowa_rivaliteit' }
      ),
      look(
        'Oorlogssporen in de droge rivierbedding',
        'Onderzoek de talloze hoefafdrukken rond het Kiowa-kamp.',
        at('kiowa_camp', 46, 18),
        'De Kiowa\'s staan op het oorlogspad — en ze vertrouwen geen enkele blanke!'
      ),
      say(
        'Bancrofts onwijze verbond',
        'Opperhoofd Tangua (met krijgskleuren en hanenkam) ontvangt de bange ingenieur.',
        at('kiowa_camp', 22, 12),
        [
          ['Tangua', 'Uff! De Kiowa\'s drinken het bloed der Apachen graag. Geef ons geweren en kruit!'],
          ['Old Shatterhand', 'Pas op, Bancroft — deze man verraadt u zodra uw geweren in zijn tent liggen.'],
        ]
      ),
      stalk(
        'Tangua en Pida afluisteren',
        'Hurk [C] achter de buitenste tipi en luister het geheime Kiowa-plan af.',
        at('kiowa_camp', 8, 16),
        { timeOfDay: 22.0 }
      ),
      say(
        'Het klaverblad inlichten',
        'Vertel Sam, Will en Dick wat Tangua van plan is.',
        at('kiowa_camp', 34, 24),
        [
          ['Sam Hawkens', 'Die sluwe vos wil eerst de Apachen pakken en daarna óns beroven! Wij houden de paarden gezadeld, als ik me niet vergis!'],
        ]
      ),
      act(
        'Extra munitie & mes klaarleggen',
        'Verstop mes, touw en munitie bij de paarden aan de rand van het kamp [F].',
        at('kiowa_camp', 42, 28)
      ),
    ]
  ),
];

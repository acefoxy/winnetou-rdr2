import type { MissionDef } from '../../types';
import { act, at, cut, fight, go, look, mission, ride, say, shoot, stalk } from './dsl';

/**
 * ACTE 6 — Nugget-tsil, Santers Verraad & De Wraakjacht (5 missies · 30 minimissies)
 */
export const ACT_06_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m20_tocht_nugget',
      title: 'De Tocht naar Nugget-tsil',
      subtitle: 'De geheime goudberg der Apachen',
      summary:
        'Na het afscheid van het pueblo rijden Intschu-tschuna, Winnetou, Nscho-tschi en Old Shatterhand naar het geheimzinnige rotsmassief Nugget-tsil — maar verse beslagen hoefsporen verraden Santer.',
      region: 'canyons',
      start: { x: -160, z: 32 },
      time: 16.5,
      companions: ['winnetou', 'intschu_tschuna', 'nscho_tschi'],
      money: 65,
      honor: 14,
      codex: ['codex_nugget_tsil'],
    },
    [
      say(
        'Afscheid in de canyon',
        'Sam, Will en Dick rijden vooruit naar een afgesproken ontmoetingsplaats.',
        { x: -160, z: 26 },
        [
          ['Sam Hawkens', 'Blijf op je hoede daar op die goudberg, jongen — waar goud blinkt zijn aasgieren nooit ver weg, als ik me niet vergis!'],
        ],
        { narrationId: 'b1_goud_vloek' }
      ),
      ride(
        'Op weg naar Nugget-tsil',
        'Galoppeer op Hatatitla naast Winnetou (Iltschi), Intschu-tschuna en Nscho-tschi.',
        { x: -205, z: -28 }
      ),
      look(
        'Beslagen blanke hoefsporen',
        'Onderzoek de diepe sporen bij het avondkamp in de kloof.',
        { x: -222, z: -52 },
        'Verse afdrukken van beslagen paardenhoeven — de schurk Santer is hier vlakbij!'
      ),
      stalk(
        'Santers verborgen kampvuur spotten',
        'Sluip [C] samen met Winnetou de richel op en tel de wachters bij het zwakke vuur.',
        { x: -242, z: -78 },
        { timeOfDay: 22.0 }
      ),
      say(
        'Intschu-tschuna waarschuwen',
        'Meld het dreigende gevaar aan het opperhoofd.',
        { x: -230, z: -64 },
        [
          ['Intschu-tschuna', 'Mijn zoon en Schar-lih bewaken de pas. Ik en Nscho-tschi halen slechts wat nodig is en keren direct terug.'],
        ]
      ),
      ride(
        'Steile pas bij zonsopgang',
        'Rijd in de vroege ochtend de laatste pas op naar de voet van Nugget-tsil.',
        at('nugget_tsil', 42, 42),
        { timeOfDay: 7.2 }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m21_hinderlaag_nugget',
      title: 'De Hinderlaag op Nugget-tsil',
      subtitle: 'Santers dodelijk verraad & de dood van Intschu-tschuna en Nscho-tschi',
      summary:
        'Plotselinge schoten echoën uit de goudkloof. Ondanks een razendsnelle stormloop komen Old Shatterhand en Winnetou een hartslag te laat om hun geliefden te redden.',
      region: 'canyons',
      start: { x: -252, z: -98 },
      time: 18.0,
      weather: 'dust_storm',
      companions: ['winnetou'],
      money: 95,
      honor: 20,
    },
    [
      act(
        'Wacht houden bij de pas',
        'Kijk gespannen uit over de ingang van de nauwe goudkloof [F].',
        at('nugget_tsil', 32, 28)
      ),
      act(
        'Geweerschoten echoën!',
        'Scherpe knallen breken de stilte — het is Santer [F]!',
        at('nugget_tsil', 28, 22)
      ),
      ride(
        'Stormloop de kloof in',
        'Spoor Hatatitla aan en scheur naast Winnetou de rotskloof binnen!',
        at('nugget_tsil', 10, 12)
      ),
      fight(
        'Gevecht tegen Santers bende',
        'Verdrijf de goudzoekers en verraders vanaf de rotsranden!',
        at('nugget_tsil', 0, 0),
        'bandit',
        6,
        'Santers Bende',
        { bossName: 'Santer', bossCharacterId: 'santer' }
      ),
      act(
        'Naar de neergeschoten geliefden',
        'Ren tussen de kruitdamp door naar Intschu-tschuna en Nscho-tschi [F].',
        at('nugget_tsil', -6, -6)
      ),
      cut(
        'De dood van Intschu-tschuna & Nscho-tschi',
        'Nscho-tschi sterft zachtjes in de armen van Old Shatterhand en Winnetou.',
        at('nugget_tsil', -6, -6),
        [
          ['Nscho-tschi', 'Schar-lih... blijf altijd de broeder van mijn Winnetou... groet de grote stad voor mij...'],
          ['Winnetou', 'Mijn vader en mijn zuster zijn gegaan naar de eeuwige jachtvelden! Wee de schurk Santer!'],
        ],
        { narrationId: 'b1_rouw_nugget_tsil' }
      ),
      act(
        'Grafheuvel bouwen & eed van wraak',
        'Leg de stenen op het graf aan de voet van Nugget-tsil; Winnetou is nu het grote Opperhoofd [F].',
        at('nugget_tsil', -10, -8)
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m22_spoor_santer',
      title: 'Het Spoor van Santer',
      subtitle: 'Afwijkend hoefijzer & hereniging met het klaverblad',
      summary:
        'Old Shatterhand en Winnetou pikken het unieke spoor van Santer op, ondervragen een achtergebleven handlanger en ontdekken dat de moordenaar bescherming zoekt bij Tangua en de Kiowa\'s.',
      region: 'canyons',
      start: { x: -265, z: -110 },
      time: 9.0,
      companions: ['winnetou', 'sam_hawkens'],
      money: 80,
      honor: 16,
    },
    [
      look(
        'Het gebroken hoefijzer',
        'Onderzoek de paardenafdrukken aan de uitgang van de kloof.',
        at('nugget_tsil', 18, -24),
        'Santers linkerachterhoef mist een stuk ijzer — dit spoor herken ik uit duizend!'
      ),
      ride(
        'Achtervolging over de rode vlakte',
        'Galoppeer urenlang op Hatatitla en Iltschi achter het enkele spoor aan.',
        at('rio_pecos_gorge', -22, 16)
      ),
      stalk(
        'Handlanger besluipen & ondervragen',
        'Sluip [C] naar het vuurtje van Santers verkenner en dwing de waarheid af.',
        at('rio_pecos_gorge', -12, 4)
      ),
      ride(
        'Sam, Dick & Will opsporen',
        'Waarschuw je oude vrienden voordat ze in een Kiowa-val lopen.',
        at('fort_niobrara', -24, 34)
      ),
      stalk(
        'Het nieuwe Kiowa-kamp verkennen',
        'Spied samen met Winnetou vanaf de heuvelkam naar Santers tent in het vijandelijke kamp.',
        at('ponca_camp', -28, 28)
      ),
      say(
        'Aanvalsplan bij zonsopgang',
        'Bespreek hoe jullie het alarm uitschakelen en Santer levend grijpen.',
        at('ponca_camp', -32, 32),
        [
          ['Winnetou', 'Eerst verlammen wij hun alarm en maken hun paarden los. Dan roepen wij Santer ter verantwoording!'],
        ]
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m23_kiowa_afrekening',
      title: 'Afrekening bij het Kiowa-kamp',
      subtitle: 'Tangua\'s verbitterde weerzien & Santers vlucht',
      summary:
        'Bij een nachtelijke overval bevrijd je de paarden, confronteer je de verlamde Tangua en achtervolg je Santer — die op het nippertje ontsnapt richting Boek 2!',
      region: 'canyons',
      start: { x: 295, z: -12 },
      time: 23.0,
      companions: ['winnetou', 'sam_hawkens', 'will_parker', 'dick_stone'],
      money: 110,
      honor: 18,
    },
    [
      stalk(
        'Oorlogstrommel stil uitschakelen',
        'Sluip langs de wachters en saboteer de trommel en het rooksein [F].',
        at('ponca_camp', 10, 12)
      ),
      act(
        'Kiowa-paarden losmaken',
        'Snijd de touwen van de kudde door om achtervolging te blokkeren [F].',
        at('ponca_camp', -16, 14)
      ),
      fight(
        'Gevecht in het kamp',
        'Breek door Tangua\'s krijgers en Santers laatste handlangers!',
        at('ponca_camp', 0, 0),
        'kiowa',
        5,
        'Kiowa-krijgers'
      ),
      say(
        'Weerzien met de verlamde Tangua',
        'Het verbitterde opperhoofd zit in zijn tent en zweert dat jullie Santer nooit zullen vangen.',
        at('ponca_camp', -4, -6),
        [
          ['Tangua', 'Uff! Door jouw knieschot kan ik nooit meer lopen — maar Santer is allang weg door de kloof!'],
        ]
      ),
      ride(
        'Wilde jacht op Santer',
        'Spring op Hatatitla en jaag Santer na in het eerste ochtendlicht!',
        at('ponca_camp', 55, -35),
        { timeOfDay: 6.5 }
      ),
      shoot(
        'Schotenwisseling in galop',
        'Raak Santers uitrusting van afstand — de schurk ontsnapt gewond door de kloof (opmaat naar Winnetou II)!',
        at('ponca_camp', 68, -42),
        2,
        {},
        'bottle'
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m24_epiloog_henrystutzen',
      title: 'Epiloog: Terugkeer naar St. Louis & De Henrystutzen',
      subtitle: 'Afscheid van Winnetou & Mr. Henry\'s voltooide meesterwerk',
      summary:
        'Na een stil afscheid van bloedbroeder Winnetou keert Old Shatterhand met Sam, Will en Dick terug naar St. Louis — waar Mr. Henry hem eindelijk de voltooide 25-schots Henrystutzen overhandigt!',
      region: 'prairie',
      start: { x: -45, z: 360 },
      time: 17.6,
      companions: ['winnetou', 'sam_hawkens', 'will_parker', 'dick_stone'],
      money: 150,
      honor: 30,
    },
    [
      cut(
        'Stil afscheid der bloedbroeders',
        'Op de grote prairie drukken Winnetou en Old Shatterhand elkaar zwijgend de hand.',
        { x: -55, z: 355 },
        [
          ['Winnetou', 'Waar het spoor van Santer ook heengaat, mijn broeder Schar-lih: onze zielen blijven altijd verbonden.'],
          ['Old Shatterhand', 'Tot spoedig, Winnetou — moge de Grote Geest met je rijden!'],
        ],
        { narrationId: 'b1_epiloog_henrystutzen' }
      ),
      go(
        'Terugrit naar St. Louis',
        'Rijd op Hatatitla met Sam Hawkens, Will Parker en Dick Stone terug naar Mr. Henry\'s smederij.',
        at('st_louis', -7.5, -6)
      ),
      say(
        'Verslag in Mr. Henry\'s smederij',
        'De oude geweermaker luistert met glinsterende ogen naar het verhaal van Klekih-petra en Winnetou.',
        at('st_louis', -7.5, -6),
        [
          ['Mr. Henry', 'Ik zag het meteen toen je als groentje binnenstapte! En nu is hij eindelijk helemaal af...'],
        ]
      ),
      act(
        'De echte 25-schots Henrystutzen ontvangen',
        'Neem het voltooide meesterwerk van Mr. Henry in ontvangst [F] of [E]!',
        at('st_louis', -7.5, -6),
        { unlockWeapons: ['henrystutzen'], equipWeapon: 'henrystutzen' }
      ),
      shoot(
        'Afsluitende proefschoten',
        'Vuur op de 3 doelen achter de smederij — Winnetou I is voltooid!',
        at('st_louis', 34, -22),
        3
      ),
    ]
  ),
];

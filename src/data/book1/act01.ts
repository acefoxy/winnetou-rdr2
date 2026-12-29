import type { MissionDef } from '../../types';
import {
  act,
  at,
  choiceLine,
  eavesdropStage,
  go,
  holdAct,
  hunt,
  lines,
  mission,
  say,
  sayChoice,
  shoot,
  track,
} from './dsl';

/**
 * ACTE 1 — St. Louis & De Greenhorn (4 missies · 23 minimissies)
 * Verrijkt met levende 3D-cast, werkbanken, keuzedialogen, Henrystutzen-prototype schietproef,
 * kraal-lassotemmen, 3-staps rookvrij kampvuur, nachtwacht-afluisteren, rit-banter en uitdagingen.
 */
export const ACT_01_MISSIONS: MissionDef[] = [
  mission(
    {
      id: 'b1_m01_huisleraar',
      title: 'De Huisleraar van St. Louis',
      subtitle: 'Afscheid, basisuitrusting & naar Mr. Henry',
      summary:
        'Charley woont als huisleraar in St. Louis en besluit het Wilde Westen in te trekken. Ongewapend en te voet koopt hij zijn eerste uitrusting en zoekt hij meester-geweermaker Mr. Henry op.',
      region: 'prairie',
      start: { x: -120, z: 404 },
      time: 17.5,
      money: 25,
      honor: 8,
      codex: ['codex_st_louis'],
      challenges: [
        { id: 'm01_honor_farewell', label: 'Voltooi binnen 4 minuten zonder omwegen', kind: 'time_under', threshold: 240 },
        { id: 'm01_no_alarm', label: 'Bewaar de rust in de straten van St. Louis', kind: 'no_alarm' },
      ],
    },
    [
      sayChoice(
        'Afscheid als huisleraar',
        'Neem afscheid van je leerlinge en besluit om als landmeter het Wilde Westen in te trekken.',
        at('st_louis', -4, 38),
        [
          ...lines([
            ['Charley', 'Ik heb hier genoeg boeken gelezen om te weten dat het ware leven daarbuiten wacht, voorbij de Mississippi.'],
            ['Verteller', 'Zo verruilde ik mijn rustige kamertje in St. Louis voor de eindeloze prairie — zonder paard, zonder buks, alleen met mijn vaste wil.'],
          ]),
          choiceLine('Charley', 'De jonge leerlinge vraagt met grote ogen wat u in het verre westen zoekt:', [
            {
              label: '“Ik wil leren en mensen helpen, niet vechten.”',
              honorDelta: 6,
              response: 'Een edel voornemen, mijnheer! Vergeet de boeken niet als u de grote prairie bereikt.',
              responseSpeaker: 'Verteller',
            },
            {
              label: '“Ik wil bewijzen dat een geleerde ook een echte westman kan zijn!”',
              honorDelta: 2,
              response: 'Dan wacht er een harde school voorbij de rivier — maar uw moed zal u ver brengen.',
              responseSpeaker: 'Verteller',
            },
          ]),
        ],
        { narrationId: 'b1_proloog_rode_man' }
      ),
      go(
        'Door de havenstraat van St. Louis',
        'Loop te voet de hoofdstraat in naar de veranda van de HANDELSPOST links van de weg.',
        at('st_louis', -7.5, 12),
        {
          narrationId: 'b1_st_louis_huisleraar',
          banter: [
            { speaker: 'Charley', text: 'Eerst stevige laarzen, een veldfles en een goed geweer — anders lacht elke westman me uit.', triggerDistRatio: 0.7 },
          ],
          sceneActors: [
            { id: 'm01_henry', characterId: 'mr_henry', name: 'Mr. Henry', x: at('st_louis', -7.5, -6).x, z: at('st_louis', -7.5, -6).z, yaw: Math.PI * 0.5 },
          ],
          sceneProps: [
            { id: 'm01_bench', kind: 'workbench_rifles', x: at('st_louis', -6.8, -8.2).x, z: at('st_louis', -6.8, -8.2).z, yaw: 0.2 },
          ],
        }
      ),
      act(
        'Basisuitrusting kopen',
        'Druk op [F] of [E] voor de HANDELSPOST om je basisuitrusting ($45) te kopen.',
        at('st_louis', -7.5, 12),
        {
          unlockWeapons: ['bowie_knife', 'colt_revolver', 'binoculars'],
          shopBundle: {
            title: 'Handelspost van St. Louis',
            subtitle: 'Basisuitrusting voor de grote prairie',
            cost: 45,
            items: [
              { name: 'Leren kledij & laarzen', desc: 'Stevige prairie-uitrusting voor weer en wind' },
              { name: 'Veldfles & zakkompas', desc: 'Onmisbaar voor lange tochten door de wildernis' },
              { name: 'Verrekijker', desc: 'Verken kuddes en kampen van veraf ([Tab])' },
              { name: 'Bowie-mes', desc: 'Zwaar jachtmes voor wildernis en nabijgevecht' },
              { name: 'Colt Revolver', desc: 'Zesschots revolver uit het Wilde Westen' },
            ],
          },
        }
      ),
      go(
        'Naar Mr. Henry\'s geweersmederij',
        'Loop links langs de gebouwen door naar de veranda van MR. HENRY — GEWEERSMEDERIJ.',
        at('st_louis', -7.5, -6),
        {
          sceneActors: [
            { id: 'm01_henry_2', characterId: 'mr_henry', name: 'Mr. Henry', x: at('st_louis', -7.5, -6).x, z: at('st_louis', -7.5, -6).z, yaw: 1.4 },
          ],
          sceneProps: [
            { id: 'm01_bench_2', kind: 'workbench_rifles', x: at('st_louis', -6.6, -8.2).x, z: at('st_louis', -6.6, -8.2).z },
          ],
        }
      ),
      sayChoice(
        'Eerste ontmoeting met Mr. Henry',
        'Maak kennis met de goedhartige geweermaker met zijn koperen brilletje en leren schort.',
        at('st_louis', -7.5, -6),
        [
          ...lines([
            ['Mr. Henry', 'Hm, weer zo\'n groen blaadje uit het oude Europa! En wat denk jij met zo\'n net pakje op de prairie te beginnen, mijn jongen?'],
            ['Charley', 'Ik wil eerlijk werk vinden als landmeter, Mr. Henry — en ik wil leren schieten met een echt geweer.'],
          ]),
          choiceLine('Mr. Henry', 'Hij kijkt nieuwsgierig over zijn koperen brilletje heen:', [
            {
              label: '“Ik heb thuis veel geoefend, meneer — maar ik leer graag van een meester.”',
              honorDelta: 6,
              response: 'Bescheiden én vastberaden! Zulke kerels zie ik graag. Kom maar mee naar mijn schietbaan!',
            },
            {
              label: '“Geef me uw zwaarste buks, dan zult u wat zien!”',
              honorDelta: 2,
              response: 'Hoho, stevige praat voor een greenhorn! Goed dan — de Berendoder wacht op de werkbank!',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm01_henry_3', characterId: 'mr_henry', name: 'Mr. Henry', x: at('st_louis', -7.5, -6).x, z: at('st_louis', -7.5, -6).z, yaw: 1.4 },
          ],
          sceneProps: [
            { id: 'm01_bench_3', kind: 'workbench_rifles', x: at('st_louis', -6.6, -8.2).x, z: at('st_louis', -6.6, -8.2).z },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m02_proef_henry',
      title: 'De Proef van Mr. Henry',
      subtitle: 'De zware Berendoder & het prototype Henrystutzen',
      summary:
        'Mr. Henry laat Charley zijn 20-ponds dubbelloops Berendoder testen op 100 en 200 meter, schenkt hem het geweer en toont hem zijn geheime 25-schots Henrystutzen-prototype.',
      region: 'prairie',
      start: { x: -126, z: 344 },
      time: 16.5,
      companions: ['mr_henry'],
      money: 35,
      honor: 10,
      codex: ['codex_baerentoeter', 'codex_henrystutzen'],
      challenges: [
        { id: 'm02_acc', label: 'Raak alle schijven zonder te missen (100% trefzeker)', kind: 'accuracy_100' },
        { id: 'm02_time', label: 'Voltooi de hele schietproef binnen 3 minuten', kind: 'time_under', threshold: 180 },
      ],
    },
    [
      holdAct(
        'De 20-ponds Berendoder optillen',
        'Houd [F] ingedrukt bij Mr. Henry\'s werkbank om de loodzware dubbelloops Berendoder op te tillen en te balanceren.',
        at('st_louis', -7.5, -6),
        {
          verb: 'Berendoder balanceren',
          durationSec: 1.8,
          steps: ['Zware kolven vastpakken...', 'Balans op de schouder voelen...', 'Beide lopen controleren!'],
          resultToast: '✓ De 20-ponds Berendoder ligt als gegoten in je handen!',
        },
        {
          unlockWeapons: ['baerentoeter'],
          equipWeapon: 'baerentoeter',
          narrationId: 'b1_berendoder_henry',
          sceneProps: [
            { id: 'm02_bench', kind: 'workbench_rifles', x: at('st_louis', -6.6, -8.2).x, z: at('st_louis', -6.6, -8.2).z },
          ],
        }
      ),
      shoot(
        'Schietproef op 100 meter',
        'Raak alle 3 de statische schietschijven met de zware Berendoder.',
        at('st_louis', 34, -22),
        3,
        {
          banter: [
            { speaker: 'Mr. Henry', text: 'Rustig ademen, Charley — de Berendoder schopt als een koppige muilezel!' },
          ],
        }
      ),
      shoot(
        'Meesterschot op 200 meter',
        'Raak de 2 verre schietschijven recht in de roos!',
        at('st_louis', 38, -28),
        2
      ),
      say(
        'Mr. Henry schenkt de Berendoder',
        'De oude geweermaker staat versteld van Charley\'s vaste hand.',
        at('st_louis', -7.5, -6),
        [
          ['Mr. Henry', 'Bij mijn ziel, jonge kerel! Die vijf kogels zaten in een kring niet groter dan een daalder! Neem die Berendoder — hij hoort bij jouw vuist en oog.'],
          ['Charley', 'Maar Mr. Henry, dat geweer is een fortuin waard...'],
          ['Mr. Henry', 'Zwijg maar, ik zie in jou een echte westman. Een goede vriend doet zo\'n geschenk graag.'],
          ['Mr. Henry', 'En kijk nu eens naar iets dat nog niemand buiten mijn werkplaats gezien heeft — mijn 25-schots Henrystutzen-prototype!'],
        ],
        {
          sceneProps: [
            { id: 'm02_bench2', kind: 'workbench_rifles', x: at('st_louis', -6.6, -8.2).x, z: at('st_louis', -6.6, -8.2).z },
          ],
        }
      ),
      shoot(
        'Het geheime Henrystutzen-prototype',
        'Doe 3 razendsnelle proefschoten met het prototype (blijft voorlopig bij Mr. Henry ter afwerking)!',
        at('st_louis', 32, -16),
        3,
        {
          banter: [
            { speaker: 'Mr. Henry', text: 'Drie snelle schoten op de flessen — de koperen kogelkast laadt zichzelf!' },
          ],
        },
        'bottle'
      ),
      sayChoice(
        'Aanbeveling bij Mr. Bancroft',
        'Mr. Henry stuurt Charley naar hoofdingenieur Bancroft bij de Bank van St. Louis.',
        at('st_louis', 7.5, 12),
        [
          ...lines([
            ['Mr. Henry', 'Meneer Bancroft zoekt een knappe kop voor zijn landmeters. Als je terugkomt, ligt je echte Henrystutzen klaar!'],
          ]),
          choiceLine('Bancroft', '“U bent dus die Duitse geleerde? Kunt u de Atlantic & Pacific Railroad betrouwbaar opmeten?”', [
            {
              label: '“Met mijn trigonometrie en theodoliet meet ik tot op de duim nauwkeurig.”',
              honorDelta: 4,
              response: 'Uitstekend! Die zekerheid hebben we langs de Canadian River hard nodig.',
            },
            {
              label: '“Ik zeg eerlijk dat de prairie nieuw is, maar ik werk harder dan twee man.”',
              honorDelta: 6,
              response: 'Eerlijkheid waardeer ik meer dan grootspraak. Meld u morgen bij Sam Hawkens!',
            },
            {
              label: '“Met Mr. Henry\'s Berendoder schrik ik nergens voor terug!”',
              honorDelta: 2,
              response: 'Mooi, al betaal ik u voor meetcijfers — niet voor heldendaden. Tot morgen!',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm02_bancroft', characterId: 'bancroft', name: 'Mr. Bancroft', x: at('st_louis', 7.5, 12).x, z: at('st_louis', 7.5, 12).z, yaw: -1.4 },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m03_sam_hawkens',
      title: 'Sam Hawkens, Will Parker & Dick Stone',
      subtitle: 'Mary, Liddy, Rattler & je eerste Spoorweg-Mustang',
      summary:
        'Buiten St. Louis ontmoet Charley het onafscheidelijke klaverblad Sam Hawkens, Will Parker en Dick Stone, botst hij voor het eerst met Rattler en rijdt hij zijn eigen koppige Spoorweg-Mustang in.',
      region: 'prairie',
      start: { x: -92, z: 325 },
      time: 10.0,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 45,
      honor: 10,
      challenges: [
        { id: 'm03_time', label: 'Tem de spoorweg-mustang & vertrek binnen 3,5 min', kind: 'time_under', threshold: 210 },
        { id: 'm03_calm', label: 'Geen vuurwapens trekken bij de stallen', kind: 'no_alarm' },
      ],
    },
    [
      go(
        'Naar het expeditiekamp',
        'Loop naar de stallen en huifkarren aan de westkant van St. Louis.',
        at('st_louis', 28, -32),
        {
          banter: [
            { speaker: 'Sam Hawkens', text: 'Kijk uit naar de stallen, Charley — dat koppige paard van de maatschappij wacht op je!' },
          ],
          sceneProps: [
            { id: 'm03_corral', kind: 'corral_horses', x: at('st_louis', 40, -39).x, z: at('st_louis', 40, -39).z },
          ],
        }
      ),
      say(
        'Ontmoeting met Sam, Will & Dick',
        'Sam Hawkens met zijn wasberenmuts, rode neus, muilezel Mary en geweer Liddy bekijkt de nieuweling.',
        at('st_louis', 28, -32),
        [
          ['Sam Hawkens', 'Hihihi! Kijk eens aan, Dick en Will! Een échte Greenhorn met een nagelnieuw pakje, als ik me niet vergis!'],
          ['Will Parker', 'Laat hem met rust, Sam. Zijn Berendoder ziet er anders niet uit als speelgoed.'],
          ['Dick Stone', 'Welkom in ons klaverblad, jongeman. Blijf bij ons en je leert meer dan uit tien boeken.'],
          ['Sam Hawkens', 'En dit is mijn trouwe muilezel Mary — praat geen kwaad over haar, want ze trapt harder dan een stoomlocomotief!'],
        ]
      ),
      sayChoice(
        'Eerste botsing met Rattler',
        'Expeditieleider Bancroft stelt de ruwe voorman Rattler voor.',
        at('st_louis', 22, -36),
        [
          ...lines([
            ['Bancroft', 'Dit is Rattler, onze voorman. Hij kent deze streek goed, al drinkt hij soms een slok te veel.'],
            ['Rattler', 'Een snotneus uit de stad? Die gooi ik nog vóór de eerste rivier terug naar St. Louis!'],
          ]),
          choiceLine('Charley', 'Rattler spuugt in het stof en wacht op uw reactie:', [
            {
              label: 'Kalm blijven: “Zolang wij samen werken voor Bancroft, hebt u geen last van mij.”',
              honorDelta: 8,
              response: 'Goed geantwoord, jongeman! Een echte westman zoekt geen ruzie zonder reden.',
              responseSpeaker: 'Dick Stone',
            },
            {
              label: 'Scherp antwoorden: “Probeer het maar eens, Rattler — u zult vreemd opkijken.”',
              honorDelta: 1,
              response: 'Hihihi, dat klinkt pittig! Hou die vuisten maar klaar, als ik me niet vergis!',
              responseSpeaker: 'Sam Hawkens',
            },
          ]),
        ],
        {
          sceneActors: [
            { id: 'm03_bancroft', characterId: 'bancroft', name: 'Mr. Bancroft', x: at('st_louis', 21, -34).x, z: at('st_louis', 21, -34).z, yaw: 0.4 },
            { id: 'm03_rattler', characterId: 'rattler', name: 'Rattler', x: at('st_louis', 24, -37).x, z: at('st_louis', 24, -37).z, yaw: -0.6 },
          ],
        }
      ),
      holdAct(
        'De koppige spoorweg-mustang uit de kraal',
        'Pak de lasso bij de kraal [F] en werp de lus om de nek van de bokkende mustang (nog géén Hatatitla!).',
        at('st_louis', 38, -38),
        {
          verb: 'Lasso werpen & kalmeren',
          durationSec: 2.2,
          steps: ['Lasso boven het hoofd draaien...', 'Lus over de hals gooien!', 'Mustang zachtjes kalmeren...'],
          resultToast: '✓ Mustang gevangen! Nu nog inrijden op de open vlakte.',
        },
        {
          unlockWeapons: ['lasso'],
          lassoTameRequired: true,
          sceneProps: [
            { id: 'm03_corral2', kind: 'corral_horses', x: at('st_louis', 40, -39).x, z: at('st_louis', 40, -39).z },
          ],
          banter: [
            { speaker: 'Sam Hawkens', text: 'Draai die lus rond, jongen! Niet aan zijn oren blijven hangen, hihihi!' },
          ],
        }
      ),
      hunt(
        'Mustang inrijden & kalmeren',
        'Laat de spoorweg-mustang zien wie de baas is terwijl Sam en Dick toekijken.',
        at('st_louis', 46, -42),
        'mustang',
        1,
        {},
        { unlockHorse: 'mustang' }
      ),
      go(
        'Vertrek met de huifkarren',
        'Stijg op [E] en verlaat St. Louis met de landmeetkaravaan richting de grote prairie.',
        at('st_louis', 95, -55),
        {
          banter: [
            { speaker: 'Will Parker', text: 'Daar ligt ze dan — de grote prairie, tot waar de lucht de aarde raakt.' },
            { speaker: 'Sam Hawkens', text: 'Blijf in mijn buurt, Charley, dan maak ik van een greenhorn nog een westman, als ik me niet vergis!' },
          ],
        }
      ),
    ]
  ),
  mission(
    {
      id: 'b1_m04_westmanschool',
      title: 'De Westman-school van Sam Hawkens',
      subtitle: 'Spoorlezen, rookvrij kampvuur & Sams pruikverhaal',
      summary:
        'Tijdens de eerste dagen op de prairie leert Sam Hawkens Charley de ongeschreven wetten van het Wilde Westen: verse sporen onderscheiden, een rookvrij kampvuur bouwen en schieten vanuit het zadel.',
      region: 'prairie',
      start: { x: -20, z: 295 },
      time: 14.5,
      companions: ['sam_hawkens', 'will_parker', 'dick_stone'],
      money: 45,
      honor: 12,
      challenges: [
        { id: 'm04_acc', label: 'Raak alle 3 de flessen vanuit het zadel zonder te missen', kind: 'accuracy_100' },
        { id: 'm04_stealth', label: 'Voltooi de nachtelijke luisterwacht onopgemerkt', kind: 'no_alarm' },
      ],
    },
    [
      go(
        'Eerste dagrit naast Sam',
        'Rijd op je mustang naast Sam Hawkens de eindeloze grasvlakte op.',
        { x: 25, z: 265 },
        {
          narrationId: 'b1_greenhorn_wetten',
          banter: [
            { speaker: 'Sam Hawkens', text: 'Eerste wet van het westen: kijk nooit alleen naar voren — let ook op gebroken gras en de vlucht van de vogels!' },
          ],
        }
      ),
      track(
        'Spoorlezen: oud versus vers',
        'Activeer Spoorzoekersblik [G] en onderscheid de verse hoefsporen van oude afdrukken.',
        { x: 65, z: 235 },
        { x: 25, z: 265 },
        {
          sceneProps: [{ id: 'm04_clue', kind: 'horseshoe_clue', x: 65, z: 235 }],
        }
      ),
      holdAct(
        'Rookvrij kampvuur aanleggen',
        'Houd [F] ingedrukt om in 3 stappen een rookvrij westman-kampvuur te bouwen.',
        { x: 72, z: 222 },
        {
          verb: 'Rookvrij vuur bouwen',
          durationSec: 2.4,
          steps: ['Droog prairiehout sprokkelen...', 'Ondiepe vuurkuil graven...', 'Gloeivuur zonder rook ontsteken!'],
          propSwapId: 'm04_fire',
          resultToast: '✓ Rookvrij kampvuur brandt! Geen vijand ziet rook boven de horizon.',
        },
        {
          sceneProps: [{ id: 'm04_fire', kind: 'campfire_pit', x: 72, z: 222, state: 'initial' }],
          spectacles: ['prairie_fire'],
        }
      ),
      sayChoice(
        'Het verhaal van Sams pruik',
        'Bij het kleine vuurtje vertelt Sam waarom hij zijn wasberenmuts nooit afzet.',
        { x: 72, z: 222 },
        [
          ...lines([
            ['Sam Hawkens', 'Jaren geleden hebben die schurken van Pawnees mijn schedelhuid meegenomen, als ik me niet vergis! Mijn lieve vrouw kocht een pruik voor me — lach niet, jongen, hihihi!'],
          ]),
          choiceLine('Sam Hawkens', 'Sam wacht gespannen af hoe u reageert op zijn geheim:', [
            {
              label: '“Ik lach niet, Sam — ik heb diepe eerbied voor uw moed en uw humor.”',
              honorDelta: 8,
              response: 'Bedankt, Charley! Jij hebt een goed hart — dat zag ik meteen in St. Louis.',
            },
            {
              label: '“Een westman zonder humor had dat nooit overleefd — op u, Sam!”',
              honorDelta: 5,
              response: 'Hihihi! Goed gezegd, jongen — en hou dat geheim vooral voor Rattler!',
            },
          ]),
        ],
        {
          sceneProps: [{ id: 'm04_fire2', kind: 'campfire_pit', x: 72, z: 222, state: 'done' }],
        }
      ),
      eavesdropStage(
        'Nachtelijke luisterwacht',
        'Hurk [C] aan de rand van het kamp en luister tot 100% om het verschil tussen coyotes en ruiters te horen.',
        { x: 84, z: 210 },
        {
          durationSec: 4.0,
          requireCrouch: true,
          overheardLines: [
            { speaker: 'Nachtgeluid', text: 'Een kort, jankend gehuil uit het noorden — dat is echt een coyote.' },
            { speaker: 'Nachtgeluid', text: 'Dof gekraak van droog gras in het westen — verre paardenhoeven?' },
            { speaker: 'Sam Hawkens', text: 'Goed geluisterd, Charley! Dat waren twee herten bij de beek — rustig maar.' },
          ],
        },
        { timeOfDay: 22.5, spectacles: ['prairie_fire'] }
      ),
      shoot(
        'Colt-oefening vanuit het zadel',
        'Raak 3 doelwitten met de Colt-revolver zonder van je mustang af te stijgen!',
        { x: 92, z: 195 },
        3,
        { timeOfDay: 9.0, equipWeapon: 'colt_revolver' },
        'bottle'
      ),
    ]
  ),
];

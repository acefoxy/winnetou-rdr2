import type { MissionDef } from '../../types';
import { act, at, go, hunt, mission, say, shoot, stalk, track } from './dsl';

/**
 * ACTE 1 — St. Louis & De Greenhorn (4 missies · 23 minimissies)
 * In de sfeer van de klassieke Prisma Pockets van Het Spectrum (eigen hervertelling).
 * Harde startstatus: alleen vuisten, géén paard, alias "Charley (Greenhorn)".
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
    },
    [
      say(
        'Afscheid als huisleraar',
        'Neem afscheid van je leerlinge en besluit om als landmeter het Wilde Westen in te trekken.',
        at('st_louis', -4, 38),
        [
          ['Charley', 'Ik heb hier genoeg boeken gelezen om te weten dat het ware leven daarbuiten wacht, voorbij de Mississippi.'],
          ['Verteller', 'Zo verruilde ik mijn rustige kamertje in St. Louis voor de eindeloze prairie — zonder paard, zonder buks, alleen met mijn vaste wil.'],
        ],
        { narrationId: 'b1_proloog_rode_man' }
      ),
      go(
        'Door de havenstraat van St. Louis',
        'Loop te voet de hoofdstraat in naar de veranda van de HANDELSPOST links van de weg.',
        at('st_louis', -7.5, 12),
        { narrationId: 'b1_st_louis_huisleraar' }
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
        at('st_louis', -7.5, -6)
      ),
      say(
        'Eerste ontmoeting met Mr. Henry',
        'Maak kennis met de goedhartige geweermaker met zijn koperen brilletje en leren schort.',
        at('st_louis', -7.5, -6),
        [
          ['Mr. Henry', 'Hm, weer zo\'n groen blaadje uit het oude Europa! En wat denk jij met zo\'n net pakje op de prairie te beginnen, mijn jongen?'],
          ['Charley', 'Ik wil eerlijk werk vinden als landmeter, Mr. Henry — en ik wil leren schieten met een echt geweer.'],
          ['Mr. Henry', 'Goed gesproken! Kom dan eens mee naar mijn schietbaan achter de smederij.'],
        ]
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
    },
    [
      act(
        'De 20-ponds Berendoder optillen',
        'Pak de loodzware dubbelloops Berendoder op de werkbank op en voel de balans [F] of [E].',
        at('st_louis', -7.5, -6),
        { unlockWeapons: ['baerentoeter'], equipWeapon: 'baerentoeter', narrationId: 'b1_berendoder_henry' }
      ),
      shoot(
        'Schietproef op 100 meter',
        'Raak alle 3 de statische schietschijven met de zware Berendoder.',
        at('st_louis', 34, -22),
        3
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
        ]
      ),
      act(
        'Het geheime Henrystutzen-prototype',
        'Bekijk de 25-schots Henrystutzen die nog niet helemaal af is en doe drie proefschoten (blijft bij Mr. Henry) [F] of [E].',
        at('st_louis', -7.5, -10)
      ),
      say(
        'Aanbeveling bij Mr. Bancroft',
        'Mr. Henry stuurt Charley naar hoofdingenieur Bancroft bij de Bank van St. Louis.',
        at('st_louis', 7.5, 12),
        [
          ['Mr. Henry', 'Meneer Bancroft zoekt een knappe kop voor zijn landmeters. Zeg maar dat Henry je stuurt — en als je terugkomt, ligt je echte Henrystutzen klaar!'],
          ['Bancroft', 'Met zulke cijfers en Mr. Henry\'s woord bent u aangenomen. Meld u morgen bij Sam Hawkens aan de rand van de stad.'],
        ]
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
    },
    [
      go(
        'Naar het expeditiekamp',
        'Loop naar de stallen en huifkarren aan de westkant van St. Louis.',
        at('st_louis', 28, -32)
      ),
      say(
        'Ontmoeting met Sam, Will & Dick',
        'Sam Hawkens met zijn wasberenmuts, rode neus, muilezel Mary en geweer Liddy bekijkt de nieuweling.',
        at('st_louis', 28, -32),
        [
          ['Sam Hawkens', 'Hihihi! Kijk eens aan, Dick en Will! Een échte Greenhorn met een nagelnieuw pakje, als ik me niet vergis!'],
          ['Will Parker', 'Laat hem met rust, Sam. Zijn Berendoder ziet er anders niet uit als speelgoed.'],
          ['Dick Stone', 'Welkom in ons klaverblad, jongeman. Blijf bij ons en je leert meer dan uit tien boeken.'],
        ]
      ),
      say(
        'Eerste botsing met Rattler',
        'Expeditieleider Bancroft stelt de ruwe voorman Rattler voor.',
        at('st_louis', 22, -36),
        [
          ['Bancroft', 'Dit is Rattler, onze voorman. Hij kent deze streek goed, al drinkt hij soms een slok te veel.'],
          ['Rattler', 'Een snotneus met een bril op zijn zak? Die gooi ik nog vóór de eerste rivier terug naar St. Louis!'],
        ]
      ),
      act(
        'De koppige spoorweg-mustang uit de kraal',
        'Vang de halfwilde mustang in de kraal met je nieuwe lasso (nog géén Apache-paard Hatatitla!) [F].',
        at('st_louis', 38, -38),
        { unlockWeapons: ['lasso'] }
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
        at('st_louis', 95, -55)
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
    },
    [
      go(
        'Eerste dagrit naast Sam',
        'Rijd op je mustang naast Sam Hawkens de eindeloze grasvlakte op.',
        { x: 25, z: 265 },
        { narrationId: 'b1_greenhorn_wetten' }
      ),
      track(
        'Spoorlezen: oud versus vers',
        'Activeer Spoorzoekersblik [G] en onderscheid de verse hoefsporen van oude afdrukken.',
        { x: 65, z: 235 },
        { x: 25, z: 265 }
      ),
      act(
        'Rookvrij kampvuur aanleggen',
        'Sprokkel droog prairiehout en graaf een ondiepe vuurkuil zodat geen vijand de rook ziet [F].',
        { x: 72, z: 222 }
      ),
      say(
        'Het verhaal van Sams pruik',
        'Bij het kleine vuurtje vertelt Sam waarom hij zijn wasberenmuts nooit afzet.',
        { x: 72, z: 222 },
        [
          ['Sam Hawkens', 'Jaren geleden hebben die schurken van Pawnees mijn schedelhuid meegenomen, als ik me niet vergis! Mijn lieve vrouw kocht een pruik voor me — lach niet, jongen, hihihi!'],
          ['Charley', 'Ik lach niet, Sam. Ik heb diepe eerbied voor iemand die dat overleefde en toch zijn humor bewaarde.'],
        ]
      ),
      stalk(
        'Nachtelijke luisterwacht',
        'Hurk [C] aan de rand van het kamp en luister naar het verschil tussen coyotes en verre ruiters.',
        { x: 84, z: 210 },
        { timeOfDay: 22.5 }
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

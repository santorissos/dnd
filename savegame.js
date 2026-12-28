window.SAVEGAME = {
  kolo: "start",
  hodiny: 24,
  uvod: {
    nadpis: "Tvoj hlas píše príbeh",
    text: "Spoločná hra na pokračovanie. Jeden hrdina, veľa hlasov a rozprávač, ktorý vám nič nedaruje. Kam pôjde, komu uverí a čo ho to bude stáť, rozhodujete vy.",
    kroky: ["Prečítaj si, čo sa stalo.","Do 24 hodín zahlasuj pod svojím menom.","Väčšina rozhodne, pri remíze kocky. Potom príde ďalšia časť."]
  },
  nadpis: "Kolo nula: akú hru chcete hrať?",
  text: "Príbeh ešte nezačal. Najprv rozhodnete, kde sa bude odohrávať a aký bude.",
  otazky: [
    {id:"svet", viac:true, text:"V akom svete?", moznosti:["Temná fantasy","Postapokalypsa","Vesmír","Horor","Detektívka","Piráti"]},
    {id:"ton", viac:true, text:"Aký tón?", moznosti:["Temný a vážny","Dobrodružný","S humorom"]},
    {id:"hlavne", viac:true, text:"Čoho má byť najviac?", moznosti:["Boja","Intríg","Prežitia","Tajomstiev","Romantiky"]},
    {id:"smrt", text:"Môže hrdina zomrieť?", moznosti:["Áno, a je koniec","Nie, ale prehra ho stojí niečo trvalé"]},
    {id:"obtiaznost", text:"Aká obtiažnosť?", moznosti:["Pohodová","Férová","Krutá"]},
    {id:"nadprirodzeno", text:"Koľko mágie a nadprirodzena?", moznosti:["Žiadne","Vzácne a desivé","Veľa"]},
    {id:"spolocnici", viac:true, text:"Kto má byť s hrdinom?", moznosti:["Nikto, je sám","Verný parťák","Celá družina","Zviera","Niekto, komu sa nedá veriť"]},
    {id:"kocky", text:"Kto má hádzať kockou?", moznosti:["Chcem hádzať sám","Nech hádže systém","Striedajme sa"]},
    {id:"tempo", text:"Ako často nová časť?", moznosti:["Každý deň","Každé dva dni"]},
    {id:"texty", text:"Aké dlhé časti príbehu?", moznosti:["Krátke a svižné","Dlhšie s atmosférou"]},
    {id:"nechcem", viac:true, vsetko:true, nepovinne:true, text:"Čo v hre nechceš?", moznosti:["Krvavé scény","Smrť zvierat","Pavúky a hmyz","Ubližovanie deťom","Romantiku"]},
    {id:"dlzka", text:"Ako dlhá kampaň?", moznosti:["Krátka (asi 2 týždne)","Stredná (asi mesiac)","Dlhá (kým nás to baví)"]}
  ]
};

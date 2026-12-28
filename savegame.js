window.SAVEGAME = {
  kolo: "k0",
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
    {id:"dlzka", text:"Ako dlhá kampaň?", moznosti:["Krátka (asi 2 týždne)","Stredná (asi mesiac)","Dlhá (kým nás to baví)"]}
  ]
};

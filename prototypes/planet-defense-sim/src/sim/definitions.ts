import type { PlayerTech, TechId, UnitKind } from './types';
export interface UnitDef { kind:UnitKind; cost:number; hull:number; shieldPercent:number; radius:number; range:number; damage:number; cooldown:number; speed:number; sprite:string; frameWidth:number; weapon:'laser1'|'laser2'|'meson' }
const fighter=(n:number,hull:number,damage:number,cost:number):UnitDef=>({kind:'fighter',cost,hull,shieldPercent:0,radius:16,range:180+(n>2?20:0)+(n>4?20:0),damage:damage*(n===1?1:2),cooldown:n>4?.7:n>2?.9:1,speed:150,sprite:`fighter_${n}`,frameWidth:26,weapon:n>2?'laser2':'laser1'});
export const UNIT_DEFS:Record<TechId,UnitDef> = {
 Fighter1:fighter(1,200,5,2000), Fighter2:fighter(2,300,5,4000), Fighter3:fighter(3,400,10,6000), Fighter4:fighter(4,500,10,8000), Fighter5:fighter(5,600,15,10000), Fighter6:fighter(6,700,15,12000),
 SpaceStation3:{kind:'station',cost:125000,hull:27000,shieldPercent:45,radius:45,range:340,damage:455,cooldown:.8,speed:0,sprite:'station3',frameWidth:90,weapon:'laser2'},
 MesonProjector:{kind:'projector',cost:40000,hull:27000,shieldPercent:0,radius:25,range:360,damage:600,cooldown:1.1,speed:0,sprite:'meson_projector',frameWidth:50,weapon:'meson'},
 InversionShield:{kind:'shield',cost:15000,hull:4100,shieldPercent:0,radius:25,range:420,damage:0,cooldown:0,speed:0,sprite:'inversion_shield',frameWidth:50,weapon:'laser1'},
 GarthogFighter1:{kind:'fighter',cost:0,hull:420,shieldPercent:0,radius:16,range:200,damage:20,cooldown:.9,speed:135,sprite:'garthog_fighter',frameWidth:26,weapon:'laser2'},
 GarthogFighter2:{kind:'fighter',cost:0,hull:520,shieldPercent:0,radius:16,range:200,damage:20,cooldown:.9,speed:135,sprite:'garthog_fighter',frameWidth:26,weapon:'laser2'},
 GarthogFighter3:{kind:'fighter',cost:0,hull:620,shieldPercent:0,radius:16,range:220,damage:30,cooldown:.7,speed:135,sprite:'garthog_fighter',frameWidth:26,weapon:'laser2'},
 GarthogFighter4:{kind:'fighter',cost:0,hull:720,shieldPercent:0,radius:16,range:220,damage:30,cooldown:.7,speed:135,sprite:'garthog_fighter',frameWidth:26,weapon:'laser2'},
 GarthogDestroyer1:{kind:'destroyer',cost:0,hull:2500,shieldPercent:25,radius:28,range:220,damage:180,cooldown:1,speed:85,sprite:'garthog_destroyer',frameWidth:50,weapon:'laser2'},
 GarthogDestroyer2:{kind:'destroyer',cost:0,hull:4500,shieldPercent:35,radius:28,range:320,damage:390,cooldown:1.1,speed:85,sprite:'garthog_destroyer',frameWidth:50,weapon:'laser2'},
 GarthogDestroyer3:{kind:'destroyer',cost:0,hull:5500,shieldPercent:45,radius:28,range:340,damage:470,cooldown:1,speed:85,sprite:'garthog_destroyer',frameWidth:50,weapon:'laser2'},
 GarthogDestroyer4:{kind:'destroyer',cost:0,hull:8000,shieldPercent:60,radius:28,range:360,damage:1080,cooldown:1.1,speed:85,sprite:'garthog_destroyer',frameWidth:50,weapon:'meson'},
 GarthogBattleship1:{kind:'flagship',cost:0,hull:4000,shieldPercent:60,radius:42,range:320,damage:430,cooldown:1.1,speed:55,sprite:'garthog_battleship',frameWidth:76,weapon:'laser2'},
 GarthogBattleship2:{kind:'flagship',cost:0,hull:8500,shieldPercent:60,radius:42,range:360,damage:680,cooldown:1.1,speed:55,sprite:'garthog_battleship',frameWidth:76,weapon:'meson'},
 GarthogBattleship3:{kind:'flagship',cost:0,hull:13000,shieldPercent:60,radius:42,range:360,damage:1200,cooldown:1.1,speed:55,sprite:'garthog_battleship',frameWidth:76,weapon:'meson'},
};
export const PLAYER_TECHS:PlayerTech[]=['Fighter1','Fighter2','Fighter3','Fighter4','Fighter5','Fighter6','SpaceStation3','MesonProjector','InversionShield'];
export function waveSpec(wave:number):{techId:TechId;count:number;label:string}{ const phase=(wave-1)%3, tier=Math.floor((wave-1)/3)+1; if(phase===0){const t=Math.min(4,tier) as 1|2|3|4;return{techId:`GarthogFighter${t}`,count:15,label:`15 Jäger · Stufe ${t}`}} if(phase===1){const t=Math.min(4,tier) as 1|2|3|4;return{techId:`GarthogDestroyer${t}`,count:10,label:`10 Zerstörer · Stufe ${t}`}} const t=Math.min(3,tier) as 1|2|3;return{techId:`GarthogBattleship${t}`,count:2,label:`2 Flaggschiffe · Stufe ${t}`}}

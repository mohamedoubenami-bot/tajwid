// Progression gardée dans le navigateur : dernière leçon, leçons terminées, meilleur score.
const CLE="tajwid-suivi",NB=6;
const entier=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
// Une sauvegarde absente ou abîmée ne doit jamais bloquer l'app
export const lire=t=>{let d;try{d=JSON.parse(t)}catch{}d??={};return {lecon:entier(d.lecon,NB-1)?d.lecon:0,lues:Array.isArray(d.lues)?[...new Set(d.lues.filter(x=>entier(x,NB-1)))]:[],record:entier(d.record,NB)?d.record:null}};
const brut=()=>{try{return localStorage.getItem(CLE)}catch{return null}};
export const suivi=lire(brut());
export const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(suivi))}catch{}};

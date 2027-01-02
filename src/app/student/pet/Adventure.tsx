import { useState } from "react";
import { X } from "lucide-react";

const trails = [
  {name:"Berry forest",level:1,target:"🍓",decoys:["🍄","🌿","🌸"],stamp:"🦊"},
  {name:"Coral cove",level:2,target:"🐚",decoys:["🐟","🪸","🦀"],stamp:"🐬"},
  {name:"Moon camp",level:3,target:"⭐",decoys:["🌙","💫","🪐"],stamp:"🚀"},
  {name:"Dino island",level:5,target:"🥚",decoys:["🌴","🪨","🌱"],stamp:"🦕"},
  {name:"Crystal caves",level:7,target:"💎",decoys:["🔮","💜","🪻"],stamp:"🦄"},
  {name:"Sky palace",level:10,target:"👑",decoys:["🌈","☁️","⚡"],stamp:"🏆"},
];

function shuffledTrail(index: number) {
  const current=trails[index];
  const items=[...current.decoys,...current.decoys,current.target,current.target,current.target];
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

export default function Adventure({studentId,level,name,onClose}:{studentId:string;level:number;name:string;onClose:()=>void}) {
  const key="pet:trail:"+studentId;
  const [earned,setEarned]=useState<number[]>(()=>{
    try { const ids=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(ids)?ids:[]; }
    catch { return []; }
  });
  const [place,setPlace]=useState(0);
  const [tiles,setTiles]=useState<string[]>([]);
  const [message,setMessage]=useState("");
  const site=trails[place];
  function visit(index:number){
    const items = shuffledTrail(index);
    setPlace(index);
    setTiles(items);
    setMessage("");
  }
  function choose(index:number){
    if(tiles[index]!==site.target) {setMessage("Look for "+site.target);return;}
    const next=tiles.map((tile,i)=>index===i?"":tile);
    if(next.includes(site.target)) {
      setTiles(next);
      setMessage("Found "+(3-next.filter(v=>v===site.target).length)+" / 3");
      return;
    }
    const stamps=Array.from(new Set([...earned,place]));
    setEarned(stamps);
    try { localStorage.setItem(key,JSON.stringify(stamps)); } catch { /* Session-only collection. */ }
    setMessage(name+" found "+site.stamp+"!");
    setTiles([]);
  }
  return <div className="bg-teal-950 text-white rounded-2xl p-4">
    <div className="flex items-center justify-between">
      <h2 className="font-bold">{tiles.length?site.name+" · Find 3 "+site.target:"Passport · "+earned.length+"/"+trails.length}</h2>
      <button aria-label="Finish adventure" onClick={onClose} className="p-3"><X size={19}/></button>
    </div>
    {tiles.length?<div className="grid grid-cols-3 gap-2">
      {tiles.map((tile,i)=><button key={i} disabled={!tile} onClick={()=>choose(i)} className="text-3xl rounded-xl min-h-14 bg-white/15">{tile||"✓"}</button>)}
    </div>:<div className="grid grid-cols-2 gap-2">
      {trails.map((t,i)=><button key={t.name} disabled={level<t.level} onClick={()=>visit(i)} className="rounded-xl min-h-16 p-2 text-sm bg-white/10 disabled:opacity-70">
        <span className="block text-xl">{earned.includes(i)?t.stamp:t.target}</span>
        {level<t.level?"Level "+t.level:t.name}
      </button>)}
    </div>}
    <p role="status" className="text-center mt-2 text-sm">{message}</p>
  </div>;
}

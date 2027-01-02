type Props = { type: string; name: string; hat?: string | null; room?: string | null; trick: string; level: number };

export default function PetScene({type, name, hat, room, trick, level}: Props) {
  const night = room === "env_space";
  const forest = room === "env_forest";
  const beach = room === "env_beach";
  const robot = type === "robot";
  const alien = type === "alien";
  const sleep = trick === "Sleep";
  const ink = "#19334d";
  const coat = robot ? "#96c6ff" : alien ? "#c6a2ff" : "#64e0b3";
  const shade = robot ? "#598adf" : alien ? "#9e79ea" : "#31b391";
  const effect = ({Snack:"🍓",Wash:"🫧",Sleep:"💤",Hug:"💗",Fetch:"⚽",Explore:"🦋",Dance:"✨"} as Record<string,string>)[trick];
  return <svg className="w-full" viewBox="0 0 420 260" role="img" aria-label={name + (trick ? " · " + trick : "")}>
    <defs>
      <linearGradient id="petSky" x2="0" y2="1">
        <stop stopColor={night ? "#252556" : forest ? "#8bdac6" : beach ? "#ffb784" : "#8bcfff"}/>
        <stop offset="1" stopColor={night ? "#865fce" : "#fff4cc"}/>
      </linearGradient>
      <linearGradient id="petCoat" x2="0.1" y2="1"><stop stopColor={coat}/><stop offset="1" stopColor={shade}/></linearGradient>
    </defs>
    <rect width="420" height="260" fill="url(#petSky)"/>
    <circle cx="342" cy="53" r="26" fill="#fff3af"/>
    {night ? <path d="M316 58l59-11M28 33h10m-5-5v10M130 49h10m-5-5v10M388 85h12m-6-6v12" stroke="#ffefc8" strokeWidth="3" strokeLinecap="round"/> :
    <path d="M21 66Q23 53 43 52Q60 18 83 50Q104 49 110 66M302 94Q307 80 319 82Q333 54 357 83Q375 80 381 94" fill="#fff" opacity=".83"/>}
    <path d="M0 155Q60 100 154 152T310 136Q368 108 420 148V260H0Z" fill={night?"#6953b7":beach?"#4abed6":"#6cc6ac"}/>
    {forest && [32,93,329,386].map(x=><g key={x} transform={"translate("+x+",132)"}><rect x="-7" width="14" y="-40" height="84" fill="#9f734c"/><path d="M0-103L-39 0H39Z" fill="#29856c"/><path d="M0-103L-32-36H32Z" fill="#39a976"/></g>)}
    <path d="M0 176Q134 140 247 181Q315 200 420 166V260H0Z" fill={night?"#514394":beach?"#ffe5a4":"#b2df80"}/>
    <path d="M0 213Q180 171 420 225V260H0Z" fill={night?"#393475":beach?"#f5d58b":"#d6ed94"}/>
    <ellipse cx="210" cy="219" rx="87" ry="10" fill="#235979" opacity=".18"/>
    {level >= 4 && <text x="24" y="211" fontSize="37">🌷</text>}
    {level >= 6 && <text x="330" y="221" fontSize="41">🐣</text>}
    <g className={sleep ? "pet-nap" : trick ? "pet-action" : "pet-idle"} stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {!robot && !alien && <>
        <path d="M242 192Q280 210 295 165Q309 216 239 217" fill={shade}/>
        <path d="M177 166Q151 131 119 139Q131 153 125 174Q145 168 167 187M247 166Q269 131 301 139Q289 153 296 174Q270 168 251 187" fill="#ffe593"/>
      </>}
      <rect x="165" y="134" width="90" height="83" rx={robot?20:42} fill="url(#petCoat)"/>
      <ellipse cx="210" cy="185" rx="28" ry="29" fill="#fff2cb" stroke="none"/>
      <path d="M163 210Q167 189 188 201Q198 211 189 219H165ZM257 210Q253 189 232 201Q222 211 231 219H255Z" fill={coat}/>
      {robot ? <><path d="M210 75V42"/><circle cx="210" cy="42" r="10" fill="#ffbd50"/><rect x="121" y="96" width="178" height="34" rx="12" fill={shade}/></> :
      alien ? <><path d="M188 79L172 42M232 79L248 42"/><circle cx="172" cy="42" r="9" fill={coat}/><circle cx="248" cy="42" r="9" fill={coat}/></> :
      <><path d="M164 83Q150 59 158 40L189 70M256 83Q270 59 262 40L231 70" fill="#ffc66b"/><path d="M162 99Q106 60 130 110L151 121M258 99Q314 60 290 110L269 121" fill={shade}/></>}
      <rect x="139" y="62" width="142" height="99" rx={robot?26:49} fill="url(#petCoat)"/>
      {robot && <rect x="151" y="79" width="118" height="69" rx="21" fill="#263d65"/>}
      <g fill={robot?"#b6f5ff":ink} stroke="none">
        {[174,246].map(x=>sleep || trick==="Hug" ? <path key={x} d={"M"+(x-9)+" 112q9 10 18 0"} fill="none" stroke={robot?"white":ink} strokeWidth="4"/> :
        <g key={x}><ellipse cx={x} cy="111" rx="10" ry="13"/><circle cx={x-3} cy="106" r="3.4" fill="white"/></g>)}
        <ellipse cx="162" cy="130" rx="10" ry="5" fill="#ff9c96"/><ellipse cx="258" cy="130" rx="10" ry="5" fill="#ff9c96"/>
      </g>
      <path d="M199 129Q210 142 221 129" stroke={robot?"#b6f5ff":ink} fill="none"/>
      <path d="M169 170Q161 189 182 183Q188 176 176 166M251 170Q259 189 238 183Q232 176 244 166" fill={coat}/>
      {hat==="hat_cap" && <path fill="#ff7863" d="M158 76Q170 22 228 43Q248 50 252 67L282 72Q256 87 158 76Z"/>}
      {hat==="hat_top" && <path fill="#6153a6" d="M152 69H175L168 21H252L245 69H268V78H152Z"/>}
      {hat==="hat_crown" && <path fill="#ffd44d" d="M174 68L160 24L193 45L210 13L227 45L260 24L246 68Z"/>}
      {hat==="hat_scarf" && <path fill="#ff725d" d="M165 149Q210 166 255 149L253 165L276 186L251 184L235 169Q202 176 167 164Z"/>}
    </g>
    {trick === "Wash" && [113,138,267,298].map((x,i)=><circle key={x} cx={x} cy={104+i*19} r={i%2 ? 14 : 9} fill="#fff9" stroke="white" strokeWidth="2"/>)}
    {trick === "Explore" && <path stroke="#fff" strokeWidth="3" strokeDasharray="5 8" fill="none" d="M0 243Q114 206 225 243T420 214"/>}
    {effect && <text x="279" y="99" fontSize="38" className="pet-pop">{effect}</text>}
  </svg>;
}

import { useId } from 'react';

const fiesta = ['#ff6296', '#ff9650', '#ffd856', '#63d5b7', '#42bace', '#a980dc', '#f573b0'];
const twilight = ['#8075d2', '#ae8ada', '#cba3ea', '#8ebdee', '#5cd1c8', '#aae6ca', '#91a3e1'];
const body = 'M89 79 105 67 129 79 143 126 169 134 220 129 244 139 245 183 236 205 230 255 204 255 204 204 156 204 145 251 118 251 122 194 104 182 88 136 56 139 45 128 49 110 77 94Z';
const petals = 'M158 85C135 40 107 39 95 58 84 75 97 98 108 110 67 93 43 106 46 130 47 147 71 157 95 158 57 176 54 203 74 214 91 225 113 212 127 196 116 234 132 255 154 250 173 246 177 223 179 203 198 240 226 241 237 222 246 206 234 186 216 172 257 181 276 163 270 144 264 124 242 121 218 122 249 98 248 72 228 64 208 55 189 73 177 94 182 58 173 41 157 43 145 44 144 57 158 85Z';
const strawberry = 'M66 112C65 77 96 63 126 67 143 69 151 79 160 79 178 67 207 59 231 74 264 96 247 139 229 167 211 197 175 235 154 244 133 249 93 199 75 157 69 142 66 125 66 112Z';
const star = 'M157 38Q160 32 164 40L190 101 255 111Q263 113 257 120L207 166 220 232Q221 241 213 237L157 206 98 236Q90 240 92 230L103 165 57 119Q52 112 61 110L126 100Z';

// A repeating sheet of individually cut paper tabs, clipped to each silhouette.
function Fringe({ id, colors, angle = 4, step = 16 }) {
  return <pattern id={id} width="72" height={colors.length * step} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
    {colors.map((color, row) => <g key={row} transform={`translate(0 ${row * step})`}>
      <rect width="72" height={step + 0.5} fill={color} />
      <path d={`M0 0h72v2L0 4Z`} fill="#51234d" opacity=".13" />
      {Array.from({ length: 13 }, (_, i) => {
        const x = i * 6 - 2, n = (i * 5 + row * 3) % 7;
        return <g key={i}>
          <path d={`M${x} 2l5 -1 -1 ${step - 3 - n / 2} -4 1Z`} fill={i % 3 === 0 ? '#50284d' : '#fff'} opacity={0.08 + n / 65} />
          <path d={`M${x + 5} ${step - 9 + n}l-1 7 1 -1Z`} fill="#522545" opacity=".38" />
        </g>;
      })}
    </g>)}
  </pattern>;
}

export function ProductArt({ id, className = '', hanging = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const key = suffix => `${uid}-${suffix}`;
  const fill = suffix => `url(#${key(suffix)})`;
  const donkey = id === 'fiesta' || id === 'luna';
  const colors = id === 'luna' ? twilight : fiesta;
  const shape = id === 'daisy' ? petals : id === 'berry' ? strawberry : id === 'moon' ? 'M208 65A100 100 0 1 0 208 225 77 77 0 0 1 208 65Z' : id === 'cupcake' ? 'M90 148h140l-20 99h-100Z' : id === 'mushroom' ? 'M78 132C80 77 119 52 159 52s79 25 81 80Z' : id === 'cactus' ? 'M109 73q0-24 19-24t19 24v54h31V96q0-18 17-18t17 18v75q0 26-24 26h-86q-24 0-24-26v-67q0-18 17-18t17 18v25h-3Z' : id === 'rocket' ? 'M160 35c39 34 61 74 61 126v31h-122v-31c0-52 22-92 61-126Z' : id === 'flutter' ? 'M159 130C127 62 60 59 51 98c-8 32 25 48 59 49-41 11-56 44-31 63 26 19 57-1 75-36 18 35 49 55 75 36 25-19 10-52-31-63 34-1 67-17 59-49-9-39-76-36-108 32Z' : star;
  const palettes = {
    daisy: ['#fffdf0', '#fff7df', '#fff9e9'], berry: ['#ff686b', '#f65163', '#f7616b'],
    flutter: ['#f69acb', '#e981c1', '#ffb2d8'], moon: ['#ffd675', '#ffe69a', '#f9c95f'],
    cupcake: ['#c987a8', '#e992bd', '#f5aacb'], mushroom: ['#e8616b', '#f4777d', '#da515f'],
    cactus: ['#55bb91', '#69caa0', '#429f7c'], rocket: ['#9f82d4', '#b69ae5', '#8063bc']
  };
  const palette = palettes[id] || ['#ffcf4e', '#ffde64', '#ffcd4c'];
  return <svg className={`product-art ${className}`} viewBox="0 0 320 285" aria-hidden="true">
    <defs>
      <Fringe id={key('paper')} colors={donkey || id === 'rainbow' ? colors : palette} step={donkey ? 16 : 11} />
      {id === 'daisy' && <Fringe id={key('center')} colors={['#ffce45', '#ffdb58']} step={8} />}
      {(id === 'berry' || id === 'cactus') && <Fringe id={key('leaves')} colors={id === 'cactus' ? ['#4caa80', '#78cc94', '#3b9475'] : ['#40b296', '#66c59e', '#339d85']} step={7} angle={-18} />}
      {id === 'mushroom' && <Fringe id={key('stem')} colors={['#ffefcc', '#ffdfb4', '#fff2d6']} step={9} angle={-2} />}
      {id === 'cupcake' && <Fringe id={key('frosting')} colors={['#fff2e9', '#fff8ef', '#ffe2df']} step={10} angle={-7} />}
      <linearGradient id={key('shade')} x1="0" x2="1" y1=".2" y2=".65">
        <stop stopColor="white" stopOpacity=".16" /><stop offset=".45" stopColor="white" stopOpacity="0"/><stop offset="1" stopColor="#773158" stopOpacity=".2"/>
      </linearGradient>
      <radialGradient id={key('shadow')}><stop stopColor="#553459" stopOpacity=".22"/><stop offset="1" stopColor="#553459" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="165" cy="263" rx="85" ry="9" fill={fill('shadow')} />
    {donkey ? <g transform="rotate(-7 160 150)">
      {hanging && <g fill="none" stroke="#8a6ba3" strokeWidth="1.8">
        <path className="long-string" d="M194 -100Q186 -5 174 73" strokeDasharray="3 2"/>
        <path d="m174 73 -30 56m30 -56 35 59"/>
      </g>}
      <g fill="none" strokeWidth="6">
        {colors.slice(0, 5).map((c, i) => <path key={c} d={`M235 146 Q${266 + i * 3} ${126 + i * 2} ${256 + i * 4} ${163 + i * 2} T${275 + i * 2} ${201 - i * 6}`} stroke={c}/>)}
      </g>
      <path d="M140 175 169 176 163 237 142 239ZM218 175 254 165 249 238 225 241Z" fill={fill('paper')}/>
      <path d="M140 175 169 176 163 237 142 239ZM218 175 254 165 249 238 225 241Z" fill="#53244e" opacity=".36"/>
      <path d="m103 88 -4 -52 9 -6 23 44ZM118 76l4 -53 10 -7 9 55Z" fill={fill('paper')}/>
      <path d="m124 69 4 -40 4 -4 4 39Z" fill="#f38cbd"/>
      <path d={body} transform="translate(11 -6)" fill={fill('paper')}/>
      <path d={body} transform="translate(11 -6)" fill="#713651" opacity=".28"/>
      <path d={body} fill={fill('paper')}/>
      <path d={body} fill={fill('shade')}/>
      <path d="m123 85 15 -11 17 10 -13 2 18 10 -14 1 17 11 -14 0 13 13 -14 -2 12 15 -16 -7Z" fill={fill('paper')}/>
      <path d="m48 116 19 -2 4 20 -14 5 -12 -10Z" fill="#e877a4" opacity=".82"/>
      <ellipse cx="57" cy="122" rx="2.4" ry="3" fill="#70375f"/>
      <ellipse cx="99" cy="100" rx="10" ry="11" fill="#fff9e3"/><ellipse cx="98" cy="101" rx="6.8" ry="7.5" fill="#35233b"/><circle cx="96" cy="98" r="2.4" fill="#fff"/>
      <path d="M91 87q6 -5 12 -2" fill="none" stroke="#724261" strokeWidth="2.7" strokeLinecap="round"/>
      <path d="m118 247 28 -1 -1 5 -28 1Zm86 2 27 -1 -1 7 -26 1Z" fill="#b33f91"/>
    </g> : id === 'rainbow' ? <g transform="rotate(-6 160 150)">
      {colors.slice(0, 6).map((c, i) => <path key={c} d={`M${45 + i * 14} 195a${115 - i * 14} ${122 - i * 14} 0 0 1 ${230 - i * 28} 0`} fill="none" stroke={c} strokeWidth="15"/>)}
      {[48, 205].map(x => <path key={x} d={`M${x} 216c-32 0 -31 -31 -9 -34 5 -21 30 -24 39 -7 24 -5 36 30 10 39Z`} fill="#fff9e9" stroke="#e3d9d8" strokeWidth="2"/>)}
    </g> : <g transform={`rotate(${id === 'star' ? 9 : -8} 160 150)`}>
      <path d={shape} transform="translate(8 5)" fill={id === 'daisy' ? '#dbb77b' : id === 'berry' ? '#bb3b57' : '#e9a43d'}/>
      <path d={shape} fill={fill('paper')}/><path d={shape} fill={fill('shade')}/>
      {id === 'daisy' && <><circle cx="159" cy="145" r="46" fill="#e8b546"/><circle cx="157" cy="141" r="46" fill={fill('center')}/>
        <g fill="#60414c"><ellipse cx="143" cy="137" rx="3.5" ry="5"/><ellipse cx="170" cy="137" rx="3.5" ry="5"/></g>
        <path d="M148 150q9 11 18 -1" fill="none" stroke="#60414c" strokeWidth="3" strokeLinecap="round"/></>}
      {id === 'berry' && <>{[[97,117],[130,110],[165,119],[201,106],[221,125],[111,148],[147,145],[186,150],[210,160],[125,178],[162,174],[184,190],[147,204],[162,220]].map(([x,y]) => <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3" ry="6" fill="#ffe8a1" transform={`rotate(16 ${x} ${y})`}/>)}
        <path d="M157 79q-9 -26 0 -43l9 4q-8 17 -1 31 26 -19 57 -6l-37 14 32 17q-29 2 -49 -8l-15 23 -4 -25q-29 18 -62 13l35 -24 -26 -9q30 -9 61 13Z" fill={fill('leaves')}/></>}
      {id === 'star' && <><ellipse cx="140" cy="145" rx="4" ry="6" fill="#63424a"/><ellipse cx="176" cy="145" rx="4" ry="6" fill="#63424a"/><path d="M149 159q9 11 18 -1" fill="none" stroke="#63424a" strokeWidth="3" strokeLinecap="round"/></>}
      {id === 'flutter' && <><path d={shape} fill={fill('paper')}/><path d={shape} fill={fill('shade')}/>
        {[[94,112],[128,96],[224,112],[191,96],[101,177],[218,177]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#fff3d4" opacity=".9"/> )}
        <path d="M158 124q-2-29-13-40m15 40q8-30 20-40" fill="none" stroke="#694264" strokeWidth="3" strokeLinecap="round"/>
        <path d="M143 154q17-13 34 0l-5 53-25 0Z" fill={fill('paper')}/>
        <path d="M151 209q-10 21-24 19m38-19q10 21 24 19" fill="none" stroke="#8065a2" strokeWidth="2" strokeLinecap="round"/></>}
      {id === 'moon' && <><ellipse cx="155" cy="134" rx="4" ry="6" fill="#6a5366"/><ellipse cx="185" cy="134" rx="4" ry="6" fill="#6a5366"/><path d="M158 149q11 11 23-1" fill="none" stroke="#6a5366" strokeWidth="3" strokeLinecap="round"/><path d="m87 77 3 8 8 1-7 5 1 8-7-4-7 4 2-8-7-5 8-1Zm151 110 2 6 6 1-5 3 1 7-5-3-6 3 1-7-5-3 6-1Z" fill="#fff4cc"/></>}
      {id === 'cupcake' && <><path d={shape} fill={fill('paper')}/><path d="M91 141q-9-17 8-21 1-26 27-25 13-27 38-15 22-26 40 1 26-1 28 26 21 7 9 23l-11 13H99Z" fill={fill('frosting')}/>
        <path d="M108 184h105m-99 22h88m-81 21h74" stroke="#ffb5ad" strokeWidth="5" strokeLinecap="round"/>
        {[[125,121],[153,110],[186,127],[206,105],[142,145],[181,144]].map(([x,y],i)=><path key={`${x}-${y}`} d={`M${x} ${y}l6 -8`} stroke={['#69bca4','#9d77c6','#f5bd43'][i%3]} strokeWidth="4" strokeLinecap="round"/> )}
        <circle cx="160" cy="93" r="13" fill="#f17477"/><path d="M160 81q-3-10 5-12" fill="none" stroke="#59946e" strokeWidth="3" strokeLinecap="round"/></>}
      {id === 'mushroom' && <><path d={shape} fill={fill('paper')}/><path d="M97 130q62 12 124 0l-8 22H105Z" fill="#fff1df"/>
        <path d="M130 151h60l11 91h-82Z" fill={fill('stem')}/>
        {[[112,104],[147,79],[183,90],[214,111],[158,112]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="#fff5db"/> )}
        <ellipse cx="144" cy="171" rx="3.5" ry="5" fill="#68445b"/><ellipse cx="174" cy="171" rx="3.5" ry="5" fill="#68445b"/><path d="M151 184q8 8 16 0" fill="none" stroke="#68445b" strokeWidth="3" strokeLinecap="round"/>
        <path d="M111 153h97" stroke="#efd5ad" strokeWidth="3" strokeDasharray="5 5"/></>}
      {id === 'cactus' && <><path d="M72 194h177l-13 53H85Z" fill="#db9876"/><path d="M82 204h155l-2 12H84Z" fill="#f3c497"/>
        <path d="M85 220q18-10 34 0t34 0 34 0 34 0" fill="none" stroke="#bd745e" strokeWidth="3"/>
        <path d="M161 67v115m-23-74h-15m15 0V82m45 42h17m-17 0V99" fill="none" stroke="#d4f1c8" strokeWidth="5" strokeLinecap="round"/>
        {[[126,84],[139,103],[183,105],[174,144],[148,159],[196,158],[127,150]].map(([x,y])=><path key={`${x}-${y}`} d={`m${x} ${y-4} 2 4-2 4-2-4Z`} fill="#358462"/> )}
        {[104,147,207].map((x,i)=><path key={x} d={`M${x} ${i===1?227:235}q5-7 10 0q-5 7-10 0Zm5-7v14`} fill="#fff0bd" stroke="#bd745e" strokeWidth="1.3"/> )}
      </>}
      {id === 'rocket' && <><path d={shape} fill={fill('paper')}/><path d={shape} fill={fill('shade')}/>
        <path d="M160 41v165" stroke="#fff1bf" strokeWidth="3" strokeDasharray="8 8"/>
        <circle cx="159" cy="128" r="25" fill="#e1f3f1" stroke="#684f8c" strokeWidth="5"/>
        <circle cx="159" cy="128" r="13" fill="#79c5c6"/><circle cx="154" cy="123" r="5" fill="#fff"/>
        <path d="m99 189-26 42 46-13m102-29 26 42-46-13" fill="#f39488" stroke="#754b91" strokeWidth="4" strokeLinejoin="round"/>
        <path d="m127 226 13 19-8-1 7 16-27-23 11 2Z" fill="#ffd45c"/><path d="m181 226-13 19 8-1-7 16 27-23-11 2Z" fill="#ffb34e"/>
        <path d="m152 74 5-9 5 9 9 2-7 6 2 9-9-5-8 5 2-9-7-6Z" fill="#fff2bd"/></>}
    </g>}
  </svg>;
}

function Spark({ x, y, size, color, angle = 0 }) {
  return <path transform={`translate(${x} ${y}) scale(${size / 20}) rotate(${angle})`} d="M0 -12Q2 -2 11 0 2 2 0 12 -2 2 -11 0 -2 -2 0 -12Z" fill={color}/>;
}

export function HeroArt() {
  return <div className="hero-art" aria-label="A rainbow-fringed Fiesta Donkey piñata hanging among paper confetti" role="img">
    <svg className="scene" viewBox="0 0 540 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d="M143 85C183 35 269 37 328 45 397 54 455 97 451 167 447 235 392 287 326 296 262 307 178 304 137 257 96 209 91 146 143 85Z" fill="#e8d7fb"/>
      <path d="M166 95c45 -43 120 -50 177 -30 61 21 94 68 79 123 -18 67 -77 102 -149 100 -69 -2 -132 -40 -142 -93 -6 -38 7 -76 35 -100Z" fill="#f0e3fb"/>
      <g fill="none" strokeLinecap="round">
        <path d="M54 96c15 -23 31 -20 26 -7 -5 12 -23 11 -20 -4 3 -13 17 -21 23 -25" stroke="#f3966c" strokeWidth="4"/>
        <path d="M426 234q18 -21 15 -3t15 -2" stroke="#9874ce" strokeWidth="4"/>
        <path d="m92 236 -10 -5m13 -5 -5 -10" stroke="#8565bb" strokeWidth="3"/>
        <path d="m399 90 7 -11m1 17 13 -3" stroke="#9073b9" strokeWidth="3"/>
      </g>
      <Spark x={69} y={174} size={25} color="#fff9d6" angle={9}/><Spark x={390} y={48} size={19} color="#ffcf56"/><Spark x={438} y={153} size={28} color="#fff1b8"/><Spark x={153} y={296} size={15} color="#9772c4"/>
      <path d="m121 58 9 -12 6 5 -9 11Zm270 212 5 -11 6 3 -4 11Z" fill="#e78db6"/>
      <path d="m100 276 2 -13 6 1 -1 13ZM422 55l6 -12 6 3 -6 12Z" fill="#60b8a6"/>
      <path d="m345 307 9 -7 4 5 -9 7Z" fill="#f5a15c"/>
      <circle cx="102" cy="153" r="3" fill="#a27ac7"/><circle cx="368" cy="78" r="3" fill="#ee98b7"/>
    </svg>
    <div className="hero-donkey"><ProductArt id="fiesta" hanging/></div>
    <div className="art-note">Meet Fiesta!<svg viewBox="0 0 64 35" aria-hidden="true"><path d="M60 29C29 34 11 24 9 6m-6 8 6 -10 11 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
  </div>;
}

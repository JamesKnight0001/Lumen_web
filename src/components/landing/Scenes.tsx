import { useId } from "react";

// Shared scenery for the docs banner and installation panel.
export function LaunchScene({ compact = false }: { compact?: boolean }) {
  const id = useId();
  return (
    <svg className="launch-art" aria-hidden="true" viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id} x2=".2" y2="1">
          <stop stopColor="#08153b"/><stop offset=".38" stopColor="#1c3a80"/><stop offset=".74" stopColor="#3c62b8"/><stop offset="1" stopColor="#94d0f8"/>
        </linearGradient>
        <linearGradient id={id+"a"} x1="0" y1="0" x2="1" y2=".1">
          <stop offset="0" stopColor="#5efaf2" stopOpacity="0"/><stop offset=".38" stopColor="#5efaf2" stopOpacity=".32"/><stop offset=".76" stopColor="#729cff" stopOpacity=".22"/><stop offset="1" stopColor="#5efaf2" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id={id+"p"} x2="0" y2="1">
          <stop stopColor="#b2ffff"/><stop offset="1" stopColor="#7ab7fa" stopOpacity=".1"/>
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill={`url(#${id})`}/>
      <path fill={`url(#${id}a)`} d="M-20 112Q130 56 260 94T520 58V116Q340 142 180 120T-20 156Z"/>
      <g transform={compact ? "translate(336 123)" : "translate(121 96) scale(.79)"}>
        <circle r="108" fill="#7cf9ff" opacity=".09"/>
        <circle r="72" fill={`url(#${id}p)`}/>
        <ellipse rx="129" ry="12" transform="rotate(-18)" fill="none" stroke="#b7fcff"/>
        <circle cx="97" cy="-40" r="4" fill="#dcfffd"/>
      </g>
      <path fill="#d4ffff" d="M56 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM430 103l2 9 8 2-8 2-2 9-2-9-8-2 8-2ZM253 49l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM186 28a2 2 0 1 1 0 .1ZM368 42a1.6 1.6 0 1 1 0 .1ZM402 152a1.5 1.5 0 1 1 0 .1Z"/>
      <path fill="#345095" d="M0 182L65 156L159 209L245 162L284 172L377 127L480 181V300H0Z"/>
      <path fill="#213e7d" d="M0 211L63 185L176 226L232 215L306 240L480 151V300H0Z"/>
      {!compact && <g className="ship" transform="translate(317 96) rotate(-39)">
        <path fill="#ff791e" d="M-39 -9Q-214 -15 -390 40Q-187 5 -39 10Z"/>
        <path fill="#ffeaa1" d="M-39 -5L-179 4L-39 5Z"/>
        <path fill="#ff731e" d="M0 -12L-58 -37L-32 0L-58 37L0 12Z"/>
        <path fill="#f6fcff" d="M-40 -12Q11 -34 76 0Q13 33 -40 12Z"/>
        <path fill="#81b7e9" d="M-40 0H76Q13 33 -40 12Z"/>
        <path fill="#142e55" d="M18 -12L48 -2H15Z"/>
        <path fill="#eb4c13" d="M-53 0L-13 -4L5 0L-13 4Z"/>
      </g>}
      <path fill="#0f2851" d="M0 204L140 275L210 255L265 265L403 211L480 203V300H0Z"/>
      <path fill="#071933" d="M0 268L48 247L130 277L216 300L365 270L480 221V300H0Z"/>
    </svg>
  );
}

export function TargetArt({index}: {index: number}) {
  return (
    <svg aria-hidden="true" className="target-art" viewBox="0 0 360 154">
      <g fill="none" stroke="currentColor" opacity=".32">
        <ellipse cx="180" cy="81" rx="150" ry="28" transform="rotate(-14 180 81)"/>
        <ellipse cx="180" cy="81" rx="120" ry="22" transform="rotate(16 180 81)" strokeDasharray="4 7"/>
      </g>
      <path fill="currentColor" d="M79 33l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM277 97l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      {index===0 && <g className="target-object" transform="translate(180 78) skewY(-9)">
        <rect x="-58" y="-34" width="110" height="81" rx="9" fill="#3478ad"/>
        <rect x="-53" y="-41" width="110" height="82" rx="9" fill="#0d2648" stroke="currentColor" strokeWidth="2"/>
        <path d="M-52 -19H56" stroke="#40618b"/>
        <path d="M-32 -3L-16 10L-32 23M-4 23H22" stroke="currentColor" fill="none" strokeWidth="6"/>
        <circle cx="-39" cy="-30" r="3" fill="#ff8944"/><circle cx="-28" cy="-30" r="3" fill="currentColor"/>
      </g>}
      {index===1 && [100,78,56].map((y,i)=>
        <g key={y} transform={`translate(180 ${y})`}>
          <g className="plate">
            <path fill="#142648" stroke="currentColor" strokeWidth="1.5" d="M-70 0L0 -31L70 0V7L0 39L-70 7Z"/>
            <path fill={["#2c4266","#bf4b24","#ff9346"][i]} d="M-70 0L0 -31L70 0L0 31Z"/>
            {i===2 && <path fill="#fff2ce" d="M-26 0L0 -12L26 0L0 12Z"/>}
          </g>
        </g>)}
      {index===2 && <g transform="translate(180 76) scale(1 .68) rotate(45)">
        {[0,90,180,270].map(a=><path key={a} transform={`rotate(${a})`} stroke="currentColor" strokeWidth="4" d="M-34 -50V-70M-17 -50V-70M0 -50V-70M17 -50V-70M34 -50V-70"/>)}
        <rect x="-52" y="-52" width="104" height="104" rx="9" stroke="currentColor" strokeWidth="2" fill="#192453"/>
        <rect x="-35" y="-35" width="70" height="70" rx="4" fill="#5756bf"/>
        <path fill="currentColor" d="M-35 -35H35L-35 35Z"/>
        <path fill="#effcff" d="M-15 -15H15V15H-15Z"/>
      </g>}
    </svg>
  );
}

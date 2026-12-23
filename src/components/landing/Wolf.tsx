import { useLayoutEffect, useRef } from "react";

// Twelve beats per stride. Elbow/knee, wrist/hock, paw pivot, toe angle.
// During stance the pivot moves 50 units per beat, matching the snow.
const front = [
  [727,281,814,291,850,307,23],
  [701,315,782,354,813,385,32],
  [660,339,743,394,774,418,0],
  [634,346,708,394,724,418,0],
  [621,337,665,399,674,418,0],
  [612,322,616,395,624,418,0],
  [603,296,573,369,561,394,59],
  [622,289,612,367,586,380,108],
  [649,302,696,358,669,375,119],
  [685,296,750,328,742,359,84],
  [708,274,787,290,807,320,47],
  [727,266,816,271,850,280,15],
];
const hind = [
  [377,273,310,305,253,338,151],
  [398,283,335,300,273,318,166],
  [441,298,369,308,309,327,156],
  [502,304,422,327,361,353,116],
  [538,295,464,338,420,375,85],
  [552,279,495,332,491,386,52],
  [551,280,508,343,546,387,20],
  [533,308,487,371,545,418,0],
  [505,341,448,382,495,418,0],
  [479,357,409,375,445,418,0],
  [439,336,366,363,395,418,0],
  [418,311,337,341,310,387,95],
];

// Drop, pitch and extension. The skull trails the shoulder on landing,
// then reaches ahead while the forelegs are still gathering.
const neck = [
  [-12,-4,18],[-5,-3,18],[7,0,12],[21,5,4],[29,8,-5],[17,6,-13],
  [0,1,-17],[-11,-2,-13],[-6,1,-7],[3,3,2],[-4,0,9],[-13,-4,15],
];

function pose(rows: number[][], beat: number) {
  const i = Math.floor(beat);
  const u = beat - i;
  const row = (offset: number) => rows[(i + offset + rows.length) % rows.length];
  return row(0).map((v, j) => {
    const next = row(1)[j];
    if (v === next) return v;
    const start = (next - row(-1)[j]) / 2;
    const end = (row(2)[j] - v) / 2;
    return v + (next-v)*u*u*(3-2*u) + u*(1-u)*(start*(1-u)-end*u);
  });
}

// Independently tapered segments overlap at their pivots. A folded wrist
// can reverse direction without twisting the outline of the forearm.
function segment(x: number, y: number, a: number, b: number, r: number, w: number) {
  const length = Math.hypot(a-x,b-y);
  const nx = (b-y)/length, ny = (x-a)/length;
  return `M${x+nx*r} ${y+ny*r}
    Q${x*.6+a*.4+nx*r} ${y*.6+b*.4+ny*r} ${a+nx*w} ${b+ny*w}
    A${w} ${w} 0 0 1 ${a-nx*w} ${b-ny*w}
    L${x-nx*r} ${y-ny*r} A${r} ${r} 0 0 1 ${x+nx*r} ${y+ny*r}Z`;
}

function Limb({far}: {far?: boolean}) {
  return (
    <g data-limb="" fill={far ? "#739fdf" : "#fffdf6"}>
      <path/>
      <path d="M-10 -5Q-5 -13 6 -10L18 -7Q25 -4 24 5L21 10H-4Q-13 9 -10 -5Z"/>
    </g>
  );
}

function limb(group: SVGGElement, x: number, y: number, frame: number[], rear: boolean) {
  const [a,b,c,d,e,height,angle] = frame;
  // Rotate about the pad and keep the toe from sinking below the snow.
  const radians = angle*Math.PI/180;
  const f = Math.min(height,428-10*Math.cos(radians)-21*Math.sin(radians));
  const [fur,paw] = Array.from(group.children);
  fur.setAttribute("d",segment(x,y,a,b,rear?41:30,rear?21:16)
    + segment(a,b,c,d,rear?19:15,10) + segment(c,d,e,f,10,8));
  paw.setAttribute("transform",`translate(${e} ${f}) rotate(${angle})`);
}

// Both edges share a centreline so the cloth stays continuous through folds.
function sweep(sample: (u: number) => [number, number, number]) {
  const upper = [], lower = [];
  for (let i = 0; i <= 36; i++) {
    const [x, y, radius] = sample(i/36);
    upper.push(x.toFixed(1) + " " + (y-radius).toFixed(1));
    lower.push(x.toFixed(1) + " " + (y+radius).toFixed(1));
  }
  return "M" + upper.join("L") + "L" + lower.reverse().join("L") + "Z";
}

function rumpHeight(t: number) {
  return 249 - 21*Math.sin(t) - 15*Math.cos(2*t-.15);
}

function draw(wolf: SVGGElement, phase: number, gust = 0) {
  const t = phase * Math.PI * 2;
  const hip = 458 - 30*Math.cos(t);
  const rump = rumpHeight(t);
  const chest = 254 + 21*Math.sin(t) - 17*Math.cos(2*t-.36);
  const shoulder = 666 + 13*Math.cos(t-.5);
  const flex = 13*(1-Math.cos(t));
  // The neck absorbs the forefoot impact before the muzzle dips.
  const [lift,pitch,reach] = pose(neck,phase*12);
  const bob = lift + 5*gust;
  const tilt = pitch + 2.2*gust;
  function plume(u: number) {
    const lag = t - 3.45*u;
    const y = rumpHeight(lag) - 13 + 32*Math.sin(2.8*u)
      + u*(13*Math.sin(lag+1.5) + 7*Math.sin(2*lag) + 16*gust*u);
    return { x: hip-12-242*u, y, r: (18+18*Math.sin(Math.PI*u))*(1-u**3)**.76 };
  }
  const tail = sweep(u => {
    const {x,y,r} = plume(u);
    return [x,y,r];
  });
  const underside = sweep(u => {
    const {x,y,r} = plume(u);
    return [x,y+r*.67,r*.33];
  });

  // Only the knot follows the head rigidly. Propagate the wave downwind.
  const angle = tilt*Math.PI/180;
  const knotX = 700+reach-19*Math.cos(angle)+42*Math.sin(angle);
  const knotY = 230+bob-19*Math.sin(angle)-42*Math.cos(angle);
  function scarf(short: boolean) {
    const length = short ? 226 : 346;
    return sweep(u => {
      const wind = t - length*u/48 + gust*u*.8 + (short ? .35 : 0);
      const y = knotY - (short ? 21 : 50)*(1-Math.exp(-5*u))
        + u*(12-bob*.8+8*gust) + (1-Math.exp(-4*u))*
          (15*Math.sin(wind) + 4*Math.sin(2*wind+.6));
      const width = (short ? 8 : 12) + 2*Math.sin(wind+.7);
      const radius = width*(1-u**6);
      return [knotX-length*u, y, radius];
    });
  }
  const legs = wolf.querySelectorAll<SVGGElement>("[data-limb]");
  const beat = phase*12;
  limb(legs[0],hip,rump,pose(hind,beat+1.18),true);
  limb(legs[1],shoulder,chest,pose(front,beat+1.12),false);
  limb(legs[2],hip,rump,pose(hind,beat),true);
  limb(legs[3],shoulder,chest,pose(front,beat),false);
  const paths = wolf.querySelectorAll<SVGPathElement>("[data-pose]");
  const shapes = [
    tail, underside,
    `M${hip-46} ${rump+15} Q${hip-60} ${rump-54} ${hip+25} ${rump-55}
     C548 ${rump-55-flex} 595 ${chest-51-flex} ${shoulder} ${chest-65}
     L731 ${chest+13} Q700 ${chest+95} 612 ${chest+63}
     Q540 ${rump+27-flex} ${hip} ${rump+53}Z`,
    `M${hip} ${rump+53} Q540 ${rump+27-flex} 612 ${chest+63}
     Q700 ${chest+95} 731 ${chest+13} L644 ${chest+37}
     Q582 ${chest+16-flex} ${hip+32} ${rump-3} L${hip} ${rump+23}Z`,
    scarf(true),
    scarf(false),
  ];
  shapes.forEach((shape,i) => paths[i].setAttribute("d",shape));
  // Powder leaves the snow at toe-off, then falls behind the runner.
  wolf.querySelectorAll<SVGPathElement>("[data-spray]").forEach((spray, index) => {
    const age = (phase + (index ? .16 : .57)) % 1;
    const origin = index ? 393 : 620;
    let flecks = "";
    for (let i = 0; i < 9; i++) {
      const u = age*(1.18+(i*7%13)*.06);
      if (u >= 1) continue;
      const x = origin - age*(608+i*11) + (i*47%41)-18;
      const y = 428 - 4*u*(1-u)*(9+(i*31%68));
      const r = (1-u)*(2+i%5)*Math.min(1,u*13);
      flecks += `M${x} ${y}l${r*2} -1l${-r} ${r}Z`;
    }
    spray.setAttribute("d",flecks);
  });
  const shadow = wolf.querySelector("ellipse")!;
  shadow.setAttribute("cx",String(542+96*Math.sin(t-.1)));
  shadow.setAttribute("rx",String(164-32*Math.cos(2*t)));
  shadow.setAttribute("opacity",String(.36-.14*Math.cos(2*t)));
  const jaw = 2+1.8*Math.sin(t-1.6)+gust;
  wolf.querySelector("[data-jaw]")!.setAttribute("transform",`rotate(${jaw} 799 226)`);
  wolf.querySelector("[data-ruff]")!.setAttribute("transform",`rotate(${6*Math.sin(t-1.3)} 694 219)`);
  const earAngle = 8*Math.sin(t-1.4) + 3*gust - 8;
  wolf.querySelector("[data-ear]")!.setAttribute("transform",`rotate(${earAngle} 734 151)`);
  const headPose = `translate(${reach} ${bob}) rotate(${tilt} 700 230)`;
  wolf.querySelectorAll("[data-head]").forEach(part => part.setAttribute("transform",headPose));
}

export function Wolf() {
  const ref = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const wolf = ref.current!;
    const sky = wolf.closest(".sky")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const tracks = sky.querySelector(".tracks")!;
    let ground: Animation | undefined;
    let stride = 480;
    function run() {
      // The ground travels 1000 units per loop, the wolf covers 600 per stride.
      // Toggling reduced motion can replace the CSS animation entirely.
      if (!ground || ground.playState === "idle") {
        ground = tracks.getAnimations()[0];
        stride = Number(ground?.effect?.getTiming().duration ?? 800)*.6;
      }
      const elapsed = Number(ground?.currentTime ?? 0);
      draw(wolf,(elapsed % stride)/stride,Math.sin(elapsed*2*Math.PI/(5*stride)));
      frame = requestAnimationFrame(run);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) draw(wolf,0);
      else if (!sky.matches(".paused,.offscreen")) {
        ground = undefined;
        run();
      }
    }
    const observer = new MutationObserver(sync);
    observer.observe(sky,{attributes:true,attributeFilter:["class"]});
    reduced.addEventListener("change",sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change",sync);
    };
  },[]);
  return (
    <g ref={ref} transform="rotate(-7 500 430)">
      <ellipse cy="430" ry="6" fill="#174578"/>
      <path data-spray="" fill="#d9faff" opacity=".85"/>
      <path data-spray="" fill="#d9faff"/>
      <Limb far/>
      <Limb far/>
      <path data-pose="" fill="#fffdf6"/>
      <path data-pose="" fill="#98bbf1"/>
      <path data-pose="" fill="#fffdf6"/>
      <path data-pose="" fill="#98bbf1"/>
      <Limb/>
      <Limb/>
      <g data-head="">
        <g data-ruff="">
          <path fill="#fffdf6" d="M575 222L642 184L620 185L709 157L751 245L673 299L686 273L636 287L660 250Z"/>
          <path fill="#98bbf1" d="M638 246L705 213L712 260L664 279L679 249Z"/>
        </g>
      </g>
      <path data-pose="" fill="#ea4116"/>
      <path data-pose="" fill="#ff7819"/>
      <g data-head="">
        <path fill="#739fdf" d="M755 170L743 119L798 163Z"/>
        <g data-jaw="">
          <path fill="#142753" d="M791 209L869 225L854 241L791 239Z"/>
          <path fill="#98bbf1" d="M788 225L861 235L848 245L783 243Z"/>
        </g>
        <path fill="#fffdf6" d="M675 196L735 155Q794 140 826 190L886 208L875 227L856 231L808 222L748 262L759 245L685 254L711 230L674 229L700 209Z"/>
        <path fill="#98bbf1" d="M685 254L752 204L802 222L785 227L801 233L748 262L759 245Z"/>
        <g data-ear="">
          <path fill="#fffdf6" d="M726 175L695 101Q742 116 766 163Z"/>
          <path fill="#142753" d="M720 151L695 101L747 139L719 128Z"/>
        </g>
        <path fill="#142753" d="M858 200L887 207L878 223L868 221ZM776 173L815 189L823 204L799 197ZM807 222L873 226L855 232Z"/>
        <path fill="#13f5ff" d="M795 185L813 191L818 199L803 195Z"/>
        <path fill="#ff6816" d="M686 168Q715 228 755 266L727 286Q679 239 665 182Z"/>
        <path fill="#cf3717" d="M665 182L687 211L708 251Z"/>
      </g>
    </g>
  );
}

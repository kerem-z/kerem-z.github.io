"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, film, mix, seg, veil, type G } from "../story/art";
import { Story, Tell, type Step } from "../story/Story";
import story from "../story/story.module.css";
import styles from "./ideas.module.css";

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

/**
 * M is the largest solid whose shadows along the three axes are a disc, a square and a
 * triangle. The body on the screen is M with everything removed that is farther than
 * uCut from the three sheets z = -1, x = 0, y = 0. Every uCut > 0 gives the same shadows.
 */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uAt;uniform float uZoom,uTurn,uCut,uBody,uGlow;uniform vec3 uLamp;
out vec4 o;
const float W=2.15;
vec3 spin(vec3 p){float c=cos(uTurn),s=sin(uTurn);p.xz=mat2(c,-s,s,c)*p.xz;float d=sin(uTurn)*.45,a=cos(d),b=sin(d);p.xy=mat2(a,-b,b,a)*p.xy;return p;}
float map(vec3 q){vec3 p=spin(q);
 float m=max(length(p.xy)-1.,max(abs(p.y),abs(p.z))-1.);
 m=max(m,(2.*abs(p.x)+p.z-1.)/2.23607);
 float c=min(abs(p.z+1.),min(abs(p.x),abs(p.y)))-uCut;
 return max(m,c)-.004;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float lit(vec3 p,vec3 d){float t=.02,r=1.;for(int i=0;i<120;i++){float h=map(p+d*t);if(h<.0025)return 0.;r=min(r,26.*h/t);t+=clamp(h,.012,.35);if(t>5.5)break;}return clamp(r,0.,1.);}
vec3 A=vec3(1.,.7,.34),B=vec3(.36,.62,1.),C=vec3(.62,.86,.42);
void main(){
 vec2 uv=(gl_FragCoord.xy-uAt*uRes)/uRes.y/uZoom;
 vec3 ro=vec3(6.6,4.6,8.2),ta=vec3(-.55,-.5,-.55);
 vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 rd=normalize(f*3.1+r*uv.x+u*uv.y);
 vec3 tw=(vec3(-W)-ro)/rd;                 // the three walls meet in one corner
 float T=1e9;int k=0;for(int i=0;i<3;i++)if(rd[i]<0.&&tw[i]>0.&&tw[i]<T){T=tw[i];k=i;}
 vec3 col=vec3(.012,.013,.018);
 float t=7.5,hit=0.;
 if(uBody>.001){for(int i=0;i<90;i++){float h=map(ro+rd*t);if(h<.0008){hit=1.;break;}t+=h;if(t>T||t>16.)break;}}
 vec3 p=ro+rd*T,wall;
 { vec3 n=vec3(0);n[k]=1.;
   vec2 q=k==2?p.xy:k==0?p.zy:p.xz;
   float on=k==2?uLamp.x:k==0?uLamp.y:uLamp.z;
   vec3 c=k==2?A:k==0?B:C;
   float d=length(q);
   float spot=smoothstep(2.05,1.62,d)*(1.-.24*d*d/3.);
   float s=on>.001&&spot>0.?lit(p+n*.01,n):1.;
   float g=fract(sin(dot(floor(p.xy*160.+p.z*90.),vec2(12.9,78.2)))*43758.5);
   float e=min(min(p.x,p.y)+W+(k==2?0.:9.),min(p.z,max(p.x,p.y))+W+9.);
   vec3 amb=vec3(.012,.0125,.017)*(1.+.5*(uLamp.x+uLamp.y+uLamp.z))/(1.+.05*dot(p,p));
   wall=amb+c*on*spot*s*.62*(.96+.07*g)+c*on*exp(-d*d*.22)*.022;
 }
 col=wall;
 if(hit>.5){
   vec3 q=ro+rd*t,n=nor(q);
   vec3 v=-rd,l=vec3(0);
   float a=n.z>0.&&uLamp.x>0.?lit(q+n*.012,vec3(0,0,1)):0.,b=n.x>0.&&uLamp.y>0.?lit(q+n*.012,vec3(1,0,0)):0.,c=n.y>0.&&uLamp.z>0.?lit(q+n*.012,vec3(0,1,0)):0.;
   l=A*uLamp.x*max(n.z,0.)*a+B*uLamp.y*max(n.x,0.)*b+C*uLamp.z*max(n.y,0.)*c;
   float fr=pow(1.-max(dot(n,v),0.),4.);
   vec3 body=vec3(.86,.84,.8)*(l*.72+vec3(.05,.052,.064)*(1.+n.y*.5))+fr*.06;
   body*=.62+.38*smoothstep(-1.5,1.4,q.y+q.z*.5);
   col=mix(col,body,uBody);
 }
 col=col/(1.+col*.32);col=pow(col,vec3(.4545));
 o=vec4(col,1);}`;

type View = { turn: number; cut: number; body: number; lamp: number[] };

function lens() {
  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const pr = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindVertexArray(gl.createVertexArray());
  const u = (n: string) => gl.getUniformLocation(pr, n);
  const at = { res: u("uRes"), at: u("uAt"), zoom: u("uZoom"), turn: u("uTurn"), cut: u("uCut"), body: u("uBody"), lamp: u("uLamp") };
  let last = "";
  return {
    cv,
    /** Draws only when something has changed, so a resting picture costs nothing. */
    paint(w: number, h: number, x: number, y: number, zoom: number, v: View) {
      const key = [w, h, x, zoom, v.turn.toFixed(4), v.cut.toFixed(4), v.body.toFixed(3), v.lamp.map((l) => l.toFixed(3))].join();
      if (key === last || gl.isContextLost()) return;
      last = key;
      const k = Math.min(1, 1100 / Math.max(w, h));
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(at.res, cv.width, cv.height);
      gl.uniform2f(at.at, x, y);
      gl.uniform1f(at.zoom, zoom);
      gl.uniform1f(at.turn, v.turn);
      gl.uniform1f(at.cut, v.cut);
      gl.uniform1f(at.body, v.body);
      gl.uniform3f(at.lamp, v.lamp[0], v.lamp[1], v.lamp[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Without WebGL the three shadows are still there, flat. */
function flat(g: G, w: number, h: number, x: number, y: number, r: number, lamp: number[]) {
  g.fillStyle = "#15161c";
  g.fillRect(0, 0, w, h);
  ["#e8c48a", "#a9c8ea", "#cfdcab"].forEach((c, i) => {
    const px = x + (i - 1) * r * 2.5;
    g.globalAlpha = lamp[i];
    g.fillStyle = c;
    g.fillRect(px - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
    g.fillStyle = "#15161c";
    g.beginPath();
    if (i === 0) g.arc(px, y, r * 0.8, 0, 7);
    else if (i === 1) g.rect(px - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
    else {
      g.moveTo(px - r * 0.8, y - r * 0.8);
      g.lineTo(px + r * 0.8, y - r * 0.8);
      g.lineTo(px, y + r * 0.8);
    }
    g.fill();
  });
  g.globalAlpha = 1;
}

function Range({ label, ends, onChange, children }: { label: string; ends: [string, string]; onChange: (v: number) => void; children: (v: number) => string }) {
  const [v, setV] = useState(0);
  const say = children(v);
  return (
    <>
      <label className={styles.slider}>
        <span>
          <i>{ends[0]}</i> <i>{ends[1]}</i>
        </span>
        <input
          type="range"
          min={0}
          max={1000}
          value={v}
          aria-label={label}
          onChange={(e) => {
            setV(+e.target.value);
            onChange(+e.target.value / 1000);
          }}
        />
      </label>
      <div className={story.answer} aria-live="polite">
        <Tell key={say}>{say}</Tell>
      </div>
    </>
  );
}

export function ShadowsStory({ children }: { children: React.ReactNode }) {
  const turn = useRef(0);
  const carve = useRef(0);
  const gl = useRef<ReturnType<typeof lens> | undefined>(undefined);
  useEffect(
    () => () => {
      gl.current?.free();
      gl.current = undefined;
    },
    [],
  );
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => {
    if (gl.current === undefined) gl.current = lens();
    const phone = w < 860;
    const lamp = [seg(z, 1.45, 1.9), seg(z, 2.45, 2.9), seg(z, 3.45, 3.9)];
    // One lamp at a time while its witness speaks
    const solo = [near01(z, 2), near01(z, 3), near01(z, 4)];
    const talk = Math.max(...solo);
    const L = lamp.map((l, i) => l * mix(1, 0.16 + 0.84 * solo[i], talk));
    const free = seg(z, 5.45, 5.7) * (1 - seg(z, 6.4, 6.8));
    const hand = seg(z, 7.4, 7.7);
    const own = seg(z, 9.6, 9.9) * (0.5 - 0.5 * Math.cos(t * 0.5));
    const c = Math.max(hand * carve.current * (1 - seg(z, 9.4, 9.7)), own);
    const view: View = { turn: free * turn.current * Math.PI * 2, cut: 1.05 * Math.pow(0.035, c), body: seg(z, 5.4, 5.85), lamp: L };
    const x = phone ? 0.5 : 0.7;
    const y = phone ? 0.33 : 0.46;
    if (gl.current) {
      gl.current.paint(w, h, x, y, phone ? Math.min(0.8, (w / h) * 1.25) : 0.92, view);
      g.drawImage(gl.current.cv, 0, 0, w, h);
    } else flat(g, w, h, w * x, h * (1 - y), Math.min(w, h) * 0.1, L);
    veil(g, w, h, "#15161c", 0.9);
    film(g, w, h, t, 0.3, 0.6);
  }, []);

  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>Three honest shadows</h1>
          <Tell>A story about a thing that you cannot see. (Please scroll. It is dark, but there are lamps.)</Tell>
        </>
      ),
    },
    { body: <Tell>In a dark room, something hangs in the air. You are not allowed to see it. (I took it out of the picture. (It is still there. I promise.)) But you may use the lamps.</Tell> },
    { body: <Tell>The first lamp is yellow. A woman looks at the wall behind the thing and writes: it is a ball. (She drew a very good circle. Nobody can say anything against this circle.)</Tell> },
    { body: <Tell>The second lamp is blue, and it shines from the side. A man writes: it is a box. (He measured all four corners. He has never been so sure of something.)</Tell> },
    { body: <Tell>The third lamp hangs above. A child looks at the floor and says: it is a tent. (Nobody asked the child. (The child is also right.))</Tell> },
    { body: <Tell>So they argue. Ball, box, tent. Each of them can take you to the wall and show you. (This is the terrible thing about it. Nobody is lying.)</Tell> },
    {
      body: (
        <>
          <p>All right, here it is. Turn it.</p>
          <Range label="Turn the object" ends={["as it hung", "once around"]} onChange={(v) => (turn.current = v)}>
            {(v) => (v === 0 ? "(From straight ahead it is a circle, from the side a square, from above a triangle.)" : v < 940 ? "Now all three shadows are different, and nobody has a name for them. (They only asked from three sides.)" : "And back. (Ball. Box. Tent.)")}
          </Range>
        </>
      ),
    },
    { kind: "quote", body: <p>A shadow does not lie. It leaves out.</p> },
    {
      body: (
        <>
          <p>There is one more problem. Take something away, and look at the walls.</p>
          <Range label="Carve the object" ends={["whole", "almost nothing"]} onChange={(v) => (carve.current = v)}>
            {(v) => (v === 0 ? "(Slowly. It is the only one that I have.)" : v < 900 ? "The thing changes. The shadows do not. (Not a little. Not at all.)" : "Three thin sheets, and still a ball, a box, and a tent. (All three witnesses agree with this, too.)")}
          </Range>
        </>
      ),
    },
    { body: <Tell note={<>A linear probe, a saliency map, or a list of important features each keeps some directions of a model and drops the rest. That one method agrees with another one does not say that the inside is now known.</>}>Now think of a machine with a thousand sides, and we have a few good lamps for it. Each lamp gives a true picture. (I work with these lamps. I like them.) But many different machines can throw the same pictures.</Tell> },
    { body: <Tell>So when somebody shows you a shadow, do not ask if it is true. Ask where the lamp stood. (And then ask for one more lamp. (There is always one more side.))</Tell> },
  ];
  return (
    <Story steps={steps} draw={scene} theme={{ "--story-ink": "#efeadd", "--story-back": "#15161c", "--story-panel": "rgba(21,22,28,.84)" } as React.CSSProperties}>
      {children}
    </Story>
  );
}

const near01 = (z: number, at: number) => clamp(1 - seg(Math.abs(z - at), 0.3, 0.55));

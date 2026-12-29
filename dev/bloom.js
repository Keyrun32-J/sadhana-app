// The Sadhana flower as three layers of glass. Each layer bends what lies behind it. One shader, drawn only while it is on screen.
const Bloom = (() => {
  const c = document.getElementById('bloom'), g = c && c.getContext('webgl', { antialias: false, alpha: false }); if (!g) { c?.remove(); return null; }
  const fs = `precision highp float;uniform vec2 R;uniform float T,P,D,S;uniform vec2 M;uniform vec3 B;
vec3 sky(vec2 q){float y=q.y/(R.y/R.x>1.?R.y/R.x:1.)*.5+.5;
 vec3 l=mix(mix(vec3(1.,.72,.56),vec3(1.,.87,.70),smoothstep(.0,.38,y)),mix(vec3(.80,.91,1.),vec3(.44,.72,.97),smoothstep(.6,1.05,y)),smoothstep(.22,.72,y));
 vec3 d=mix(mix(vec3(.93,.55,.44),vec3(.38,.30,.52),smoothstep(-.05,.36,y)),mix(vec3(.15,.25,.52),vec3(.06,.10,.27),smoothstep(.5,1.,y)),smoothstep(.12,.62,y));
 l+=vec3(1.,.95,.8)*.32*exp(-3.*length(q-vec2(-.7,.1)));d+=vec3(.2,.42,.8)*.55*exp(-2.4*length(q-vec2(.9,.75)));return mix(l,d,D);}
vec4 lay(vec2 q,float s,float w,float ph){float a=atan(q.y,q.x),r=s*(1.-w+w*sin(6.*a+ph));float d=r-length(q),b=s*.2,x=clamp(d/b,0.,1.);vec2 n=normalize(q+1e-5);n=normalize(n+vec2(-n.y,n.x)*-.45*cos(6.*a+ph));float px=2.2/min(R.x,R.y);return vec4(n*(1.-x)*(1.-x*.4),smoothstep(0.,px,d),d);}
vec3 lit(vec3 k,vec4 l,vec3 tint,float al,vec2 q,float s){vec2 L=normalize(vec2(-.45,.85)+M*.7);vec2 n=l.xy;k=mix(k,tint,al);k+=(1.-al)*.10;
 float e=dot(n,L);k+=vec3(1.)*pow(max(e,0.),2.2)*.85+vec3(1.,.93,.85)*pow(max(-e,0.),3.)*.5;k-=vec3(.10,.09,.04)*pow(max(-e,0.),1.)*.7*(1.-pow(max(-e,0.),2.));k+=.13*smoothstep(.9*s,0.,length(q-L*s*.45));return k;}
float shd(vec2 q,float s,float w,float ph){vec4 l=lay(q+vec2(-.03,.09)*S*2.,s,w,ph);return smoothstep(-.22*S,.10*S,l.w)*.26;}
vec3 A(vec2 q){float p=T*.10;vec3 k=sky(q)*(1.-shd(q,S,.1,p)*(1.-P));vec4 l=lay(q,S,.1,p);if(l.z>0.)k=mix(k,lit(sky(q*.82-l.xy*S*.7),l,vec3(.36,.66,.93),.46,q,S),l.z);return k;}
vec3 Bb(vec2 q){float s=S*.70,p=1.7-T*.16;vec3 k=A(q)*(1.-shd(q,s,.1,p));vec4 l=lay(q,s,.1,p);if(l.z>0.)k=mix(k,lit(A(q-l.xy*s*.6),l,vec3(1.,.73,.42),.62,q,s),l.z);return k;}
vec3 C(vec2 q){float s=S*.43,p=3.4+T*.22;vec3 k=Bb(q)*(1.-shd(q,s,.1,p));vec4 l=lay(q,s,.1,p);if(l.z>0.){vec3 w=lit(Bb(q-l.xy*s*.5),l,vec3(1.,.985,.96),.84,q,s);k=mix(k,mix(w,B,smoothstep(.35,.85,P)),l.z);}return k;}
void main(){vec2 q=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec2 o=vec2(0.,-.42*R.y/min(R.x,R.y));o*=1.-smoothstep(0.,.8,P);vec2 z=q-o;vec3 k;
 k=C(z)+0.;gl_FragColor=vec4(k+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/200.,1.);}`;
  const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(pr, o); };
  const pr = g.createProgram(); mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); mk(g.FRAGMENT_SHADER, fs); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { c.remove(); return null; } g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
  const u = (n) => g.getUniformLocation(pr, n), U = { R: u('R'), T: u('T'), P: u('P'), D: u('D'), S: u('S'), M: u('M'), B: u('B') };
  let d = null, m = [0, 0], w = [0, 0]; addEventListener('pointermove', (e) => { w = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
  return { size() { const k = Math.min(devicePixelRatio || 1, 1.5); const W = Math.round(c.clientWidth * k), H = Math.round(c.clientHeight * k); if (W && (c.width !== W || c.height !== H)) { c.width = W; c.height = H; g.viewport(0, 0, W, H); } },
    draw(t, p, dark, still) { this.size(); const to = dark ? 1 : 0; d = d === null || still ? to : d + (to - d) * .14; m = m.map((v, i) => v + (w[i] - v) * .06);
      const lerp = (a, b) => a + (b - a) * d, b = [lerp(1, 10 / 255), lerp(249 / 255, 17 / 255), lerp(241 / 255, 48 / 255)];
      g.uniform2f(U.R, c.width, c.height); g.uniform1f(U.T, still ? 1 : t / 1000); g.uniform1f(U.P, p); g.uniform1f(U.D, d); g.uniform2f(U.M, m[0], m[1]); g.uniform3f(U.B, ...b);
      const asp = Math.max(c.width, c.height) / Math.min(c.width, c.height); g.uniform1f(U.S, (c.width < c.height ? Math.min(.74, .39 * c.height / c.width) : c.clientHeight < 500 ? .3 : .47) * Math.exp(p * Math.log(8 * asp))); g.drawArrays(g.TRIANGLES, 0, 3); } };
})();

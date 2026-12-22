/* pencil.js: redraws any finished frame as a graphite sketch on paper. Used for memories, dreams and imagined people.
   Nothing has to be drawn twice: characters and sets stay the same, only the hand that draws them changes. */
(() => {
const S = window.Studio;
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D src;uniform vec2 res;uniform float boil,amount,wash,ghost;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
vec4 tx(vec2 p){return texture2D(src,p/res);}
float lm(vec2 p){vec4 c=tx(p);return mix(1.,dot(c.rgb,vec3(.3,.56,.14)),ghost>.5?c.a:1.);}
/* long thin streaks: one pencil stroke direction */
float streak(vec2 p,float a,float w){float c=cos(a),s=sin(a);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);q.y+=5.*ns(q*.006+boil);return ns(vec2(q.x*.011+boil*3.1,q.y*w))*.72+ns(vec2(q.x*.03,q.y*w*2.3+boil))*.28;}
void main(){vec2 p=v*res;vec4 c0=tx(p);
 /* the hand is never perfectly steady */
 vec2 j=(vec2(fb(p*.011+boil*1.7),fb(p*.011+40.+boil*2.3))-.5)*5.;vec2 q=p+j;
 float n=lm(q),near=(lm(q+vec2(1.1,0))+lm(q-vec2(1.1,0))+lm(q+vec2(0,1.1))+lm(q-vec2(0,1.1))+n)/5.,wide=0.,mid=0.;
 for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a));wide+=lm(q+d*8.);mid+=lm(q+d*4.);}wide/=8.;mid/=8.;
 float gx=lm(q+vec2(2,0))-lm(q-vec2(2,0)),gy=lm(q+vec2(0,2))-lm(q-vec2(0,2));
 float line=smoothstep(.025,.17,wide-near)+.75*smoothstep(.10,.42,length(vec2(gx,gy)));
 vec2 q2=p-j*1.3+vec2(2.5,-2.);line+=.35*smoothstep(.05,.22,(lm(q2+vec2(7,0))+lm(q2-vec2(7,0))+lm(q2+vec2(0,7))+lm(q2-vec2(0,7)))*.25-lm(q2)); /* a second, lighter search line */
 float tone=1.-pow(mix(mid,wide,.5),.85);
 float a=streak(p,.85,.21),b=streak(p+90.,-.55,.24),d=streak(p+300.,.2,.19);
 float g1=smoothstep(-.10,.16,tone*1.12-a*.92+.02),g2=smoothstep(-.08,.16,tone*.98-b*.95-.10),g3=smoothstep(-.06,.14,tone*.95-d*.9-.26);
 float grain=ns(p*.62)*.5+ns(p*1.23+5.)*.5,tooth=smoothstep(.22,.62,grain);
 float lead=g1*.30+g2*.24+g3*.26+tone*.10;lead*=mix(.55,1.12,tooth);
 lead+=clamp(line,0.,1.25)*.72*mix(.72,1.05,tooth);
 /* the sketch is unfinished at its edges */
 vec2 e=min(v,1.-v)*res;float edge=min(e.x*.62,e.y-res.y*.075);float vg=ghost>.5?1.:smoothstep(10.,190.,edge+(fb(p*.008)-.5)*230.+(a-.5)*90.);
 lead=clamp(lead*vg,0.,.9)*(1.-wash);
 vec3 paper=vec3(.962,.945,.905)-(fb(p*.004)-.5)*.045-(grain-.5)*.05,col=mix(paper,vec3(.17,.17,.20),lead);
 /* one colour survives in a memory */
 float red=smoothstep(.40,.56,c0.r-max(c0.g,c0.b))*vg*(1.-wash)*(ghost>.5?c0.a:1.);col=mix(col,col*vec3(1.03,.42,.38),red*.8*mix(.6,1.,a));
 if(ghost>.5){float al=clamp(lead*1.15+c0.a*.60,0.,.96)*amount;gl_FragColor=vec4(col*al,al);return;}
 /* arrives as strokes spreading from the middle of the frame */
 float r=length((p-res*.5)/res.y)*.62+(a-.5)*.30+(fb(p*.006)-.5)*.35,m=amount<=0.?0.:smoothstep(-.03,.05,amount*1.35-r-.12);
 gl_FragColor=vec4(mix(c0.rgb,col,m),1.);}`;
let gl, U, cv;
const init = (w, h) => {
  cv = document.createElement('canvas'); cv.width = w; cv.height = h; gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true });
  const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  U = Object.fromEntries(['res', 'boil', 'amount', 'wash', 'ghost'].map(n => [n, gl.getUniformLocation(p, n)])); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
};
/* source canvas in, sketch canvas out. t picks the drawing: a new one eight times a second, as if redrawn by hand. */
S.pencil = (source, t, { amount = 1, wash = 0, ghost = false } = {}) => {
  if (!gl) init(source.width, source.height);
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.boil, Math.floor(t * 8) % 5 * 3.7); gl.uniform1f(U.amount, amount); gl.uniform1f(U.wash, wash); gl.uniform1f(U.ghost, ghost ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
};
})();

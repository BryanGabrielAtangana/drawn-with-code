---
name: anime-character-drawing
description: Draw precise, polished anime or manga characters, faces and expressions in code, still or as moving 2.5D avatars. Use for any character, portrait, avatar or mascot, not for landscapes.
---

# Anime character drawing

Draw original characters in code (canvas or SVG) with correct construction, painted shading and expressive faces. The face decides the quality: spend most of the effort there. Scenery, props and effects come last, if at all.

Only draw original characters. A named show or studio is a guide to mood and finish, never a character or design to copy.

## Order of work

1. Write a one-line brief: age, build, skin, hair, eyes, clothes, one accessory, mood. Keep every trait the person gave, and don't add traits that change who the character is.
2. Bust, three-quarter view, unless asked otherwise. It reads better than a straight front view. Leave hands and props out until the face is approved.
3. Place the construction points below before drawing any detail.
4. Block flat shapes, look at the silhouette, then shade, then line, then details.
5. Render and look at it at full size. Fix the most visible faults, then look again. Expect two to four rounds. Check every expression and both extremes of the head turn, not only the resting pose.
6. Deliver the character first. Offer scenery, poses or animation afterwards.

## Construction (three-quarter view facing left)

Units: head about 370 tall, origin near the middle of the head, y down.

| Part | Position |
|---|---|
| Top of hair / chin | y -200 / y 166 |
| Far face edge / ear | x -120 / x 102 to 146 |
| Centre line of the face | x -40 at the brow, -60 at the nose tip, -46 at the mouth, -28 at the chin |
| Eye line | y 5 to 10, just below half height |
| Near eye | x -6 to 87, about 50 tall |
| Far eye | x -112 to -67: half the width, the same height |
| Brows | y -45 to -75, clear of the glasses |
| Nose base / mouth | y 73 / y 105 |
| Ear | from brow line to nose base |
| Neck | starts under the jaw, about half the head width; visible length no more than a third of the head |

Contour, far side: forehead out, dent at the eye socket, cheekbone out, long taper to a small chin, then up the jaw to a clear corner under the ear. Adjust for the character: rounder and shorter with bigger, lower eyes for a child; longer jaw, narrower eyes and thicker brows for an adult man; softer jaw for an adult woman.

## Eyes, in this order

1. Soft lid shadow on the skin above the eye.
2. White: a gradient, greyer at the top. Never pure flat white. A touch of red at the inner corner.
3. Iris: tall ellipse, touching or cut by the upper lid. Dark outer ring, then a gradient from dark at the top to bright at the bottom.
4. About 30 fine radial fibres, a bright glow in the lower half, a faint cool reflection at the top, a dark pupil.
5. Shadow cast by the upper lid across white and iris.
6. Highlights: one large upper-left, one small lower-right, one tiny. Same side on both eyes.
7. Upper lash line: the thickest line in the face, thin at the inner corner, heaviest at the outer third. Lower lid: thin, outer part only. Crease above.

Both irises look at the same point. An iris floating with white all round it reads as fear, so use that only for surprise.

## Skin and light

Use one light direction for everything. Build skin in this order:

1. Base gradient, lighter toward the light.
2. Large soft lights on forehead, cheekbone, nose bridge and chin.
3. Blush on cheeks, nose and ear, low opacity.
4. One crisp shadow shape: side of the face, under the hair, under the nose, neck under the jaw. Its border glows with a warmer, more saturated tone, like light through skin. This is what separates polished anime from flat colouring.
5. Cool bounce light inside the shadow near the jaw, and a thin warm rim on the lit edge.
6. Small highlights on nose tip and lower lip. Keep them soft, or the skin looks plastic.

Skin sets that work (base / light / highlight / shadow / deep / shadow edge):
- Deep brown: #96593a / #bd7c50 / #e3a574 / #64322a / #43201f / #a53c1e
- For other skins, shift shadows toward red or violet and keep them saturated. Never shade skin with grey or black.

Draw features true to the person described: nose width, lip fullness, hair texture. Don't default to one face with a different skin colour.

## Line

- Coloured line, never pure black: dark red-brown on skin, dark violet on white cloth, dark wine on red.
- Every line tapers. Outer contour about 4 units, inner features 2 to 3, lash line 8.
- Nose: tip, nostril and wing only. No full outline.

## Hair

- Silhouette first, then a dark gradient, then texture, then one band of light that follows the skull.
- Straight or wavy: large locks with sharp ends, then a few thin strands.
- Very short or coiled: a low silhouette close to the skull with small irregular bumps, then several hundred small open curls in three brightness levels, the brightest only inside the light band. Fade the sides by blending into the skin colour. Keep the hairline crisp.
- Draw a shadow of the hair on the forehead.

## Mouth and expressions

Upper lip darker, lower lip lighter with a soft highlight. Teeth are one shape with no lines between them.

Store each feature (upper lid, lower lid, brow, upper lip, lower lip) as point lists with the same number of points in every expression. Then any two can be blended.

| Expression | Lids | Brows | Mouth |
|---|---|---|---|
| Cool | upper lid lowered a little | relaxed, one slightly higher | closed, one corner up |
| Fired up | sharp, outer corner raised | inner ends low, close to the lids | wide grin, both rows of teeth |
| Delighted | closed, curved upward | high and round | open smile, blush |
| Surprised | wide, iris slightly smaller | very high | small open oval |

Change lids, brows, mouth and head tilt together. A mouth change alone looks false.

## Glasses

Lenses sit in front of the face and may pass the far cheek. The far lens is narrower, the same height. Thin frame with a dark edge and a light centre, a soft cast shadow on the skin, very faint glare. The eyes must stay clear.

## Core code (canvas)

`W` maps a drawing point to the screen, `g` is the 2D context, `LINE` the line colour.

```js
// smooth closed or open curve through points {x,y,k}; k = sharp corner
const smooth=(p,closed)=>{const n=p.length,o=[],G=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];
 for(let i=0;i<(closed?n:n-1);i++){const b=G(i),c=G(i+1),a=b.k?b:G(i-1),d=c.k?c:G(i+2);
  for(let j=0;j<10;j++){const t=j/10,u=t*t,v=u*t,f=(A,B,C,D)=>.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*u+(3*B-A-3*C+D)*v);o.push([f(a.x,b.x,c.x,d.x),f(a.y,b.y,c.y,d.y)])}}
 if(!closed)o.push([p[n-1].x,p[n-1].y]);return o};

const trace=p=>{g.beginPath();p.forEach((q,i)=>{const[x,y]=W(q);i?g.lineTo(x,y):g.moveTo(x,y)})};

// tapered ink line
const ink=(p,w,c=LINE)=>{const q=p.map(W),m=q.length,L=[],R=[];
 for(let i=0;i<m;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(m-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const t=i/(m-1),h=Math.max(.25,w/2*Math.min(1,t/.4)**.85*Math.min(1,(1-t)/.4)**.85);
  L.push([q[i][0]-dy*h,q[i][1]+dx*h]);R.unshift([q[i][0]+dy*h,q[i][1]-dx*h])}
 g.beginPath();[...L,...R].forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.fillStyle=c;g.fill()};

// crisp shadow with a warm glowing border; clip to the face first
const shadow=(p,colour,edge,w=8)=>{trace(p);g.closePath();g.lineJoin='round';g.strokeStyle=edge;
 for(const[k,a]of[[2.4,.13],[1.5,.2],[.8,.34]]){g.globalAlpha=a;g.lineWidth=w*k*2;g.stroke()}
 g.globalAlpha=1;g.fillStyle=colour;g.fill()};

// 2.5D head turn: the flat drawing sits on a dome. e = extra height of a layer
// (face 0, brows 3, mouth 5, nose 15, glasses 17, ear -16, back of hair -22)
const dome=(x,y)=>128*Math.sqrt(Math.max(0,1-((x+4)/124)**2))*Math.sqrt(Math.max(0,1-((y+15)/235)**2));
const face=e=>([x,y])=>{const z=dome(x,y)+e;return[x*Math.cos(yaw)+z*Math.sin(yaw),y*Math.cos(pitch)+z*Math.sin(pitch)]};
```

For soft light, use a radial gradient that fades to transparent, scaled to an ellipse. Avoid canvas `filter`: it is slow, and some browsers lack it. Draw hundreds of curls as one path per colour, not one path each.

## Motion

Keep the head turn within about 14 degrees; beyond that the drawing needs a new view. Blink every 2 to 5 seconds, taking about 0.2 seconds. Add slow breathing, irises that lead the head, and cloth that lags behind it. Ease between expressions in about 0.2 seconds. Turn idle motion off when reduced motion is requested.

## Pencil style for memories, dreams and imagined people

Do not redraw the characters. Finish the colour frame, then redraw that frame as graphite, so faces stay identical in both styles. `studio/pencil.js` does this. The recipe:

1. Lines: compare each point with its blurred surroundings. Where it is darker, draw a line. Add a fainter second line, slightly offset, like a searching hand.
2. Shading: turn brightness into layers of long, thin strokes in two or three directions. Darker areas get more layers. Never use flat grey.
3. Paper: warm off-white with a fine grain that breaks up every stroke.
4. Leave the edges of the frame unfinished.
5. Redraw with small wobbles about eight times a second, not on every frame.
6. Keep one meaningful colour, such as a red scarf.
7. Enter by spreading pencil strokes over the colour frame, and leave by letting colour flood back.

A pencil person in a coloured scene means someone absent, remembered or imagined. Use it rarely, so it keeps its meaning.

## Faults to look for

| Fault | Fix |
|---|---|
| Looks like clip art | thinner coloured lines, warm shadow border, gradients in the iris |
| Blank stare | lower the upper lid onto the iris, add lid shadow, aim both irises |
| Neck too long or thick | raise the shoulders, narrow the neck under the jaw |
| Background shows behind jaw, ear or collar | put a filler shape in shadow colour behind them, narrower than the neck |
| Hair looks like a helmet | lower the silhouette, add a fade, texture and a light band |
| Hair hangs below the ear on a short cut | end the back hair at ear level |
| Plastic skin | smaller, softer highlights |
| Fill peeks out past the outline | use the same points for fill and line |
| Gaps when the head turns | overlap layers and check both extremes |

## Be honest about the ceiling

This gives clean, polished vector-style anime art. It does not equal a film studio's painted frame or a professional illustrator's finish. Say so when the person asks for that level, and offer an image generator if one is connected, asking before spending credits.

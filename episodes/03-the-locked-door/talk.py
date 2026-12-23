"""The kitchen conversation on its own, to try out voices and acting. The words are Bryan's; this is an excerpt of Scene 2.
Rhythm: friends answer quickly and laugh over each other. The only real silence is before James says "Good"."""
SHOTS = []; ROOM = 'small'
def shot(sc, id, pre, post=0, lines=(), snd=(), fi=0, fo=0): SHOTS.append(dict(scene=sc, id=id, pic=id, pre=pre, post=post, lines=lines, snd=snd, black=False, fadeIn=fi, fadeOut=fo))
shot(2, 'talk:enter', 2.55, snd=[('real', 0, 'pan-crackle', .075, .15, dict(loop=24))] + [('real', .12 + i * .46, 'step-wood', .16, .12 - .05 * i) for i in range(5)] + [('towel', .3 + i * .62) for i in range(4)], fi=.4)
shot(2, 'talk:black', .3, .12, [('james', 'Is it... supposed to be black?', {})])
shot(2, 'talk:recipe', .5, .1, [('david', "It's a recipe from home.", {})])
shot(2, 'talk:which', .22, 1.95, [('james', 'Which home?', {})], [('real', 'L0-.05', 'laugh-man-2', .34, -.15, dict(speed=.9, who='david')), ('real', 'L0+.12', 'laugh-man-1', .34, .15, dict(speed=.9, who='james'))])
shot(2, 'talk:how', .3, .15, [('david', 'Nice. And how are you doing?', {})])
shot(2, 'talk:good', 1.0, 1.7, [('james', 'Good. Really good.', {})])
shot(2, 'talk:sees', 2.6, fo=.7)

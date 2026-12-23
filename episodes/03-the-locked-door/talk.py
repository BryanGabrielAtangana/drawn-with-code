"""The kitchen conversation on its own, to try out voices and acting. The words are Bryan's; this is an excerpt of Scene 2."""
SHOTS = []
def shot(sc, id, pre, post=0, lines=(), snd=(), fi=0, fo=0): SHOTS.append(dict(scene=sc, id=id, pic=id, pre=pre, post=post, lines=lines, snd=snd, black=False, fadeIn=fi, fadeOut=fo))
shot(2, 'talk:enter', 2.9, snd=[('room', 0, 'scene'), ('steps', .1, 2.3), ('sizzle', 0, 9)] + [('towel', .3 + i * .62) for i in range(4)], fi=.5)
shot(2, 'talk:black', .9, .55, [('james', 'Is it... supposed to be black?', {})])
shot(2, 'talk:recipe', .95, .75, [('david', "It's a recipe from home.", {})])
shot(2, 'talk:which', .7, 2.1, [('james', 'Which home?', {})])
shot(2, 'talk:how', 1.0, .5, [('david', 'Nice. And how are you doing?', {})])
shot(2, 'talk:good', 1.5, 2.3, [('james', 'Good. Really good.', {})])
shot(2, 'talk:sees', 3.2, fo=.8)

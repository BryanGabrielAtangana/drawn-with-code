"""The kitchen conversation on its own, to try out voices and acting. The words are Bryan's; this is an excerpt of Scene 2.
Sound: voices, James's steps, food frying. Never low hums, whooshes or thuds: Bryan hears them as suspense.
No stock laughs either: he found them very bad. Until real laughs are recorded with the lines, they grin and hold it in."""
SHOTS = []; ROOM = 'small'
def shot(sc, id, pre, post=0, lines=(), snd=(), fi=0, fo=0): SHOTS.append(dict(scene=sc, id=id, pic=id, pre=pre, post=post, lines=lines, snd=snd, black=False, fadeIn=fi, fadeOut=fo))
shot(2, 'talk:enter', 2.3, fi=.4, snd=[('real', 0, 'frying', .055, .12, dict(loop=20.2))] + [('real', t, f'step-{i + 1}', .3, -.25 + .08 * i) for i, t in enumerate((.1, .52, .94, 1.36, 1.8))])
shot(2, 'talk:black', .3, .12, [('james', 'Is it... supposed to be black?', {})])
shot(2, 'talk:recipe', .5, .1, [('david', "It's a recipe from home.", {})])
shot(2, 'talk:which', .22, .95, [('james', 'Which home?', {})])
shot(2, 'talk:how', .3, .15, [('david', 'Nice. And how are you doing?', {})])
shot(2, 'talk:good', 1.0, 1.5, [('james', 'Good. Really good.', {})])
shot(2, 'talk:sees', 2.0, fo=.6)

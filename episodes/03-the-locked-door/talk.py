"""Scene 2, the whole kitchen, played face to face. The words are Bryan's. shots.py puts this scene into the film; --list=talk builds it alone.
Sound: voices, their own laughs, James humming, steps, food frying. Never low hums, whooshes or thuds: Bryan hears them as suspense. No stock laughs: only laughs recorded with the same voices.
Shots called kitchen:... are drawn in shots.js, talk:... in talk.js."""
SHOTS = []; BEAT = 60 / 84; JOIN = 8 * BEAT   # David joins James on the ninth beat of the tune
def shot(sc, id, pre, post=0, lines=(), snd=(), fi=0, fo=0): SHOTS.append(dict(scene=sc, id=id, pic=id, pre=pre, post=post, lines=lines, snd=snd, black=False, fadeIn=fi, fadeOut=fo))
laugh = lambda at, f, g, pan, who: ('real', at, f, g, pan, dict(who=who))
shot(2, 'talk:enter', 2.3, fi=.4, snd=[('real', 0, 'frying', .1, .12, dict(loop='kitchen:leave')), ('hum', .1, 1.15, 'cut')] + [('real', t, f'step-{i + 1}', .3, -.25 + .08 * i) for i, t in enumerate((.1, .52, .94, 1.36, 1.8))])
shot(2, 'talk:black', .3, .12, [('james', 'Is it... supposed to be black?', {})])
shot(2, 'talk:recipe', .5, .1, [('david', "It's a recipe from home.", {})])
shot(2, 'talk:which', .22, 2.1, [('james', 'Which home?', {})], [laugh('L0+.12', 'laugh-david', .9, -.12, 'david'), laugh('L0+.42', 'laugh-james', .9, .12, 'james')])
shot(2, 'kitchen:window', 3.3, snd=[('window', 1.5), ('steps', .1, 1.0)])
shot(2, 'kitchen:sing', 3.7, snd=[('hum', .2, 9.3, 'cut'), ('hum2', .2 + JOIN, 3.6)])
shot(2, 'talk:join', 5.4)
shot(2, 'kitchen:turn', .75, .3, [('james', 'You know that song?', {})])
shot(2, 'talk:badly', .3, .45, [('david', 'We sing it in my group. Badly.', {})])
shot(2, 'talk:hand', .75, .55, [('david', 'David. Room two fourteen.', dict(show='David. Room 214.')), ('james', 'James. Two ten.', dict(gap=.3, show='James. 210.'))], [laugh(.1, 'laugh-james-short', .75, .12, 'james')])
shot(2, 'talk:worship', .12, .3, [('james', 'I lead worship at my church.', {})])
shot(2, 'talk:how', .3, .15, [('david', 'Nice. And how are you doing?', {})])
shot(2, 'talk:good', 1.0, 1.5, [('james', 'Good. Really good.', {})])
shot(2, 'talk:sees', 2.0)
shot(2, 'kitchen:rice', 1.6, .3, [('david', 'Rice?', {})])
shot(2, 'talk:never', .3, 1.75, [('james', 'Never!', dict(show='Never.'))], [laugh('L0+.06', 'laugh-james', .9, .12, 'james'), laugh('L0+.3', 'laugh-david-long', .8, -.12, 'david')])
shot(2, 'kitchen:leave', 5.4, snd=[('hum', .3, 5.1, 'cut'), ('steps', .2, 4.6)])
shot(2, 'kitchen:listen', 7.2, snd=[('humfar', 0, 4.0, 'james', 5.1), ('clickfar', 4.05)], fo=.6)

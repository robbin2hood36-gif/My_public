# time maps: seconds -> clip frame (24 fps numbering; a new drawing every 2 frames)
import numpy as np
FPS=60; ease=lambda u:u*u*(3-2*u); eo=lambda u:1-(1-u)**3
def mp(P): # piecewise [(sec,clipframe,mode)]
    def c(t):
        for (t0,c0,_),(t1,c1,m) in zip(P,P[1:]):
            if t<=t1: u=max(0,(t-t0)/(t1-t0)); return c0+(c1-c0)*(u if m=='l' else eo(u) if m=='o' else ease(u))
        return P[-1][1]
    return c
MAPS={'s':(4.6,mp([(0,4,''),(4.6,121.5,'l')])),
 'f':(3.9,mp([(0,2,''),(3.9,106,'l')])),
 'r':(4.4,mp([(0,0,''),(4.4,121.5,'l')])),
 'p':(6.2,mp([(0,0,''),(5.8,93.5,'l'),(6.2,95.5,'l')]))}

# growth in three divine pulses; a body grown L times swings sqrt(L) slower (pendulum / Froude rule)
GP=[(0,0,''),(1.7,28,'l'),(2.05,37,'e'),(2.3,39,'l'),(2.56,57,'o'),(3.2,60,'l'),(3.52,84,'o'),(4.24,87,'l'),(4.66,128,'o'),(6.8,157,'l')]
MAPS['g']=(6.8,mp(GP)); PULSE=(2.3,3.2,4.24)

def smap(t):  # dive into the cloud, two held drawings, then out in one burst (half-hidden in-betweens are dropped)
    if t<2.583: return 4+66*t/2.583
    if t<2.667: return 70.
    if t<2.750: return 74.
    if t<2.917: return 80.
    return min(121.5,94+22*(t-2.917))
MAPS['s']=(4.17,smap); SB=2.917

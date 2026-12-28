import numpy as np, struct, sys
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
H=float(sys.argv[1]) if len(sys.argv)>1 else .0095
N=lambda v:np.array(v,float)/np.linalg.norm(v)
S=np.array([.183,1.425,-.012]); da=N([1,-1,0]); al=N([1,1,0]); Z=np.array([0,0,1.])
E=S+.29*da; W=E+.26*da
Hp=np.array([.093,.93,0]); K=np.array([.128,.5,.008]); A=np.array([.14,.085,-.012])
xs=np.arange(0,.80,H); ys=np.arange(-.02,1.84,H); zs=np.arange(-.22,.28,H)
P=np.stack(np.meshgrid(xs,ys,zs,indexing='ij'),-1).astype(np.float32)
M=['none','upperchest','chest','frontdelt','sidedelt','reardelt','biceps','triceps','forearm','abs','obliques','traps','lats','midback','lowerback','glutes','quads','hams','adductors','calves','abductors']
I={m:i for i,m in enumerate(M)}
def ell(c,r,ax=None):
    q=P-np.asarray(c,np.float32)
    if ax is not None: q=q@np.array(ax,np.float32).T
    r=np.asarray(r,np.float32); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(a,b,r1,r2):
    a,b=np.asarray(a,np.float32),np.asarray(b,np.float32); d=b-a
    t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t)
def fr(y,z=None):
    """axes: long axis y, front hint z"""
    y=N(y); z=np.array(Z if z is None else z,float); z=N(z-y*(z@y)); return [np.cross(y,z),y,z]
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def arm(t,l=0,f=0): return S+da*t+al*l+Z*f
def leg(t,x=0,z=0):
    return (Hp+(K-Hp)*t if t<=1 else K+(A-K)*(t-1))+np.array([x,0,z])
def union(ds,k):
    d=ds[0]
    for e in ds[1:]: d=smin(d,e,k)
    return d
FA=fr(da); FT=fr(K-Hp); FS=fr(A-K)
torso=union([ell([0,1.27,-.005],[.158,.205,.108]),ell([0,1.09,.0],[.135,.19,.093]),ell([0,.955,-.008],[.158,.115,.1]),
  cone([0,1.44,-.03],[0,1.57,-.005],.068,.057)],.05)
head=union([ell([0,1.695,.008],[.074,.105,.094]),ell([0,1.625,.04],[.05,.052,.056]),ell([0,1.665,.1],[.013,.026,.02])],.03)
ear=ell([.075,1.675,-.002],[.01,.026,.016]); head=smin(head,ear,.008)
torso=smin(torso,head,.022)
armb=union([cone(arm(0),arm(.27),.056,.04),cone(arm(.29),arm(.36),.04,.041),cone(arm(.36),arm(.55),.04,.027)],.02)
# hand as loose fist: palm faces +z, thumb to +al
palm=ell(arm(.605),[.043,.05,.022],FA)
fing=union([cone(arm(.655,l,.012),arm(.648,l,.045),.0125,.0125) for l in(-.03,-.01,.01,.029)]+[cone(arm(.648,l,.045),arm(.612,l,.046),.0125,.011) for l in(-.03,-.01,.01,.029)],.004)
thumb=cone(arm(.59,.036,.01),arm(.64,.034,.062),.016,.012); thumb=smin(thumb,cone(arm(.64,.034,.062),arm(.645,.0,.066),.012,.011),.006)
hand=smin(smin(palm,fing,.012),thumb,.012); armb=smin(armb,hand,.018)
legb=union([cone(leg(0),leg(.95),.085,.052),cone(leg(.97,0,.006),leg(1.1,0,.004),.047,.044),cone(leg(1.1),leg(1.95),.047,.032)],.03)
foot=union([cone(A+[0,-.035,-.022],A+[0,-.045,.03],.036,.034),cone(A+[0,-.04,.03],A+[.01,-.06,.13],.036,.024),cone(A+[-.018,-.062,.1],A+[-.012,-.066,.16],.022,.019),cone(A+[.022,-.064,.09],A+[.028,-.068,.14],.02,.016)],.025)
foot=np.maximum(foot,.004-P[...,1]); legb=smin(legb,foot,.02)
mus=[] # (name,d,k,part)
def m(name,d,k,part): mus.append((name,d,k,part))
# torso
m('chest',ell([.072,1.315,.072],[.078,.058,.034],fr([1,.35,0],[.25,0,1])),.014,0)
m('upperchest',ell([.075,1.375,.058],[.075,.032,.03],fr([.35,1,0],[.15,.3,1])),.016,0)
for y,h in((1.215,.027),(1.158,.026),(1.1,.027)): m('abs',ell([.033,y,.078],[.031,h,.018]),.008,0)
m('abs',ell([.03,1.015,.07],[.03,.055,.02]),.012,0)
m('obliques',ell([.108,1.085,.022],[.03,.085,.055],fr([.12,1,0])),.014,0)
for j in range(3): m('obliques',ell([.126-.004*j,1.225-.034*j,.035],[.018,.013,.04],fr([.5,1,0],[-.6,.25,1])),.008,0)
m('lats',ell([.1,1.235,-.055],[.074,.135,.045],fr([.32,1,0],[-.35,0,1])),.018,0)
m('traps',ell([.075,1.462,-.03],[.034,.088,.036],fr([-1,.55,.1])),.02,0)
m('traps',ell([.036,1.36,-.088],[.036,.11,.024],fr([.1,1,0])),.014,0)
m('midback',ell([.092,1.35,-.088],[.04,.062,.022],fr([-.5,1,0])),.012,0)
m('lowerback',ell([.033,1.09,-.072],[.026,.13,.026]),.012,0)
m('glutes',ell([.084,.925,-.066],[.074,.092,.066],fr([.12,1,0])),.014,0)
m('abductors',ell([.135,.995,-.012],[.032,.06,.055]),.018,0)
# arm (FA = [side axis, long, front])
m('sidedelt',ell(arm(.035,.028,0),[.036,.082,.034],FA),.01,1)
m('frontdelt',ell(arm(.03,.004,.032),[.036,.08,.03],FA),.01,1)
m('reardelt',ell(arm(.03,.004,-.036),[.038,.078,.028],FA),.01,1)
m('biceps',ell(arm(.165,0,.026),[.032,.085,.027],FA),.01,1)
m('triceps',ell(arm(.14,.014,-.027),[.028,.095,.028],FA),.01,1)
m('triceps',ell(arm(.15,-.018,-.022),[.026,.1,.026],FA),.01,1)
m('forearm',ell(arm(.345,.018,.008),[.026,.085,.027],FA),.012,1)
m('forearm',ell(arm(.36,-.016,.002),[.024,.09,.026],FA),.012,1)
# leg
m('quads',ell(leg(.48,.0,.042),[.036,.17,.034],FT),.012,2)
m('quads',ell(leg(.52,.045,.018),[.033,.165,.042],FT),.012,2)
m('quads',ell(leg(.72,-.034,.028),[.03,.085,.032],FT),.012,2)
m('hams',ell(leg(.52,.025,-.042),[.031,.165,.033],FT),.012,2)
m('hams',ell(leg(.54,-.025,-.04),[.03,.165,.032],FT),.012,2)
m('adductors',ell(leg(.27,-.046,-.002),[.034,.125,.045],FT),.014,2)
m('calves',ell(leg(1.27,.022,-.028),[.029,.095,.031],FS),.01,2)
m('calves',ell(leg(1.3,-.022,-.027),[.029,.1,.031],FS),.01,2)
part=[torso,armb,legb]
D=smin(smin(torso,armb,.055),legb,.03); mind=np.full(D.shape,9.,np.float32); mid=np.zeros(D.shape,np.uint8)
pd=[torso.copy(),armb.copy(),legb.copy()]
for name,d,k,p in mus:
    D=smin(D,d,k*2.1 if name!='abs' else k*1.6); pd[p]=np.minimum(pd[p],d); b=d<mind; mind=np.where(b,d,mind); mid=np.where(b,I[name],mid)
# crotch gap / armpit are natural
v,f,_,_=marching_cubes(D,0,spacing=(H,H,H)); org=np.array([xs[0],ys[0],zs[0]]); 
smp=lambda F,o=1:map_coordinates(F,(v0/H).T,order=o)
eps=.4
G=np.stack([map_coordinates(D,((v+[dx,dy,dz])/H).T,order=1,mode='nearest')-map_coordinates(D,((v-[dx,dy,dz])/H).T,order=1,mode='nearest') for dx,dy,dz in np.eye(3)*H*.7],-1)
v0=v.copy(); v=v+org
G[v[:,0]<1e-5,0]=0; n=G/np.linalg.norm(G,axis=1,keepdims=True)
ids=map_coordinates(mid,(v0/H).T,order=0); ids[(smp(mind)>.012)&~((ids==I['abs'])&(smp(mind)<.03))]=0
dt,dar,dl=(smp(q) for q in pd)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nb=17; # 0 pelvis 1 spine 2 chest 3 neck 4 head | 5 clav 6 upA 7 upB 8 elb 9 foA 10 foB 11 hand 12 hipM 13 thigh 14 kneeM 15 shin 16 foot
w=np.zeros((len(v),nb)); y=v[:,1]
def chain(x,stops): # stops: list of (bone, center,halfwidth) transitions
    out=[];rest=np.ones(len(x))
    for bone,c,h in stops:
        s=ss(c-h,c+h,x) if c is not None else np.zeros(len(x))
        out.append((bone,rest*(1-s))); rest=rest*s
    return out
ta=(v-S)@da
tw=np.zeros_like(w)
for b,q in chain(y,[(0,1.04,.05),(1,1.19,.06),(2,1.5,.035),(3,1.6,.03),(4,None,0)]): tw[:,b]+=q
c=ss(.07,.15,v[:,0])*ss(1.27,1.38,y)*(1-ss(1.47,1.5,y)*(v[:,0]<.07)); tw[:,5]+=tw[:,2]*c; tw[:,2]*=1-c
aw=np.zeros_like(w)
for b,q in chain(ta,[(5,.005,.05),(6,.12,.06),(7,.268,.022),(8,.312,.022),(9,.42,.06),(10,.555,.02),(11,None,0)]): aw[:,b]+=q
lw=np.zeros_like(w); tl=(Hp[1]-y)
for b,q in chain(tl+.35*v[:,2]*0,[(0,-.035,.045),(12,.06,.055),(13,.405,.03),(14,.455,.03),(15,.835,.03),(16,None,0)]): lw[:,b]+=q
ka=ss(-.022,.022,dt-dar)[:,None]; ka[ta<-.06]=0; ka[(v[:,0]>.3)]=1
kl=ss(-.03,.03,dt-dl)[:,None]; kl[y>1.02]=0; kl[y<.8]=1; kl[v[:,0]>.27]=0
w=tw*(1-ka)+aw*ka; w=w*(1-kl)+lw*kl
# smooth weights over the mesh
import scipy.sparse as sp
e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); adj=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(v),)*2).tocsr(); adj.data[:]=1
adj=sp.diags(1/np.maximum(adj.sum(1).A1 if hasattr(adj.sum(1),'A1') else np.asarray(adj.sum(1)).ravel(),1))@adj
for _ in range(6): w=.4*w+.6*(adj@w)
top=np.argsort(-w,1)[:,:4]; tv=np.take_along_axis(w,top,1); tv/=tv.sum(1,keepdims=True); tq=np.round(tv*255).astype(int); tq[:,0]+=255-tq.sum(1)
cv=((adj@v-v)*n).sum(1)/H
for _ in range(2): cv=.5*cv+.5*(adj@cv)
cav=np.clip(128+cv*700,0,255).astype('u1')
print('cv',np.percentile(cv,[1,10,50,90,99]))
print('verts',len(v),'tris',len(f),'bbox',v.min(0),v.max(0))
# orientation: outward
tri=v[f]; fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); 
if (fn*n[f[:,0]]).sum()<0: f=f[:,::-1]
with open('body.bin','wb') as o:
    o.write(struct.pack('<II',len(v),len(f)))
    o.write(np.round(v*10000).astype('<i2').tobytes()); o.write(f.astype('<u2').tobytes())
    o.write(np.round(n*127).astype('i1').tobytes()); o.write(top.astype('u1').tobytes()); o.write(tq.astype('u1').tobytes()); o.write(ids.astype('u1').tobytes()); o.write(cav.tobytes())

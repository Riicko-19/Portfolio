# Reads a motion recording (BVH). frames(name) -> joint names, parents, world positions [frame, joint, xyz] in metres, z up, plus local rotations.
import numpy as np
S=.056444  # these recordings use units of 1/0.45 inch
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);o,l=np.zeros_like(a),np.ones_like(a)
    return np.stack({'X':[l,o,o,o,c,-s,o,s,c],'Y':[c,o,s,o,l,o,-s,o,c],'Z':[c,-s,o,s,c,o,o,o,l]}[ax],-1).reshape(a.shape+(3,3))
def load(path):
    T=open(path).read().split('MOTION');N,P,O,C=[],[],[],[];st=[];end=False
    for l in T[0].splitlines():
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):N.append(w[1]);P.append(st[-1] if st else -1);O.append([0,0,0]);C.append([]);st.append(len(N)-1);end=False
        elif w[0]=='End':end=True;st.append(-9)
        elif w[0]=='OFFSET' and not end:O[st[-1]]=[float(v) for v in w[1:4]]
        elif w[0]=='CHANNELS':C[st[-1]]=w[2:]
        elif w[0]=='}':
            st.pop();end=False
    M=np.array([[float(v) for v in l.split()] for l in T[1].strip().splitlines()[2:]]);n=len(M);i=0;L=np.zeros((n,len(N),3,3));root=None
    for j,ch in enumerate(C):
        R=np.tile(np.eye(3),(n,1,1));p=np.zeros((n,3))
        for c in ch:
            v=M[:,i];i+=1
            if c.endswith('position'):p[:,'XYZ'.index(c[0])]=v
            else:R=R@rot(c[0],np.radians(v))
        L[:,j]=R
        if j==0:root=p
    G=np.zeros_like(L);X=np.zeros((n,len(N),3))
    for j,p in enumerate(P):
        if p<0:G[:,j]=L[:,j];X[:,j]=root+np.array(O[j])
        else:G[:,j]=G[:,p]@L[:,j];X[:,j]=X[:,p]+np.einsum('nab,b->na',G[:,p],np.array(O[j]))
    A=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)   # y up -> z up
    return N,P,X@A.T*S,np.einsum('ab,njbc,cd->njad',A,G,A.T)
def offsets(path):   # where every joint is in the recording's T pose
    N,P,O=[],[],[];st=[];end=False
    for l in open(path).read().split('MOTION')[0].splitlines():
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):P.append(st[-1] if st else -1);N.append(w[1]);O.append(np.zeros(3));st.append(len(N)-1);end=False
        elif w[0]=='End':end=True;st.append(-9)
        elif w[0]=='OFFSET' and not end:O[st[-1]]=np.array([float(v) for v in w[1:4]])
        elif w[0]=='}':st.pop();end=False
    X=np.zeros((len(N),3))
    for j,p in enumerate(P):X[j]=O[j]+(X[p] if p>=0 else 0)
    return X@np.array([[1,0,0],[0,0,-1],[0,1,0]],float).T*S

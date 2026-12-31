#include <metal_stdlib>
using namespace metal;
constant float pi = 3.14159265;
constant float3 cyan = float3(.002,.78,1);
constant float3 amber = float3(1,.33,.008);
constant float3 white = float3(.83,.925,1);
float2 rot(float2 p,float a){
    return p*cos(a)+float2(-p.y,p.x)*sin(a);
}
float sdBox(float3 p,float3 b,float bevel){
    float3 q=abs(p)-b+bevel;
    return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.f)-bevel;
}
float2 nearer(float2 a,float2 b){return a.x<b.x?a:b;}
float torus(float3 p,float r,float w){return length(float2(length(p.xy)-r,p.z))-w;}
float rounded(float2 q,float r){return length(max(q+r,0.))+min(max(q.x,q.y)+r,0.f)-r;}
// Chevron outline measured on the site's 512px brand mark, in units of its half-height.
float2 chevron(float3 p){
    float offset=(p.x+.42*abs(p.y) > .21 ? .33 : -.33);
    float edge=max(abs(p.y)-1.,abs(p.x-offset-.21+.42*abs(p.y))*.922-.183);
    float body=rounded(float2(edge,abs(p.z)-.145),.035);
    float face=rounded(float2(edge+.038,abs(p.z-.142)-.019),.012);
    float inlay=rounded(float2(edge+.014,abs(p.z)-.026),.007);
    return nearer(float2(face,2),float2(max(body,-inlay),1));
}
float2 panel(float3 p, float2 size, float accent) {
    float2 d=float2(sdBox(p,float3(size,.054),.038),1);
    d=nearer(d,float2(sdBox(p-float3(0,0,.049),float3(size-.032,.016),.014),7));
    for (int i=0;i<4;i++){
        float w=size.x*(.72-.13*fmod(float(i),3.));
        float3 q=p-float3(w-size.x*.76,size.y*(.56-.33*i),.065);
        d=nearer(d,float2(sdBox(q,float3(w,.017,.008),.007),i==1?accent:4.));
    }
    return d;
}
float2 gear(float3 p,float angle){
    p.xy=rot(p.xy,angle);
    float r=length(p.xy);
    float a=atan2(p.y,p.x);
    float teeth=cos(14.*a);
    float rim=max(r-.34,.255-r);
    float spoke=min(abs(sin(3.*a))*r/3.-.031,r-.14);
    float edge=min(rim,max(spoke,r-.29));
    edge=min(edge,max(r-.385,(.12-teeth)*.024));
    float2 d=float2(rounded(float2(max(edge,.064-r),abs(p.z)-.073),.012),1);
    return nearer(d,float2(torus(p-float3(0,0,.073),.29,.008),5));
}
float2 model(float3 p,float t){
#if SCENE == 0
    return chevron(p);
#elif SCENE == 1
    float3 q=p-float3(.225,.27,-.32);
    q.xz=rot(q.xz,-.24); q.yz=rot(q.yz,.10);
    float2 d=panel(q,float2(.94,.60),5);
    d=nearer(d,float2(sdBox(q+float3(0,.79,.045),float3(.09,.24,.035),.013),1));
    d=nearer(d,float2(sdBox(q+float3(0,1.,.035),float3(.36,.027,.15),.018),1));
    q=p-float3(-.49,-.24,.32);
    q.xz=rot(q.xz,.33);
    float3 screen=q; screen.yz=rot(q.yz,.20);
    d=nearer(d,panel(screen,float2(.625,.425),5));
    q-=float3(0,-.44,.46);
    d=nearer(d,float2(sdBox(q,float3(.64,.034,.40),.024),1));
    float3 k=q; k.y-=.035; k.z+=.095;
    float2 xz=clamp(round(k.xz/float2(.083,.07)),float2(-6,-3),float2(6,3));
    k.xz-=xz*float2(.083,.07);
    d=nearer(d,float2(sdBox(k,float3(.036,.011,.029),.005),7));
    q=p-float3(.78,-.26+.075*sin(t),.60);
    q.xz=rot(q.xz,-.34);
    d=nearer(d,panel(q,float2(.234,.48),5));
    d=nearer(d,float2(length(p-float3(-1.+.12*cos(t),.735+.15*sin(t),.1))-.147,1));
    return nearer(d,float2(length(p-float3(.04,.97+.09*cos(t),.44))-.073,1));
#elif SCENE == 2
    float3 q=p-float3(0,.40+.08*cos(t),0);
    q.xz=rot(q.xz,.42+.12*sin(t)); q.yz=rot(q.yz,-.18);
    float2 d=float2(sdBox(q,float3(.48),.074),7);
    float3 a=abs(q);
    d=nearer(d,float2(length(a.xy-.456)-.019+max(a.z-.47,0.),1));
    d=nearer(d,float2(sdBox(float3(a.x-.45,a.y,a.z-.46),float3(.021,.45,.021),.015),4));
    d=nearer(d,float2(sdBox(float3(a.x,a.y-.45,a.z-.46),float3(.45,.021,.021),.015),1));
    d=nearer(d,float2(sdBox(q-float3(0,0,.49),float3(.23,.23,.027),.019),1));
    d=nearer(d,float2(sdBox(q-float3(0,0,.516),float3(.195,.195,.009),.007),7));
    float3 b=a;
    b.x-=clamp(round(b.x/.065),0.,3.)*.065;
    d=nearer(d,float2(sdBox(b-float3(0,.34,.49),float3(.009,.10,.008),.004),4));
    b=a; b.y-=clamp(round(b.y/.065),0.,3.)*.065;
    d=nearer(d,float2(sdBox(b-float3(.34,0,.49),float3(.10,.009,.008),.004),5));
    q=p; q.x=abs(q.x);
    d=nearer(d,gear(q-float3(.77,-.59,.32),t));
    float3 wire=float3(q.x-.17,0,q.z);
    wire.y=max(abs(p.y+.53)-.55,0.);
    d=nearer(d,float2(length(wire)-.026,4));
    q.x-=.85;
    d=nearer(d,float2(sdBox(q+float3(0,.31,.11),float3(.025,.65,.025),.016),1));
    d=nearer(d,float2(length(q-float3(0,.33,-.11))-.086,4));
    q=p; q.y+=1.01; q.yz=rot(q.yz,pi*.5);
    d=nearer(d,float2(torus(q,1.05,.035),1));
    return nearer(d,float2(torus(q,.946,.015),5));
#elif SCENE == 3
    float2 d=10.;
    for(int i=-1;i<=1;i++){
        float3 q=p-float3(.245*i-.12,.205*i+.06*sin(t+i),-.28*i);
        q.xz=rot(q.xz,.42);
        d=nearer(d,panel(q,float2(.725,.46),5));
    }
    float3 q=p-float3(.39,-.04,.76);
    q.xy=rot(q.xy,.58);
    float arrow=min(max(abs(q.x)-.105,abs(q.y+.145)-.565),max(abs(q.x)*.84+(q.y-.84)*.56,.365-q.y));
    d=nearer(d,float2(rounded(float2(arrow,abs(q.z)-.075),.024),1));
    d=nearer(d,float2(rounded(float2(arrow+.029,abs(q.z-.075)-.011),.009),5));
    d=nearer(d,float2(length(p-float3(-.94,.76+.13*sin(t),.2))-.192,1));
    d=nearer(d,float2(length(p-float3(-.34,-.77+.05*cos(t),.7))-.26,6));
    return nearer(d,float2(length(p-float3(1.02,-.63+.13*sin(t+1.),.4))-.126,5));
#elif SCENE == 4
    float3 q=p; q.xy=rot(q.xy,t);
    float2 d=float2(max(length(q)-.535,(dot(abs(q),float3(.577))-.476)),7);
    for(int i=-1;i<=1;i++){
        q=p; q.xy=rot(q.xy,1.05*i+.3*cos(t)); q.yz=rot(q.yz,1.19+.17*sin(t+2.*i));
        d=nearer(d,float2(torus(q,.66,.027),1));
        d=nearer(d,float2(torus(q,.605,.009),4));
        d=nearer(d,float2(length(q-float3(.66*cos(t),.66*sin(t),0))-.051,5));
    }
    for(int i=-1;i<=1;i++){
        q=p; q.y-=.26*i+.04*sin(t); q.x=abs(q.x);
        if(p.x<0.){q.y+=.12*cos(t+2.*i); q.xy=rot(q.xy,.1*cos(t+i));}
        q.x-=q.x<1.11?.975:1.25;
        q.xz=rot(q.xz,p.x<0.?t+i:.37);
        q.yz=rot(q.yz,p.x<0.?.75:.18);
        d=nearer(d,float2(sdBox(q,float3(.107),.022),p.x<0.?1.:(p.x<1.11?6.:5.)));
    }
    return d;
#else
    float3 q=p-float3(0,.42,0);
    q.yz=rot(q.yz,-.29); q.xz=rot(q.xz,.79);
    float2 d=float2(sdBox(q,float3(.69,.054,.69),.025),1);
    d=nearer(d,float2(sdBox(q-float3(0,.054,0),float3(.66,.016,.66),.011),7));
    d=nearer(d,float2(rounded(float2(length(q.xz)-.506,abs(q.y+.24)-.206),.035),7));
    d=nearer(d,float2(length(q-float3(0,.068,0))-.066,1));
    d=nearer(d,float2(sdBox(q-float3(.345,.083,0),float3(.35,.012,.013),.011),5));
    d=nearer(d,float2(sdBox(q-float3(.7,-.22,0),float3(.014,.305,.013),.011),5));
    d=nearer(d,float2(sdBox(q-float3(.7,-.56,0),float3(.046,.128,.046),.029),5));
    q=p+float3(0,.54,0);q.yz=rot(q.yz,1.29);
    d=nearer(d,float2(torus(q,1.03,.019),4));
    q.xy=rot(q.xy,.22*sin(t));
    float3 a=q-float3(0,-1.03,0); a.yz=rot(a.yz,-1.29);
    d=nearer(d,float2(length(a)-.235,7));
    d=nearer(d,float2(torus(a,.235,.007),4));
    a.yz=rot(a.yz,pi*.5);
    d=nearer(d,float2(torus(a,.235,.007),4));
    a.xz=rot(a.xz,t);
    d=nearer(d,float2(torus(a,.235,.007),4));
    a=q-float3(-1.03,0,0);a.yz=rot(a.yz,-1.29);a.xy=rot(a.xy,.29);
    d=nearer(d,panel(a,float2(.122,.23),5));
    a=q-float3(1.03,0,0);a.yz=rot(a.yz,-1.03);a.xz=rot(a.xz,.5+t);
    d=nearer(d,float2(sdBox(a,float3(.16),.028),1));
    a=p-float3(.97,.82+.06*cos(t),0);a.xy=rot(a.xy,-.83);
    return nearer(d,float2(chevron(a*5.).x*.2,5));
#endif
}
float2 scene(float3 p,float t){
    p.y-=.045*sin(2*t);
    float2 d=model(p,t);
    float3 q=p;
    q.z+=1.26;
    q.xy=rot(q.xy,.36+.19*cos(t));
    q.yz=rot(q.yz,.73+.35*sin(t));
    d=nearer(d,float2(torus(q,1.34,.015),3));
    q=p; q.z+=1.46;
    q.xy=rot(q.xy,-.52+.28*sin(t));
    q.yz=rot(q.yz,-.87+.24*cos(t));
    d=nearer(d,float2(torus(q,1.47,.009),3));
    return d;
}
float3 normal(float3 p,float t){
    float2 e=float2(.001,0);
    float a=scene(p,t).x;
    return normalize(float3(scene(p+e.xyy,t).x,scene(p+e.yxy,t).x,scene(p+e.yyx,t).x)-a);
}
float gauss(float x){return exp(-x*x);}
float3 studio(float3 r,float3 p,float t){
    float x=r.x+.13*p.x, y=r.y+.18*p.y;
    float band=y-.38*x+.26*sin(t);
    float3 c=white*(.013+.14*gauss(band*3.)+1.4*gauss((band-.25)*12.)+.75*gauss((band+.43)*24.));
    c+=white*(3.*gauss((abs(x)-.74)*13.)+4.*gauss((abs(y)-.91)*18.));
    c+=cyan*(2.8*gauss((x+.48)*6.)+.8*gauss((x+.91)*8.));
    c+=amber*(3.7*gauss((x-.45)*7.)+1.8*gauss((x-.94)*6.));
    return c;
}
float3 shade(float3 p,float3 rd,float t,float id){
    float3 n=normal(p,t),r=reflect(rd,n);
    float3 light=studio(r,p,t);
    float3 rim=mix(cyan,amber,smoothstep(-.35,.35,p.x));
    float f=powr(saturate(1.+dot(n,rd)),2.4);
    float3 c=light*.77+rim*(.025+f*3.)+white*.03;
    if(id==2){
        float3 ref=studio(r,p,t+.28);
        float h=p.y-.28*p.x+.54*sin(t+.35);
        ref=ref*.095+white*(.38*gauss((h-.68)*3.5)+2.*gauss((h-.91)*19.)+.36*gauss((h+.38)*9.));
        ref+=rim*(1.5*gauss((h+.69)*6.)+.64*gauss((h-.96)*4.));
        float brush=.96+.04*sin(p.y*3500.+sin(p.x*37.));
        c=(.006*white+ref*.79+rim*.005)*brush;
        c+=rim*.006;
        c+=rim*f*2.;
    }
    if(id==3){
        float pulse=powr(saturate(.5+.5*cos(atan2(p.y,p.x)*3.-2.*t)),14.);
        c=light*.074+rim*(.03+f*.36+pulse*2.);
    }
    if(id==4)c=cyan*3.;
    if(id==5)c=amber*3.;
    if(id==6)c=light*.16+float3(.015,.72,.29)*(.6+f);
    if(id==7){
        float band = p.y+.55*p.x+.3*sin(t+.4);
        c=light*.014+white*(.002+.14*gauss((band-.31)*21.)+.038*gauss((band+.14)*5.))+rim*(.004+1.3*f);
    }
    if(id==4||id==5||id==6){
        float3 tint=id==4?cyan:(id==5?amber:float3(.004,.73,.33));
        c=tint*(.48+f*1.2+.48*gauss((p.x+p.y+.46*cos(t))*6.))+light*.073;
    }
    return c;
}
float3 trace(float3 ro,float3 rd,float t){
    float3 bg=float3(.00018,.00045,.0016);
    float3 col=0, weight=1;
    for(int bounce=0;bounce<2;bounce++){
        float d=max(0.,(ro.z-1.55)/-rd.z);
        float plane=rd.y<0.?(-1.22-ro.y)/rd.y:100.;
        float glow=0.;
        float3 p;
        float2 q;
        bool hit=false;
        for(int k=0;k<92;k++){
            p=ro+d*rd;
            if(p.z<-3.2 || d>plane || abs(p.x)>2.4 || abs(p.y)>2.1)break;
            q=scene(p,t);
            glow=max(glow,exp(-abs(q.x)*31.)*(q.y==3?.009:.04));
            if(q.x<.00085){hit=true;break;}
            d+=q.x*.88;
        }
        float3 rim=mix(cyan,amber,smoothstep(-.45,.45,p.x));
        col+=rim*glow*weight;
        if(hit){
            col+=weight*shade(p,rd,t,q.y)*(bounce==0?1.:exp(-2.3*(p.y+1.22)));
            break;
        }
        float3 mid=ro+rd*(-ro.z/rd.z);
        col+=weight*(bg+.02*rim*exp(-2.1*dot(mid.xy,mid.xy)));
        if(plane>24. || bounce==1)break;
        float3 floorP=ro+rd*plane;
        float falloff=gauss(floorP.z*.67);
        col+=weight*rim*(.005+.24*gauss((abs(floorP.x)-.58)*3.))*falloff*gauss(floorP.z*2.4);
        weight*=.28*exp(-abs(floorP.z)*1.9);
        ro=floorP; rd.y=-rd.y;
    }
    return col;
}
float3 pixel(float2 uv,float t){
    float orbit=.29*sin(t+.88);
#if SCENE != 0
    orbit+=.095;
#endif
    float radius=6.45+.31*cos(t);
    float3 ro=float3(radius*sin(orbit),.58+.10*cos(t),radius*cos(orbit));
    float3 forward=normalize(float3(0,-.145,0)-ro);
    float3 right=normalize(cross(forward,float3(0,1,0)));
    float3 up=cross(right,forward);
    float3 rd=normalize(uv.x*right+uv.y*up+forward*3.86);
    float3 c=trace(ro,rd,t);
    for(int j=0;j<34;j++){
        float a=float(j)*57.47;
        float3 p=float3(1.6*sin(a)+.12*cos(a+t),1.14*cos(3.15*a)+.08*sin(a+t),1.37*sin(1.6*a));
        float2 v=uv-3.86*float2(dot(p-ro,right),dot(p-ro,up))/dot(p-ro,forward);
        c+=mix(cyan,amber,step(0.,p.x))*(.075+.065*cos(t+a))*exp(-dot(v,v)*65000.);
    }
    return c;
}
kernel void render(constant float4 &args [[buffer(0)]],device uchar4* out [[buffer(1)]],uint2 gid [[thread_position_in_grid]]){
    float3 c=0;
    for(int j=0;j<int(args.w);j++)for(int i=0;i<int(args.w);i++){
        float2 uv=(float2(gid)+(float2(i,j)+.5)/args.w-.5*args.xy)*float2(2,-2)/min(args.x,args.y);
        c+=pixel(uv,2*pi*args.z);
    }
    c/=args.w*args.w;
    c=powr(c/(.8+c),float3(.51));
    out[gid.y*uint(args.x)+gid.x]=uchar4(uchar3(255*saturate(c)),255);
}

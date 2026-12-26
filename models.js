// Geometry is generated on demand so the guide also works from a local file.
function marineModel(id, step) {
  const T = THREE;
  const {sin, cos, PI, sqrt} = Math;
  const tau = PI * 2;
  const sides = [-1, 1];
  const vector = p => new T.Vector3(...p);
  const polar = (a,r,y) => [r*cos(a),y,r*sin(a)];
  const mix = (a,b,t) => new T.Color(a).lerp(new T.Color(b),T.MathUtils.clamp(t,0,1));
  const path = points => new T.CatmullRomCurve3(points.map(vector));
  const ink = 0x081426, pearl = 0xfff3dc, gold = 0xffaf38, ice = 0x98e8ff;
  const batches = new Map();
  let tilt = 0, turn = 0;

  // A single indexed mesh per opacity keeps the number of mobile draw calls low.
  function add(geometry, paint, alpha=1) {
    if (!batches.has(alpha)) batches.set(alpha,{positions:[],normals:[],colors:[],indices:[]});
    const {positions,normals,colors,indices} = batches.get(alpha);
    const base = positions.length/3;
    const {position,normal} = geometry.attributes;
    const color = new T.Color();
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      positions.push(x,y,z);
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      color.set(typeof paint === 'function' ? paint(x,y,z,i) : paint);
      colors.push(color.r,color.g,color.b);
    }
    for (const index of geometry.index.array) indices.push(base+index);
    geometry.dispose();
  }
  function oval(center, radii, paint, alpha=1, rotation=[], detail=16) {
    const geo = new T.SphereGeometry(1,detail,Math.max(6,Math.floor(detail*.65)));
    geo.scale(...radii);
    if (rotation.length) geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    add(geo.translate(...center),paint,alpha);
  }
  function bead(p,r,c,alpha=1) { oval(p,[r,r,r],c,alpha,[],12); }
  function tube(points,radius,paint,alpha=1,segments=12,slices=8) {
    const curve = Array.isArray(points) ? path(points) : points;
    const geo = new T.TubeGeometry(curve,segments,1,slices);
    const {position,normal} = geo.attributes;
    for (let i=0;i<position.count;i++) {
      const t = Math.floor(i/(slices+1))/segments;
      const dr = (typeof radius === 'function' ? radius(t) : radius)-1;
      position.setXYZ(i,position.getX(i)+normal.getX(i)*dr,
        position.getY(i)+normal.getY(i)*dr,position.getZ(i)+normal.getZ(i)*dr);
    }
    add(geo,paint,alpha);
  }
  function surface(cols,rows,point,paint,alpha=1) {
    const geo = new T.PlaneGeometry(1,1,cols,rows);
    for (let j=0;j<=rows;j++) for (let i=0;i<=cols;i++)
      geo.attributes.position.setXYZ(j*(cols+1)+i,...point(i/cols,j/rows));
    geo.computeVertexNormals();
    add(geo,paint,alpha);
  }
  function eyes(x,y,z,r,iris=gold,slit=false) {
    for (const side of sides) {
      bead([x,y,z*side],r,ink);
      oval([x,y,(z+r*.51)*side],[r*.9,r*.89,r*.54],iris);
      oval([x,y,(z+r*.84)*side],[r*.65,r*(slit?.18:.65),r*.29],ink);
      bead([x-r*.23,y+r*.2,(z+1.08*r)*side],r*.14,0xffffff);
    }
  }

  function eggs() {
    if (id===0) {
      oval([0,0,0],[1,1,1],0xaff5ff,.14,[],60);
      oval([0,-.17,0],[.72,.66,.72],0xf4cb71,.81,[],48);
      bead([.42,.18,.4],.2,gold);
      const embryo = Array.from({length:20},(_,i)=>polar(i*.25,.76,.25*sin(i*.16)));
      tube(embryo,t=>.21*(1-t)+.013,pearl,.92,50,12);
      bead([.8,.04,.04],.17,pearl);
      bead([.87,.13,.11],.065,ink);
      tilt=1.08;
    } else if (id===2) {
      tube([[0,1.35,0],[.05,.9,.02],[-.04,.1,0],[0,-.6,0]],.045,pearl);
      for (let i=0;i<16;i++) {
        const a=i*2.4, y=.65-i*.105, r=.27+.14*sin(i*.2);
        tube([[0,y+.42,0],polar(a,r*.8,y+.33),polar(a,r,y+.12)],.022,pearl);
        oval(polar(a,r,y),[.159,.32,.159],0xffefdf,.55,[0,0,.13*cos(a)]);
        bead(polar(a,r,y-.125),.121,0xffbd79);
        bead(polar(a,r+.08,y+.04),.044,ink);
      }
    } else {
      for (let i=0;i<65;i++) {
        const y=1-2*i/65,a=i*2.4;
        const p=polar(a,.8*sqrt(1-y*y),y*.71);
        oval(p,[.206,.206,.206],mix(0xe5550c,0xffc51d,.68+.31*sin(i*14)),1,[],20);
      }
    }
  }

  function fry() {
    // Loft a bilateral volume through the side profile. Sample the supplied
    // illustration for pigmentation on both flanks, independent of viewing angle.
    const texture=document.createElement('canvas');
    texture.width=fryImage.naturalWidth;
    texture.height=fryImage.naturalHeight;
    const ctx=texture.getContext('2d');
    ctx.drawImage(fryImage,0,0);
    const rgb=ctx.getImageData(0,0,texture.width,texture.height).data;
    const xyz=(x,y,z=0)=>[(x-320)/130,(304-y)/130,z/130];
    const outline=path([[129,309,316],[143,296,322],[159,279,340],[192,254,354],
      [228,242,362],[269,237,365],[308,242,359],[348,253,339],[389,265,322],
      [424,275,314],[449,277,312],[470,272,315],[473,280,307]]);
    surface(224,96,(u,v)=>{
      const {x,y:top,z:base}=outline.getPoint(u);
      return xyz(x,(base+top)/2-(base-top)/2*cos(v*tau),(base-top)*.295*sin(v*tau));
    },(x,y,z)=>{
      const col=T.MathUtils.clamp(Math.round(x*130+200),0,359);
      const row=T.MathUtils.clamp(Math.round(76-y*130),0,142);
      const i=4*(texture.width*row+col);
      return new T.Color(rgb[i]/255,rgb[i+1]/255,rgb[i+2]/255)
        .convertSRGBToLinear().multiplyScalar(1.17);
    });
    const scale=0xc8dae1;
    // Lower jaw, spherical corneas, gill outlines and paired pelvic fins.
    tube([xyz(125,330),xyz(147,338),xyz(178,348),xyz(221,352)],t=>.022+.066*sin(PI*t*.85),0xb2a598,.92,26,16);
    for(const s of sides) {
      const eye=xyz(195,301,28*s);
      oval(eye,[.162,.164,.075],0x596564,.86,[],36);
      oval(xyz(195,301,34*s),[.12,.12,.063],0xc6b087,1,[],32);
      oval(xyz(195,301,39*s),[.093,.092,.044],0x0b1823,1,[],32);
      bead(xyz(191,295,44*s),.016,pearl);
      tube([xyz(221,255,s*15),xyz(240,286,s*34),xyz(232,336,s*28),xyz(210,354,s*18)],.007,pearl,.23,20);
    }
    function fin(start,end,rays,opacity=.28) {
      const base=path(start.map(p=>xyz(...p))), outer=path(end.map(p=>xyz(...p)));
      surface(rays*2,5,(u,v)=>base.getPoint(u).lerp(outer.getPoint(u),v).toArray(),0xadd4ea,opacity);
      for(let i=0;i<=rays;i++) {
        const u=i/rays;
        tube([base.getPoint(u).toArray(),outer.getPoint(u).toArray()],t=>.005-.003*t,scale,opacity*1.2,3,4);
      }
    }
    fin([[451,278],[470,294],[452,311]],[[453,277],[520,249],[526,292],[520,337],[453,311]],25);
    fin([[263,241],[344,256],[418,276]],[[267,238],[289,214],[367,239],[407,232],[438,254],[438,276]],26);
    fin([[341,337],[398,319],[422,315]],[[375,354],[405,355],[438,325]],14);
    for (const s of sides) {
      fin([[256,356,s*13],[285,359,s*12]],[[265,378,s*29],[320,389,s*36],[311,370,s*22]],11);
      fin([[271,296,s*36],[274,315,s*37]],[[305,299,s*50],[335,320,s*57],[320,339,s*52]],14,.14);
    }
    tube([xyz(275,240),xyz(305,213),xyz(361,184),xyz(416,174)],t=>.014*(1-t)+.003,scale,.72,38);
    for(let i=0;i<8;i++) {
      const x=265+10*i;
      tube([xyz(x,242+i*1.2),xyz(x+12+i,217+i*2)],t=>.008*(1-t)+.002,scale,.82,4);
    }
    turn=.06;
  }

  function grouper() {
    const young=step===2;
    const depth = young?.91:1;
    const back=young?0x856332:0x9b6943;
    const fin=young?0xb28541:0xc48342;
    // Cross-sections from the upper lip through the chunky body to the tail base.
    const profile=path([[-1.45,-.03,.022],[-1.33,.01,.18],[-1.08,.055,.31],
      [-.69,.07,.42],[-.28,.06,.47],[.12,.04,.436],[.55,.02,.29],[.87,.03,.16],[1.06,.045,.152]]);
    surface(108,72,(u,v)=>{
      const {x,y,z:r}=profile.getPoint(u);
      return [x,(y+r*cos(v*tau))*depth,r*sin(v*tau)*.62*depth];
    },(x,y,z)=>{
      const flank=mix(back,0xffdb99,.52-y/depth*1.18);
      const bands=cos(11*x+sin(7*y)+.55*sin(17*y));
      if (bands>.19) flank.multiplyScalar(young?.31:.58);
      const spots=sin(46*x+2*sin(33*y))+cos(42*y+sin(16*x)+z*5);
      if (spots>(young?1.55:1.04)) return 0x713317;
      return flank;
    });
    oval([1.04,.045*depth,0],[.052,.153*depth,.095*depth],back);
    eyes(-1.1,.144*depth,.158*depth,.078);
    for (const s of sides) {
      tube([[-1.45,-.032,0],[-1.32,-.065*depth,s*.1*depth],[-1.09,-.115*depth,s*.166*depth]],.012,ink);
      tube([[-.87,.285*depth,.178*s*depth],[-.73,.02,.265*s*depth],[-.83,-.25*depth,.127*s*depth]],.014,back);
    }
    // Ribbed fins with a membrane between neighbouring rays.
    function fan(base,edge,count) {
      const at=(u,v)=>vector(base(u)).lerp(vector(edge(u)),v).toArray();
      surface(count*2,4,at,fin,.69);
      for (let i=0;i<=count;i++) tube([base(i/count),edge(i/count)],t=>.012*(1-.75*t),back,1,3,5);
    }
    fan(u=>[.98,.04+(u-.5)*.26*depth,0],u=>[1.43+.15*sin(PI*u),.04+(u-.5)*.72*depth,0],14);
    fan(u=>[-.75+1.52*u,(.43-.25*u)*depth,0],u=>[-.69+1.55*u,
      (.56+.2*sin(PI*u)-.37*u+.115*sin(PI*u*2)**2-.062*sin(PI*u*20)**2)*depth,0],20);
    fan(u=>[.2+.46*u,-.16*depth,0],u=>[.36+.5*u,(-.48+.25*u-.08*sin(PI*u))*depth,0],8);
    for (const s of sides) {
      fan(u=>[-.7,-.16*u*depth,.239*s*depth],u=>[-.2+.09*sin(u*PI),(.045-.39*u)*depth,.44*s*depth],10);
    }
    turn=.23; tilt=.14;
  }

  function jelly() {
    const glow=0xdfceff;
    if (step===0) {
      oval([0,0,0],[.55,.98,.55],0xb6e4ed,.48,[],46);
      oval([0,.05,0],[.39,.75,.39],0x76a9af,.8);
      for (let i=0;i<190;i++) {
        const a=i*2.4, y=1-i/95, r=sqrt(1-y*y);
        tube([polar(a,.55*r,y*.98),polar(a+.1,.64*r,y*1.1-.03)],.009,pearl,.76,2,4);
      }
      tilt=.45;
    } else if (step<=2) {
      const split=step===2;
      const glass=0xcde8f5;
      if(!split) {
        for(let i=0;i<9;i++) oval(polar(i*2.4,.38,-1.04),[.34,.135+.07*cos(i),.32],mix(0x463f3b,0xaf9178,.45+.22*sin(i)));
        tube([[0,-.98,0],[0,-.48,0],[0,.315,0]],t=>.093+.126*sin(t*PI)**2+.05*t,glass,.47,32,26);
        tube([[0,-.9,0],[0,-.34,0],[0,.3,0]],t=>.05+.05*sin(t*PI),pearl,.38);
      } else {
        tube([[0,-.98,0],[0,-.23,0],[0,.5,0]],t=>.093+.24*t,0xe77548);
        for(let i=0;i<8;i++) {
          const y=-.73+i*.168;
          surface(80,10,(u,v)=>polar(tau*u,(.232+.038*i)*sqrt(v)*(1+.115*cos(8*u*tau)),y+.21*v*v+.034*v*cos(8*u*tau)),
            (x,h)=>mix(0xc44623,0xffb181,(h-y)*3.9),.98);
        }
      }
      oval([0,-.93,0],[.41,.09,.41],glass,.72);
      oval([0,split?.5:.29,0],[.29,.11,.29],split?0xe77751:glass,.84);
      for (let i=0;i<14;i++) {
        const a=tau*i/14;
        if(split) tube([polar(a,.22,.49),polar(a,.38,.69),polar(a,.52,.83+.06*sin(i))],t=>.08-.047*t,0xff9577);
        else tube([polar(a,.12,.29),polar(a,.36,.4),polar(a+.07,.63,.51+.21*sin(i*3.6)),
          polar(a,.9,.59+.43*sin(i*3.6))],t=>.039-.034*t,glass,.78,22);
      }
      tilt=.08;
    } else if (step===3) {
      oval([0,0,0],[.46,.1,.46],glow,.7);
      for(let i=0;i<8;i++) {
        const a=tau*i/8;
        tube([polar(a,.12,0),polar(a,.53,.03),polar(a,.79,0)],t=>.14-.044*t,0xc2f1fc,.84);
        for(const s of sides) tube([polar(a,.69,0),polar(a+s*.09,.88,.035),polar(a+s*.15,1.05,.04)],
          t=>.085*(1-t**3)+.005,glow,.85);
        bead(polar(a,.77,.09),.037,gold);
      }
      tilt=1.46;
    } else {
      const dome=(u,v)=>polar(tau*u,sin(v*1.68),.25+.61*cos(v*1.68)+v**5*(.044*cos(u*tau*8)+.011*cos(u*tau*48)));
      surface(192,36,dome,(x,y)=>mix(0x79aedd,0xe4fcff,y),.35);
      tube(Array.from({length:193},(_,i)=>dome(i/192,1)),.012,0xc6efff,.7,216,6);
      for(let i=0;i<64;i++) {
        const a=tau*i/64;
        if(i%2===0) tube(Array.from({length:10},(_,j)=>dome(i/64,.31+.69*j/9)),.003,ice,.19);
        tube([dome(i/64,1),polar(a+.01,.99,.05),polar(a+.04,.94,-.06+.07*sin(i*5))],.005,ice,.5,6,4);
      }
      for(let i=0;i<4;i++) {
        const a=tau*i/4;
        const horseshoe=Array.from({length:26},(_,j)=>{
          const b=(j/25-.5)*4.95;
          return [.32*cos(a)+.163*cos(b+a),.52-.063*cos(b),.32*sin(a)+.163*sin(a+b)];
        });
        tube(horseshoe,.04,0xffddea,.92,32,10);
        surface(22,96,(u,v)=>polar(a+.54*sin(v*5)+(u-.5)*1.32,.18+.18*u+.047*sin(24*v+u*8),
          .46-v*(1.65+.15*cos(a))+.039*cos(u*13+v*52)),0xb4dcff,.45);
        for(let k=0;k<3;k++) tube(Array.from({length:19},(_,j)=>{
          const t=j/18;
          return polar(a+k*.22+.28*sin(6*t+k),.68-.18*t+.04*sin(11*t),.28-t*(1.23+.3*cos(a+k)));
        }),t=>.009-.006*t,ice,.48,36,5);
      }
      tilt=.51;turn=.25;
    }
  }

  function octopus() {
    const baby=step===1, young=step===2;
    const skin=baby?0xc0e4e9:young?0xd1996c:0x98382b;
    const alpha=baby?.5:1;
    const paint=(x,y,z)=>mix(skin,young?0xffe3be:0xffb07e,(young?.48:.26)+.31*sin(39*x+sin(52*z))*cos(46*y)+.14*cos(17*z-8*y));
    oval([0,.57,-.13],baby?[.51,.8,.53]:[.612,.684,.584],paint,alpha,[-.29,0,0],72);
    oval([0,.065,.09],[.49,.43,.45],paint,alpha,[],44);
    if (baby) oval([0,.64,-.13],[.23,.39,.24],0x523c3a);
    for (const s of sides) {
      const r=baby?1:.62;
      bead([.36*s,.18,.307],.178,skin,alpha);
      oval([.39*s,.19,.425],[.145*r,.141*r,.086],ink);
      oval([.39*s,.194,.447],[.131*r,.119*r,.074],baby?gold:0xe1a064);
      oval([.39*s,.194,.5],[.113*r,.033*r,.032],ink);
      bead([.39*s-.026,.214,.527],.013,pearl);
    }
    for (let i=0;i<8;i++) {
      const a=(i+.5)*tau/8, reach=(baby?.59:young?.93:1.17)*(1+.076*sin(5*i));
      const curl=.22+.06*cos(3*i);
      const arm=path([polar(a,.25,0),polar(a,.43,-.22),polar(a,.55*reach+.19,-.45),
        polar(a-curl*.42,reach,-.63+.12*sin(i*7)),
        polar(a+curl*.25,reach*1.23,-.59+.16*sin(i*4)),
        polar(a+curl,reach*1.31,-.29+.12*cos(i)),
        polar(a+curl*1.23,reach*1.16,-.105+.13*cos(i)),
        polar(a+curl*1.12,reach*1.04,-.2+.14*cos(i)),
        polar(a+curl,reach*1.13,-.265+.13*cos(i))]);
      const radius=t=>(baby?.12:.21)*(1-t)**1.02+.006;
      tube(arm,radius,paint,alpha,36,12);
      for(let j=0;j<(baby?3:12);j++) {
        const t=.19+j*(baby?.18:.06), p=arm.getPointAt(t), r=radius(t);
        for (const s of sides) {
          const x=p.x+s*r*.45*sin(a),z=p.z-s*r*.45*cos(a);
          oval([x,p.y-.85*r,z],[r*.39,r*.25,r*.39],pearl,1,[],8);
          oval([x,p.y-1.075*r,z],[r*.22,r*.05,r*.22],0xad5e41,1,[],8);
        }
      }
    }
    tilt=baby?.05:.32; turn=.03;
  }

  function megalopa() {
    const limb=0xd6d9c9;
    oval([0,0,0],[.45,.28,.49],0x9dc4cc,.77,[],36);
    oval([0,-.04,0],[.34,.19,.38],0xa7a088,.85);
    for(let i=0;i<6;i++) oval([0,-.04-i*.008,-.398-i*.12],[.202-i*.013,.13-i*.006,.124],limb,.94);
    for (const s of sides) {
      const p=(x,z,y=0)=>[s*x,y,z];
      oval(p(.097,-1.13),[.128,.06,.17],limb,.81);
      tube([p(.16,.28),p(.36,.47,.17)],.061,limb);
      bead(p(.36,.47,.17),.144,ink);
      bead(p(.324,.54,.28),.03,pearl);
      tube([p(.11,.34),p(.1,.67),p(.16,.92)],t=>.023*(1-t)+.003,pearl);
      for(let j=0;j<4;j++) {
        const z=.25-j*.175;
        tube([p(.29,z),p(.56,z-.04),p(.88-j*.072,z+.09-j*.13),p(1.1-j*.12,z-.16-j*.16)],t=>.061*(1-t**3)+.005,limb,.94);
      }
      tube([p(.29,.24),p(.66,.38),p(.71,.64)],.077,limb);
      oval(p(.69,.68),[.127,.115,.15],limb);
      for(const k of sides) tube([p(.69,.71),p(.69+.08*k,.87),p(.63+.053*k,.989)],t=>.061*(1-t)+.003,limb);
    }
    tilt=1.21;
    turn=PI+.13;
  }

  function crab() {
    const blue=0x207ace, aqua=0x58cbee, shell=0x125579;
    if (step===1) {
      oval([-.29,.17,0],[.44,.39,.35],ice,.52);
      eyes(-.52,.24,.26,.126,0x386884);
      bead([-.26,.08,0],.18,0xff924d);
      // Dorsal, frontal and paired lateral spines of the zoea.
      for (const end of [[.12,1.4,0],[-1.05,-.72,0],[-.1,.08,.98],[-.1,.08,-.98]])
        tube([[-.32,.21,0],end],t=>.119*(1-t)+.004,ice,.84);
      const tail=path([[-.08,.08,0],[.37,-.21,0],[.56,-.6,0],[.29,-.91,0]]);
      tube(tail,t=>.145-.083*t,0xf1cf96,.73);
      for (let i=0;i<6;i++) bead(tail.getPointAt(i/6).toArray(),.15-i*.014,ice,.56);
      for (const s of sides) {
        tube([[.29,-.91,0],[.05,-1.08,.22*s]],t=>.05*(1-t)+.005,ice);
        for (let i=0;i<3;i++) tube([[-.28,.1,0],[-.42,-.28,.28*s],[-.24+i*.2,-.59,.48*s]],.017,pearl);
      }
      turn=.43; return;
    }
    if(step===2) return megalopa();
    const paint=(x,y,z)=>{
      if (y<-.055) return 0xf8e2b1;
      if (sin(44*x+sin(z*25))+cos(37*z+sin(19*x))>1.38) return pearl;
      return mix(shell,0x378fad,.43+.3*cos(x*15+z*9));
    };
    oval([0,0,0],[.89,.285,.61],paint,1,[],88);
    for(const s of sides) {
      const side=(x,y,z)=>[s*x,y,z];
      for (let i=0;i<9;i++) {
        const a=i*.145+.33;
        tube([side(.78*sin(a),0,.52*cos(a)),side((i===8?1.17:.96)*sin(a),.03,.68*cos(a))],
          t=>.102*(1-t)+.004,aqua);
      }
      tube([side(.34,.03,.43),side(.4,.16,.58)],.058,pearl);
      bead(side(.4,.16,.58),.086,ink);
      bead(side(.41,.205,.627),.024,pearl);
      for (let i=0;i<4;i++) {
        const z=.29-i*.215;
        const a=side(.52,-.09,z), b=side(1.18-.06*i,-.12,z-.12),
          c=side(1.53-.12*i,-.18,z-.37-.08*i), d=side(1.57-.16*i,-.31,z-.79-.05*i);
        tube([a,b],t=>.094-t*.035,blue);
        bead(b,.074,pearl);
        tube([b,c],t=>.061+.015*sin(t*PI),aqua);
        bead(c,.065,aqua);
        tube([c,d],t=>.069*(1-t)+.004,blue);
        if (i===3) oval(d,[.144,.052,.31],blue,1,[-.19,.21*s,0]);
      }
      const elbow=side(1.46,.02,.72);
      tube([side(.51,-.1,.28),elbow],t=>.104+.033*sin(PI*t),blue);
      bead(elbow,.113,pearl);
      const wrist=side(1.16,.15,1.08);
      tube([elbow,wrist],t=>.105+.048*t,blue);
      oval(side(1,.18,1.17),[.34,.17,.18],blue,1,[0,.48*s,0]);
      for (const k of sides) tube([side(.91,.19,1.2+k*.058),side(.64,.19,1.29+k*.127),
        side(.32,.2,1.34+k*.065)],t=>.098*(1-t)+.006,x=>Math.abs(x)<.47?ink:aqua);
    }
    tilt=1.09; turn=.14;
  }

  if (id===1) jelly();
  else if (!step) eggs();
  else if (id===0 && step===1) fry();
  else if (id===0) grouper();
  else if (id===2) octopus();
  else crab();

  const group = new T.Group();
  // Deform in local coordinates, so adjoining parts move together even when
  // the material is split across separate opacity batches.
  const time=group.userData.time={value:0};
  let motion='';
  if(id===0 && step) motion=`
    transformed.z += .17*smoothstep(-.35,1.55,p.x)*sin(3.4*t-2.2*p.x);
    transformed.y += .07*smoothstep(.25,.45,abs(p.z))*sin(4.1*t+p.z);
    transformed.x += .025*smoothstep(.34,.65,p.y)*sin(3.*t+p.x*4.);`;
  if(id===1 && step===0) motion=`transformed.x += .04*sin(3.*t+p.y*3.);`;
  if(id===1 && (step===1 || step===2)) motion=`
    transformed.x += .065*smoothstep(-.87,.93,p.y)*sin(1.6*t+p.y);
    transformed.z += .04*smoothstep(.42,.92,p.y)*sin(2.3*t+4.*p.x);`;
  if(id===1 && step===3) motion=`
    transformed.y += .15*dot(p.xz,p.xz)*sin(t*3.8);
    transformed.xz *= 1.+.05*cos(3.8*t);`;
  if(id===1 && step===4) motion=`
    float pulse=sin(t*2.45+.6*sin(t*2.45));
    transformed.xz *= 1.-.095*pulse*smoothstep(-.3,.15,p.y);
    transformed.y += .06*pulse*smoothstep(.15,.85,p.y);
    transformed.xz += smoothstep(-.2,1.36,-p.y)*vec2(.18*sin(1.8*t+3.*p.y+p.z),.1*cos(t*2.+p.y*4.+p.x));`;
  if(id===2 && !step) motion=`
    transformed.x += .12*smoothstep(-1.3,1.2,-p.y)*sin(1.75*t+1.1*p.y);`;
  if(id===2 && step) motion=`
    float arm=smoothstep(.05,.95,length(p.xz)-.52*p.y);
    transformed.y+=.073*arm*sin(2.1*t+5.*p.x+3.*p.z);
    transformed.xz+=arm*vec2(.072*cos(t*1.8+4.*p.z),.055*sin(t*1.7+4.*p.x));`;
  if(id===3 && step) motion=`
    float reach=smoothstep(.48,1.45,length(p.xz));
    transformed.y+=.057*reach*sin(2.8*t+6.*p.z+p.x);
    transformed.z+=.055*reach*cos(2.8*t+6.*p.z+p.x);`;
  for (const [opacity,data] of batches) {
    const geo=new T.BufferGeometry();
    geo.setIndex(data.indices);
    for (const attr of ['position','color','normal'])
      geo.setAttribute(attr,new T.Float32BufferAttribute(data[attr+'s'],3));
    const material=new T.MeshPhongMaterial({
      vertexColors:true, side:T.DoubleSide, shininess:36, specular:0x393740,
      opacity, transparent:opacity<1, depthWrite:opacity===1
    });
    // Grazing highlights make the edges of translucent eggs and the bell visible.
    material.customProgramCacheKey=()=>`${id}-${step}-${opacity<.6}`;
    material.onBeforeCompile=shader=>{
      shader.uniforms.swimTime=time;
      shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float t=swimTime;
        vec3 p=position;
        ${motion}`);
      if(opacity<.6) shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float rim = pow(1.0-abs(dot(normal,normalize(vViewPosition))), 2.5);
          outgoingLight += vec3(0.45,0.8,0.94)*rim;
          diffuseColor.a += (1.0-diffuseColor.a)*rim*.67;
          #include <opaque_fragment>`);
    };
    const mesh=new T.Mesh(geo,material);
    mesh.renderOrder=1-opacity;
    group.add(mesh);
  }
  const box=new T.Box3().setFromObject(group);
  const center=box.getCenter(new T.Vector3());
  const size=box.getSize(new T.Vector3());
  for (const mesh of group.children) mesh.position.sub(center);
  group.scale.setScalar(2/Math.max(size.x,size.y,size.z));
  group.rotation.set(tilt,turn,id===1 && step===4?-.24:0);
  return group;
}

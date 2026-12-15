import { mountViewerControls } from './controls.js?v=scope-carousel';
import { createExploreMode } from './explore.js?v=centered-guides';
import * as T from 'three';import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const scene=new T.Scene();scene.background=new T.Color(0xdce4e8);const camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.05,600);const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));document.getElementById('viewer-viewport').append(renderer.domElement);const orbit=new OrbitControls(camera,renderer.domElement);camera.position.set(45,42,53);orbit.target.set(-20,0,14);orbit.update();const ambient=new T.HemisphereLight(0xffffff,0x8d765b,2);scene.add(ambient);const sun=new T.DirectionalLight(0xfff0d7,2);sun.position.set(-20,50,10);scene.add(sun);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.85});const white=mat(0xe9e5db),slab=mat(0xc4c2ba),roofmat=mat(0x823d36),grass=mat(0x9ca875),earth=mat(0xb59a76),pave=mat(0xc4a477),fence=mat(0xa39b8e),bed=mat(0xb7c9c5),wood=mat(0x8c6b4d),glass=mat(0x58777e);function box(g,x,z,y,w,d,h,m=white){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x+w/2,y+h/2,z+d/2);g.add(o);return o}function line(g,a,b,h,m,y=0,t=.23){let dx=b[0]-a[0],dz=b[1]-a[1],o=box(g,0,0,y,Math.hypot(dx,dz),t,h,m);o.position.x=(a[0]+b[0])/2;o.position.z=(a[1]+b[1])/2;o.rotation.y=-Math.atan2(dz,dx);return o}const pts=[[0,0],[-6.00084,42.00351],[-47.00281,7.00170],[-36.00088,-9.00123]];let shape=new T.Shape();pts.forEach((p,i)=>i?shape.lineTo(p[0],-p[1]):shape.moveTo(p[0],-p[1]));shape.closePath();let land=new T.Mesh(new T.ShapeGeometry(shape),grass);land.rotation.x=-Math.PI/2;land.position.y=-.025;scene.add(land);const soilBase=box(scene,-75,-30,-.23,100,100,.2,earth);// Corner B is the south-eastern (bottom-right on survey) vertex.
const B=pts[1], A=pts[0], C=pts[2], D=pts[3];
const unit=(a,b)=>{let d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/d,(b[1]-a[1])/d]};
const u=unit(D,C),v=unit(D,A);const P=(x,z)=>[D[0]+u[0]*x+v[0]*z,D[1]+u[1]*x+v[1]*z];
const sitePoint = (along,inward) => [
  D[0]+v[0]*along-v[1]*inward,
  D[1]+v[1]*along+v[0]*inward,
];
const parkingBay = {x:11.7,z:.9,length:5,width:2.6,count:3};
const metres = value=>`${value.toFixed(2)} m`;
function wallInfo(title,length,height,thickness,blockArea=length*height,sectionNote='') {
  const thicknessMM = Math.round(thickness*1000);
  const blocks = Math.ceil(Math.max(0,blockArea)/.08-1e-9);
  return {
    title,
    isWall:true,
    detail:`${metres(length)} long · ${metres(height)} high · ${thicknessMM} mm thick`,
    quantity:`Approx. ${blocks.toLocaleString('en')} blocks`,
    material:`Masonry blocks · 400 × 200 mm nominal face module · ${thicknessMM} mm modeled wall`,
    basis:sectionNote || 'Based on modeled masonry area. Excludes waste.',
  };
}
function concreteVolume(volume) {
  return `Approx. ${volume.toFixed(volume<.1?3:2)} m³ concrete`;
}
function concretePart(title,mesh,basis='Gross modeled volume. Excludes waste and reinforcement.') {
  return {
    title,
    detail:()=>partSize(mesh),
    quantity:()=>{
      const {width,depth,height} = mesh.geometry.parameters;
      const {x,y,z} = mesh.scale;
      return concreteVolume(Math.abs(width*depth*height*x*y*z));
    },
    material:()=>{
      const height = Math.round(mesh.geometry.parameters.height*Math.abs(mesh.scale.y)*1000);
      return `Concrete · ${height} mm modeled thickness or depth`;
    },
    basis,
  };
}
const L=6.375,W=3.96;const gateStart=5.5,gateWidth=4;const cd=unit(C,D);const G=d=>[C[0]+cd[0]*d,C[1]+cd[1]*d];
const perimeterFence = new T.Group();
scene.add(perimeterFence);
line(perimeterFence,A,B,2.1,fence);
line(perimeterFence,B,C,2.1,fence);
line(perimeterFence,C,G(gateStart),2.1,fence);
line(perimeterFence,G(gateStart+gateWidth),G(11),2.1,fence);
line(perimeterFence,G(12.2),P(L,0),2.1,fence);
line(perimeterFence,P(0,W),A,2.1,fence);
const sharedGatehouseWalls = new T.Group();
scene.add(sharedGatehouseWalls);
line(sharedGatehouseWalls,D,P(L,0),2.1,fence);
line(sharedGatehouseWalls,D,P(0,W),2.1,fence);
// Two existing fence segments form the exterior walls. Add only their upper extensions.
const guard=new T.Group();guard.userData.inspect={title:'Gatehouse',detail:'6.38 m × 3.96 m guard office and storage block'};scene.add(guard);const guardRoof=new T.Group();guard.add(guardRoof);
function poly(g,points,y,m){let sh=new T.Shape();points.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));sh.closePath();let mesh=new T.Mesh(new T.ShapeGeometry(sh),m);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;g.add(mesh);return mesh;}
poly(guard,[P(0,0),P(L,0),P(L,W),P(0,W)],.045,slab);
line(guard,P(0,0),P(L,0),.6,fence,2.1);line(guard,P(0,0),P(0,W),.6,fence,2.1);
line(guard,P(L,0),P(L,W),2.7,fence); // new end wall
function guardFront(a,b,h=2.7,y=0){line(guard,P(a,W),P(b,W),h,fence,y)}
// Office nearest the gate, storage towards D. Dimensions along skew survey axes.
guardFront(0,.35);guardFront(1.55,2.65);guardFront(3.55,3.85);guardFront(5.35,L);guardFront(.35,1.55,.6,2.1);guardFront(2.65,3.55,.6,2.1);guardFront(3.85,5.35,.9,0);guardFront(3.85,5.35,.6,2.1);line(guard,P(2.53,0),P(2.53,W),2.7,fence,0,.115);
const fenceEdges = [
  ['A–B',A,B],['B–C',B,C],['C–D',C,D],['C–D',C,D],['C–D',C,D],['D–A',D,A],
  ['C–D',C,D],['D–A',D,A],
];
[...perimeterFence.children,...sharedGatehouseWalls.children].forEach((mesh,index)=>{
  const [edge,a,b] = fenceEdges[index];
  const {width,height,depth} = mesh.geometry.parameters;
  const boundary = Math.hypot(b[0]-a[0],b[1]-a[1]);
  const info = wallInfo(`Fence ${edge}`,boundary,height,depth,width*height,'Estimate is for this solid fence section. Excludes waste.');
  if (Math.abs(width-boundary)>.02) info.detail += ` · This section ${metres(width)}`;
  mesh.userData.inspect = info;
});
// Staggered block courses follow each existing fence and gatehouse wall segment.
const siteBlockGeometry = new T.BoxGeometry(1,1,1);
const siteBlockMaterial = mat(0x9a9890);
const siteBlockTransform = new T.Object3D();
for (const wallMesh of [...perimeterFence.children,...sharedGatehouseWalls.children,...guard.children]) {
  if (wallMesh.material!==fence) continue;
  const {width,height,depth} = wallMesh.geometry.parameters;
  wallMesh.userData.inspect ??= wallInfo('Gatehouse block wall',width,height,depth);
  const blocks = [];
  for (let row=0;row<Math.ceil(height/.2);row++) {
    const base = row*.2;
    const blockHeight = Math.min(.19,height-base);
    for (let start=-(row%2)*.2;start<width;start+=.4) {
      const left = Math.max(0,start);
      const right = Math.min(width,start+.39);
      if (right-left>.012) blocks.push([left,right,base,blockHeight]);
    }
  }
  const courses = new T.InstancedMesh(siteBlockGeometry,siteBlockMaterial,blocks.length);
  blocks.forEach(([left,right,base,blockHeight],index)=>{
    siteBlockTransform.position.set((left+right-width)/2,base+(blockHeight-height)/2,0);
    siteBlockTransform.scale.set(right-left,blockHeight,depth+.012);
    siteBlockTransform.updateMatrix();
    courses.setMatrixAt(index,siteBlockTransform.matrix);
    courses.setColorAt(index,new T.Color().setScalar(.87+((index*13)%16)/100));
  });
  wallMesh.add(courses);
}
// Roof plane slopes toward compound; no overhang beyond surveyed boundary.
const corners=[P(0,0),P(L,0),P(L,W+.12),P(0,W+.12)];const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap((p,i)=>[p[0],i<2?3.12:2.75,p[1]]),3));rg.setIndex([0,1,2,0,2,3]);rg.computeVertexNormals();const rm=roofmat.clone();rm.side=T.DoubleSide;guardRoof.add(new T.Mesh(rg,rm));
// Continuous forecourt, clipped to surveyed boundary in building-local coordinates.
const entry=G(gateStart+gateWidth/2);const court=new T.Group();scene.add(court);
const sandCanvas=document.createElement('canvas');sandCanvas.width=sandCanvas.height=256;const pc=sandCanvas.getContext('2d');pc.fillStyle='#c4a477';pc.fillRect(0,0,256,256);let seed=42;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}for(let i=0;i<19000;i++){let v=rnd();pc.fillStyle=v<.45?'rgba(112,83,48,.13)':v<.8?'rgba(244,218,169,.24)':'rgba(166,128,79,.18)';pc.fillRect(rnd()*256,rnd()*256,1+rnd()*2,1+rnd()*2);}const tex=new T.CanvasTexture(sandCanvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;const courtMat=new T.MeshStandardMaterial({map:tex,roughness:1});
const grassRise = .10;
const sandLevel = .035;
const verandaRiser = .15;
const verandaFloorLevel = sandLevel + 2*verandaRiser;
const hostelLift = verandaFloorLevel - .02; // Existing veranda slab top is local +.02 m.
// Subtract a convex cutout from each piece of turf, keeping the outside strips.
function subtractSiteCut(subject,cut) {
  let remainder = subject;
  const outside = [];
  const area = cut.reduce((sum,[x,z],i)=>{
    const [nx,nz] = cut[(i+1)%cut.length];
    return sum+x*nz-z*nx;
  },0);
  const sign = Math.sign(area);
  const sides = cut.map(([x,z],i)=>{
    const [nx,nz] = cut[(i+1)%cut.length];
    return ([px,pz])=>sign*((nx-x)*(pz-z)-(nz-z)*(px-x));
  });
  function trim(polygon,distance) {
    const next = [];
    for (let i=0;i<polygon.length;i++) {
      const a = polygon[i], b = polygon[(i+1)%polygon.length];
      const da = distance(a), db = distance(b);
      if (da>=0) next.push(a);
      if ((da>=0)!==(db>=0)) {
        const t=da/(da-db);
        next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
    }
    return next;
  }
  for (const side of sides) {
    const piece = trim(remainder,point=>-side(point));
    if (piece.length>=3) outside.push(piece);
    remainder = trim(remainder,side);
    if (remainder.length<3) break;
  }
  return outside;
}
function plotRectangle(transform,x,z,w,d) {
  return [[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([a,b])=>transform(a,b));
}
function rebuildCourt() {
  for (const child of court.children) child.geometry.dispose();
  court.clear();
  building.updateMatrixWorld(true);
  const localToPlot = (x,z) => {
    const point = building.localToWorld(new T.Vector3(x,0,z));
    return [point.x,point.z];
  };

  // The forecourt is rectangular in survey coordinates. A straight gate throat
  // joins one edge, so the entire sand surface has a single continuous outline.
  const apron = {left:10.8,right:22.563,near:.55,far:16.56+(extensionActive?extensionBay:0)};
  const toSite = ([x,z]) => [
    (x-D[0])*v[0]+(z-D[1])*v[1],
    -(x-D[0])*v[1]+(z-D[1])*v[0],
  ];
  const mouth = [toSite(G(gateStart+.2)),toSite(G(gateStart+gateWidth-.2))]
    .sort((a,b)=>a[1]-b[1]);
  // Run both edges parallel to D–A, the hostel's long axis.
  const joint = mouth.map(([,z])=>[apron.left,z]);
  const outline = [
    [apron.left,apron.near],[apron.right,apron.near],
    [apron.right,apron.far],[apron.left,apron.far],
    joint[1],mouth[1],mouth[0],joint[0],
  ].map(([x,z])=>sitePoint(x,z));
  const surface = poly(court,outline,sandLevel,courtMat);
  const uv = surface.geometry.attributes.uv;
  const pos = surface.geometry.attributes.position;
  for (let i=0;i<uv.count;i++) uv.setXY(i,pos.getX(i)/1.6,pos.getY(i)/1.6);
  uv.needsUpdate = true;
  surface.receiveShadow = true;

  // Cut the raised lawn with two convex pieces that share the apron entrance.
  const turfCuts = [
    plotRectangle(sitePoint,apron.left,apron.near,apron.right-apron.left,apron.far-apron.near),
    [mouth[0],joint[0],joint[1],mouth[1]].map(([x,z])=>sitePoint(x,z)),
    plotRectangle(P,0,0,L,W),
    plotRectangle(localToPlot,-2.537,0,8.615,4.77),
    plotRectangle(localToPlot,0,4.77,6.075,9.69),
    plotRectangle((x,z)=>localToPlot(x,z+extensionShift),6.075,6.655,3.848,7.805),
  ];
  if (extensionActive) turfCuts.push(plotRectangle(localToPlot,0,end,6.075,extensionBay));
  let turf = [pts];
  for (const cut of turfCuts) turf=turf.flatMap(piece=>subtractSiteCut(piece,cut));
  const turfShapes = turf.map(piece=>{
    const shape = new T.Shape();
    piece.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
    return shape;
  });
  land.geometry.dispose();
  land.geometry = new T.ShapeGeometry(turfShapes);
  land.position.y = sandLevel+grassRise;
  const [labelX,labelZ] = sitePoint(17.1,11);
  sandLabel.position.set(labelX,.25,labelZ);
}
const building=new T.Group();building.position.set(-18,0,12);scene.add(building);const ground=new T.Group(),upper=new T.Group(),roofs=new T.Group();building.add(ground,upper,roofs);upper.position.y=3.2;
// Plan axes follow PDF page 11: lounge above bedroom wing, service wing on right.
const masonry=new T.MeshStandardMaterial({color:0x96958d,roughness:1});const mortar=mat(0xc4bdb0);const timber=mat(0xb28a59);const blockGroups=[],finishGroups=[],frameGroups=[],sheetGroups=[];const wallDetails=[];const blockGeo=new T.BoxGeometry(1,1,1);function wall(g,x,z,w,d,h=2.7,base=0,info){const along=w>=d,L=along?w:d,th=along?d:w;const raw=new T.Group(),finish=new T.Group();raw.userData.inspect=finish.userData.inspect=info??wallInfo('Block wall',L,h,th);g.add(raw,finish);raw.position.y=finish.position.y=base;blockGroups.push(raw);finishGroups.push(finish);box(raw,x+.002,z+.002,0,Math.max(.001,w-.004),Math.max(.001,d-.004),h,mortar);box(finish,x,z,0,w,d,h,white);let pieces=[];for(let row=0;row<14;row++){let y=row*.2,hh=Math.min(.19,h-y);if(hh<=0)continue;for(let k=-(row%2)*.2;k<L;k+=.4){let a=Math.max(0,k),b=Math.min(L,k+.39);if(b-a>.012)pieces.push([a,b,y,hh]);}}const inst=new T.InstancedMesh(blockGeo,masonry,pieces.length);let obj=new T.Object3D();pieces.forEach(([a,b,y,hh],i)=>{obj.position.set(x+(along?(a+b)/2:w/2),y+hh/2,z+(along?d/2:(a+b)/2));obj.scale.set(along?b-a:th+.012,hh,along?th+.012:b-a);obj.updateMatrix();inst.setMatrixAt(i,obj.matrix);inst.setColorAt(i,new T.Color().setScalar(.86+((i*37)%19)/100));});raw.add(inst);if((g===ground||g.parent===ground)&&h===2.7&&base===0){const cap=box(g,x,z,2.7,w,d,.2,mortar);cap.userData.inspect=raw.userData.inspect;wallDetails.push(cap);}finish.visible=false;}function seg(g,x,z,len,along,opening,ow=.9){let t=.23;if(opening===undefined){wall(g,x,z,along?len:t,along?t:len);return}if(opening>0)wall(g,x,z,along?opening:t,along?t:opening);let rem=len-opening-ow;if(rem>0)wall(g,x+(along?opening+ow:0),z+(along?0:opening+ow),along?rem:t,along?t:rem);wallDetails.push(box(g,x+(along?opening:0),z+(along?0:opening),2.1,along?ow:t,along?t:ow,.6))}// Coordinates in metres: traced from sheets 11 and 13, bedroom wing origin (0,4.77).
const Z=4.77, end=Z+9.69, sx=4.845, sz=Z+3.5, run=17*.28, sw=1, rise=3.2/18;
const openingTargets = [];
const openingTargetMaterial = new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
function openingWall(g,x,z,len,along,holes=[],th=.23) {
  const top = 2.7;
  const removedArea = holes.reduce((area,[a,b,lo,hi])=>{
    const width = Math.max(0,Math.min(len,b)-Math.max(0,a));
    const lintelTop = Math.min(top,hi+.2);
    return area+width*Math.max(0,lintelTop-lo);
  },0);
  const info = wallInfo('Block wall',len,top,th,len*top-removedArea,
    'Openings and modeled concrete lintels deducted. Excludes waste.');
  function panel(start,width,height=top,base=0) {
    wall(g,x+(along?start:0),z+(along?0:start),along?width:th,along?th:width,height,base,info);
  }
  let cursor = 0;
  for (const [a,b,lo,hi] of holes.sort((a,b)=>a[0]-b[0])) {
    if (a>cursor) panel(cursor,a-cursor);
    if (lo>0) panel(a,b-a,lo);
    if (hi<top) {
      const lintelHeight = Math.min(.2,top-hi);
      const lintel = box(g,x+(along?a:0),z+(along?0:a),hi,along?b-a:th,along?th:b-a,lintelHeight,slab);
      lintel.userData.inspect = concretePart('Concrete lintel',lintel);
      wallDetails.push(lintel);
      if (hi+lintelHeight<top) panel(a,b-a,top-hi-lintelHeight,hi+lintelHeight);
    }
    const target = new T.Mesh(new T.PlaneGeometry(b-a,hi-lo),openingTargetMaterial);
    target.position.set(x+(along?(a+b)/2:th/2),(lo+hi)/2,z+(along?th/2:(a+b)/2));
    target.rotation.y = along?0:Math.PI/2;
    target.userData.inspect = {
      title:lo>0?'Window opening':'Door opening',
      detail:`${metres(b-a)} wide · ${metres(hi-lo)} high${lo>0?` · Sill ${metres(lo)} above floor`:''}`,
    };
    target.userData.openingTarget = true;
    target.userData.noCastShadow = true;
    g.add(target);
    openingTargets.push(target);
    cursor = b;
  }
  if (cursor<len) panel(cursor,len-cursor);
}
function door(g,x,z,along,w=.9){}
function windowWall(g,x,z,len,along,holes){openingWall(g,x,z,len,along,holes);}
const groundService = new T.Group(), upperService = new T.Group();
ground.add(groundService);
upper.add(upperService);
const upperCorridorFloor = new T.Group();
upper.add(upperCorridorFloor);
const corridorLeadingSlab = box(upperCorridorFloor,sx,0,-.15,6.075-sx,1,.15,slab);
const corridorTrailingSlab = box(upperCorridorFloor,sx,0,-.15,6.075-sx,1,.15,slab);
function sizeCorridorSlab(mesh,start,stop) {
  mesh.visible = stop>start;
  mesh.position.z = (start+stop)/2;
  mesh.scale.z = Math.max(.001,stop-start);
}
function fitStairOpening(shift,wingEnd) {
  sizeCorridorSlab(corridorLeadingSlab,Z,Math.min(wingEnd,sz+shift));
  sizeCorridorSlab(corridorTrailingSlab,sz+shift+run,wingEnd);
}
fitStairOpening(0,end);
function plan(g,isUpper,extra=0){
const wingEnd=end+extra,wingLength=wingEnd-Z;
const service=Z+(isUpper?4.885:1.885)+extra;
if(isUpper) {
  box(g,0,Z,-.15,sx,wingLength,.15,slab);
  box(g,sx+sw,Z,-.15,6.075-sx-sw,wingLength,.15,slab);
} else box(g,0,Z,-.08,6.075,wingLength,.1,slab);
const windows = [[1.228,2.228,1.1,2.1],[4.343,5.343,1.1,2.1],[7.458,8.458,1.1,2.1]];
if (extra) windows.push([10.573,11.573,1.1,2.1]);
windowWall(g,0,Z,wingLength,false,windows);
if(isUpper)wall(g,0,Z,6.075,.23);else wall(g,0,Z,3.845,.23);
windowWall(g,0,wingEnd-.23,6.075,true,[[4.345,5.345,1.1,2.1]]);
windowWall(g,6.075,Z,service-Z,false,isUpper?[[3.636,4.636,1.1,2.1]]:[]);
const roomCount=extra?4:3;
for(let i=0;i<roomCount;i++){let z=Z+.23+i*3.115;if(i<roomCount-1)wall(g,.23,z+3,3.5,.115);openingWall(g,3.73,z,3,false,[[1.05,1.95,0,2.1]],.115);door(g,2.83,z+1.05,true);}
}
function servicePlan(g,isUpper) {
const service=Z+(isUpper?4.885:1.885);
box(g,6.075,service,isUpper?-.15:-.08,3.848,end-service,isUpper?.15:.1,slab);
wall(g,6.075,end-.23,3.848,.23);
if(isUpper)wall(g,6.075,service,3.848,.23);else openingWall(g,6.075,service,3.848,true,[[1.368,2.868,.6,2.1]]);
let wh=[];if(isUpper){for(let i=0;i<4;i++){let q=end-service-4.573+.43+i*1.115;wh.push([q,q+.6,1.5,2.1]);}}else{wh.push([1.05,1.95,0,2.1]);let start=service+.23+2.77+.23;for(let i=0;i<4;i++){let q=start-service+i*1.115+.2;wh.push([q,q+.6,1.5,2.1]);}}openingWall(g,9.693,service,end-service,false,wh);
// Ground sheet 11: laundry is sole internal access to washrooms.
if(isUpper){openingWall(g,6.075,service,end-service,false,[[end-service-1.13,end-service-.23,0,2.1]]);let wash=service+.23,usable=end-.23-wash;for(let i=1;i<4;i++)wall(g,7.575,wash+i*usable/4,2.118,.115);}else{
openingWall(g,6.075,service,end-service,false,[[.23,1.13,0,2.1]]);
const split=service+.23+2.77, wash=split+.23, cx=6.305+1.27;
openingWall(g,6.305,split,3.388,true,[[0,.9,0,2.1]]);
for(let i=1;i<4;i++)wall(g,cx,wash+i*1.0+(i-1)*.115,9.693-cx,.115);
// Cubicles open directly to shared passage; short masonry jambs, no door leaves.
for(let i=0;i<4;i++){let zz=wash+i*1.115;wall(g,cx,zz,.115,.1);box(g,cx,zz+.1,2.1,.115,.9,.2,slab);}
}

}
const extensionBay = 3.115;
let extensionActive = false;
let extensionShift = 0;
const baselineGround = new T.Group(), baselineUpper = new T.Group();
const extensionGround = new T.Group(), extensionUpper = new T.Group();
ground.add(baselineGround,extensionGround);
upper.add(baselineUpper,extensionUpper);
servicePlan(groundService,false);
servicePlan(upperService,true);
plan(baselineGround,false);
plan(baselineUpper,true);
plan(extensionGround,false,extensionBay);
plan(extensionUpper,true,extensionBay);
box(extensionGround,0,end,-hostelLift,6.075,extensionBay,hostelLift-.08,slab);
extensionGround.visible = extensionUpper.visible = false;
// Lounge and veranda: sheet 11, 7.155 x 4.54 clear lounge.
const loungeFrontX = -1.537;
const loungeDoorStart = .23;
const loungeDoorWidth = 1.5;
const loungeDoorCenter = loungeDoorStart + loungeDoorWidth / 2;
// Two 150 mm rises: from the low apron to the tread, then to the veranda slab.
const entryTread = box(ground,-2.887,loungeDoorCenter-.8,sandLevel-hostelLift,.35,1.6,verandaRiser,slab);
entryTread.userData.inspect = {title:'Veranda steps',detail:'Two 150 mm modeled rises from Open Space to the veranda'};
for (const [x,z,w,d] of [[-2.537,0,8.615,4.77],[0,4.77,6.075,9.69]]) {
  box(ground,x,z,-hostelLift,w,d,hostelLift-.08,slab);
}
box(groundService,6.075,6.655,-hostelLift,3.848,7.805,hostelLift-.08,slab);
const loungeDoorHeight = 2.1; // Viewer height pending elevation confirmation.
box(ground,-2.537,0,-.08,8.615,4.77,.1,slab);
// Sheet 11: the sink window is on the end wall. Enter from the veranda.
windowWall(ground,loungeFrontX,0,7.615,true,[[6.385,7.385,1.1,2.1]]);
windowWall(ground,loungeFrontX,0,4.77,false,[
  [loungeDoorStart,loungeDoorStart+loungeDoorWidth,0,loungeDoorHeight],
  [2.498,3.998,.6,2.1],
]);
windowWall(ground,5.848,0,4.77,false,[[.3,1.3,1.1,2.1],[3.4,4.4,1.1,2.1]]);
wall(ground,-1.537,4.54,6.48,.23);
const entrance = new T.Group();
entrance.position.set(loungeFrontX+.115,0,loungeDoorStart);
entrance.userData.inspect = {
  title:'Lounge entrance',
  detail:'1,500 mm double door from the veranda · Sheet 11',
};
ground.add(entrance);
const entranceFrame = mat(0x343a3b);
const jamb = .045;
box(entrance,-.07,0,0,.14,jamb,loungeDoorHeight,entranceFrame);
box(entrance,-.07,loungeDoorWidth-jamb,0,.14,jamb,loungeDoorHeight,entranceFrame);
box(entrance,-.07,0,loungeDoorHeight-.07,.14,loungeDoorWidth,.07,entranceFrame);
const entranceLeafWidth = (loungeDoorWidth-2*jamb)/2-.01;
for (const side of [1,-1]) {
  const hinge = new T.Group();
  hinge.position.set(0,0,side===1?jamb:loungeDoorWidth-jamb);
  hinge.rotation.y = side*Math.PI*.45;
  entrance.add(hinge);
  const edge = side===1?0:-entranceLeafWidth;
  box(hinge,-.025,edge,.04,.05,entranceLeafWidth,loungeDoorHeight-.13,entranceFrame);
  box(hinge,-.031,edge+.10,.40,.012,entranceLeafWidth-.20,1.32,glass);
}
// Stair rises toward rear landing; 18 risers, 17 goings. 3.2 m provisional rise reconciles slab level.
const stairTreads = [];
const groundStair = new T.Group(), upperStair = new T.Group();
groundStair.userData.inspect = upperStair.userData.inspect = {
  title:'Staircase',
  detail:`${metres(sw)} wide · ${metres(run)} run · ${Math.round(run/.28)} modeled treads`,
  quantity:concreteVolume(sw*(Math.hypot(run,3.2)*.15+run*rise/2)),
  material:'Concrete stair flight · 150 mm waist assumed',
  basis:'Inclined waist plus step fill. Excludes landings, waste, and reinforcement.',
};
ground.add(groundStair);
upper.add(upperStair);
for(let i=0;i<17;i++)stairTreads.push(box(groundStair,sx,sz+i*.28,Math.max(0,(i+1)*rise-.23),sw,.28,Math.min(.23,(i+1)*rise),slab));
const rail=mat(0x555e60);function rod(g,a,b,r=.025,material=rail){let p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);let m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),material);m.position.copy(p.add(q).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(m);}
rod(groundStair,[sx, rise+.95,sz],[sx,3.2+.95,sz+run]);for(let i=0;i<=17;i+=2)rod(groundStair,[sx,(i+1)*rise,sz+i*.28],[sx,(i+1)*rise+.95,sz+i*.28]);rod(upperStair,[sx,1,sz],[sx,1,sz+run]);for(let i=0;i<=8;i++)rod(upperStair,[sx,0,sz+i*run/8],[sx,1,sz+i*run/8]);rod(upperStair,[sx,1,sz],[sx+sw,1,sz]);
const structure = new T.Group(), longerStructure = new T.Group();
ground.add(structure,longerStructure);
function wingOutline(extra=0) {
  return [[6.075,Z+4.885+extra],[6.075,Z],[0,Z],[0,end+extra],[6.075,end+extra]];
}
const serviceOutline = [[6.075,Z+4.885],[9.923,Z+4.885],[9.923,end],[6.075,end]];
for (let i=1;i<serviceOutline.length;i++) line(groundService,serviceOutline[i-1],serviceOutline[i],.15,slab,2.9,.23);
for (const [group,extra] of [[structure,0],[longerStructure,extensionBay]]) {
  const outline = wingOutline(extra);
  for (let i=1;i<outline.length;i++) line(group,outline[i-1],outline[i],.15,slab,2.9,.23);
}
longerStructure.visible = false;
function beam(g,a,b,width=.075,depth=.15){let v=new T.Vector3(...a),q=new T.Vector3(...b),delta=q.clone().sub(v);let mesh=new T.Mesh(new T.BoxGeometry(width,delta.length(),depth),timber);mesh.position.copy(v.add(q).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());g.add(mesh)}function roofAssembly(x,z,w,d,y,rise,parent=roofs){let frame=new T.Group(),sheet=new T.Group();parent.add(frame,sheet);frameGroups.push(frame);sheetGroups.push(sheet);const n=Math.ceil(d/.7);for(let i=0;i<=n;i++){let zz=z+d*i/n;beam(frame,[x,y,zz],[x+w/2,y+rise,zz]);beam(frame,[x+w/2,y+rise,zz],[x+w,y,zz]);beam(frame,[x,y,zz],[x+w,y,zz],.075,.1);beam(frame,[x+w/2,y,zz],[x+w/2,y+rise,zz],.05,.075);}for(let side=0;side<2;side++){let start=side?x+w/2:x,sign=side?-1:1;for(let j=0;j<=4;j++){let xx=start+w/2*j/4,yy=y+(side?rise*(1-j/4):rise*j/4);beam(frame,[xx,yy,z],[xx,yy,z+d],.05,.075);}let slope=Math.hypot(w/2,rise);let panel=new T.Mesh(new T.BoxGeometry(slope,.035,d),roofmat);panel.position.set(start+w/4,y+rise/2+.08,z+d/2);panel.rotation.z=sign*Math.atan2(rise,w/2);sheet.add(panel);for(let k=0;k<=Math.ceil(d/.18);k++){let zz=z+Math.min(d,k*.18);let rib=new T.Mesh(new T.BoxGeometry(slope,.035,.035),roofmat);rib.position.set(start+w/4,y+rise/2+.105,zz);rib.rotation.z=panel.rotation.z;sheet.add(rib);}}}
roofAssembly(-1.65,-.1,7.85,4.98,2.9,.45);
const serviceRoof = new T.Group();
roofs.add(serviceRoof);
roofAssembly(6.075,9.55,3.95,5.02,6,.35,serviceRoof);
// Lower roof over the single-storey laundry projection.
roofAssembly(6.075,6.55,3.95,3.105,3.05,.25,serviceRoof);
for (let i=1;i<serviceOutline.length;i++) line(serviceRoof,serviceOutline[i-1],serviceOutline[i],.99,slab,6);
const baseWingRoof = new T.Group(), extendedWingRoof = new T.Group();
roofs.add(baseWingRoof,extendedWingRoof);
for (const [group,extra] of [[baseWingRoof,0],[extendedWingRoof,extensionBay]]) {
  roofAssembly(-.1,4.67,6.28,9.9+extra,6,.55,group);
  const outline = wingOutline(extra);
  for (let i=1;i<outline.length;i++) line(group,outline[i-1],outline[i],.99,slab,6);
}
extendedWingRoof.visible = false;
// Site context: schematic only, derived from rotated satellite screenshot.
const context=new T.Group();scene.add(context);const asphalt=mat(0x676b6b),dirt=mat(0x967752);
box(context,-105,-110,-.28,210,220,.04,earth);
const s125Start = [37,-100], s125End = [44,105], s125Width = 7;
const s125Direction = unit(s125Start,s125End);
const s125X = z=>s125Start[0]+(z-s125Start[1])*s125Direction[0]/s125Direction[1];
line(context,s125Start,s125End,.04,asphalt,-.015,s125Width);
for(let z=-95;z<100;z+=8)line(context,[s125X(z),z],[s125X(z+3),z+3],.01,white,.03,.12);
const pamandaRoadPoints = [[s125X(-55),-55],[-12,-55],[-40,-30],[-39,-13],[-51,6],[-56,30],[-39,65],[10,75],[s125X(70),70]];
// Reference alignment from the map screenshots. Keep the road outside the lease.
const cbDirection = unit(C,B);
const cbOffset = ([x,z])=>[x-cbDirection[1]*3.7,z+cbDirection[0]*3.7];
const s125JunctionZ = 53;
const cbRoadPoints = [[-53,12.5],cbOffset(C),cbOffset(B),[1,48],[15,51],[28,52],[s125X(s125JunctionZ),s125JunctionZ]];

function roundRoadBends(points,radius) {
  const curve = [points[0]];
  for (let i=1;i<points.length-1;i++) {
    const [a,b,c] = points.slice(i-1,i+2).map(point=>new T.Vector2(...point));
    const trim = Math.min(radius,a.distanceTo(b)*.4,b.distanceTo(c)*.4);
    const start = b.clone().lerp(a,trim/a.distanceTo(b));
    const stop = b.clone().lerp(c,trim/b.distanceTo(c));
    curve.push(...new T.QuadraticBezierCurve(start,b,stop).getPoints(10).map(point=>point.toArray()));
  }
  curve.push(points.at(-1));
  return curve;
}
function ribbonEdge(points,offset) {
  return points.map(([x,z],index)=>{
    const before = unit(points[Math.max(0,index-1)],points[Math.max(1,index)]);
    const after = unit(points[Math.min(index,points.length-2)],points[Math.min(index+1,points.length-1)]);
    const bisector = new T.Vector2(-before[1]-after[1],before[0]+after[0]).normalize();
    const distance = offset / bisector.dot(new T.Vector2(-after[1],after[0]));
    return [x+bisector.x*distance,z+bisector.y*distance];
  });
}
function clipAtS125(outline) {
  // Positive distance is outside the asphalt on the hostel side.
  const clearance = ([x,z])=>(s125X(z)-x)*s125Direction[1]-s125Width/2;
  const clipped = [];
  for (let i=0;i<outline.length;i++) {
    const a = outline[i], b = outline[(i+1)%outline.length];
    const da = clearance(a), db = clearance(b);
    if (da>=0) clipped.push(a);
    if ((da>=0)!==(db>=0)) {
      const t = da/(da-db);
      clipped.push([T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t)]);
    }
  }
  return clipped;
}
function dirtRoad(points,width,title,detail) {
  const outline = [...ribbonEdge(points,-width/2),...ribbonEdge(points,width/2).reverse()];
  const surface = poly(context,clipAtS125(outline),.018,dirt);
  surface.receiveShadow = true;
  surface.userData.inspect = {title,detail};
  surface.userData.noCastShadow = true;
}
dirtRoad(roundRoadBends(pamandaRoadPoints,6),4.5,'Pamanda access road','Dirt road beside the Pamanda graveyard, joining S125.');
dirtRoad(cbRoadPoints,4.2,'C–B dirt road','Outside the C–B fence, connecting the Pamanda access road to S125. Alignment is approximate.');
// Two roadside tree landmarks, placed beside the track clear of the fence.
const roadsideLeaves = mat(0x52683d);
for (const [x,z,height,spread] of [[-8.5,49,4.8,3],[-3,50.2,3.1,1.75],[19,55.5,4.3,2.65]]) {
  const tree = new T.Group();
  tree.position.set(x,0,z);
  context.add(tree);
  const trunk = new T.Mesh(new T.CylinderGeometry(.15,.25,height*.63,8),wood);
  trunk.position.y = height*.315;
  tree.add(trunk);
  for (const [dx,dy,dz,scale] of [[0,0,0,1],[-.44,-.08,.24,.69],[.38,-.08,-.28,.65]]) {
    const crown = new T.Mesh(new T.IcosahedronGeometry(1,2),roadsideLeaves);
    crown.position.set(dx*spread,height+dy*spread,dz*spread);
    crown.scale.set(spread*scale,spread*scale*.7,spread*scale);
    tree.add(crown);
  }
}
const shopWall = mat(0xd4c2a5), shopFront = mat(0x57493d), shopRoof = mat(0x716d61);
for (const [x,z] of [[33,42],[30,57],[34,63]]) {
  box(context,x,z,0,4,4,2.45,shopWall);
  box(context,x-.18,z-.18,2.45,4.36,4.36,.2,shopRoof);
  box(context,x+3.99,z+.75,.15,.035,2.5,1.75,shopFront);
  box(context,x+3.85,z+.12,2.04,.95,3.76,.14,roofmat);
}
// Restore the original Pamanda tree stand outside the plot across the access road.
const pamanda = new T.Group();
pamanda.userData.inspect = {title:'Pamanda graveyard',detail:'Schematic woodland landmark outside the lease plot'};
context.add(pamanda);
const trunks = new T.InstancedMesh(new T.CylinderGeometry(.18,.25,3,7),wood,35);
const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0x476c42),35);
const treeTransform = new T.Object3D();
for (let i=0;i<35;i++) {
  const x = -62-(i%5)*4;
  const z = -8+Math.floor(i/5)*7;
  treeTransform.position.set(x,1.5,z);
  treeTransform.scale.setScalar(1);
  treeTransform.updateMatrix();
  trunks.setMatrixAt(i,treeTransform.matrix);
  treeTransform.position.y = 4;
  treeTransform.scale.setScalar(2.2+(i%3)*.4);
  treeTransform.updateMatrix();
  crowns.setMatrixAt(i,treeTransform.matrix);
  crowns.setColorAt(i,new T.Color().setScalar(.88+(i%5)*.055));
}
const scrub = new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0x63784b),28);
for (let i=0;i<scrub.count;i++) {
  const row = Math.floor(i/4);
  const x = -60-(i%4)*5.1-Math.sin(i*1.7)*.9;
  const z = -5+row*6.8+Math.cos(i*2.1)*1.3;
  treeTransform.position.set(x,.75,z);
  treeTransform.scale.set(1.45,.95,1.35);
  treeTransform.updateMatrix();
  scrub.setMatrixAt(i,treeTransform.matrix);
}
pamanda.add(trunks,crowns,scrub);
for(let i=0;i<12;i++){let x=6+(i%3)*10,z=-35+Math.floor(i/3)*19;box(context,x,z,0,5,7,2.7,white);box(context,x-.2,z-.2,2.7,5.4,7.4,.22,i%2?slab:roofmat)}
const labels=new T.Group();scene.add(labels);const labelItems=[];
function label(text,x,z,y=.25,corner=false){let cv=document.createElement('canvas');let c=cv.getContext('2d');c.font='600 44px sans-serif';cv.width=Math.ceil(c.measureText(text).width)+24;cv.height=64;c=cv.getContext('2d');c.font='600 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.8)';c.strokeText(text,cv.width/2,32);c.fillStyle='#26372d';c.fillText(text,cv.width/2,32);let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;let sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:true,depthWrite:false}));sp.position.set(x,y,z);sp.userData.inspect={title:text,detail:corner?'Survey corner marker':'3D location label'};labels.add(sp);labelItems.push({sp,ratio:cv.width/64,corner});return sp;}
for(const [i,p] of pts.entries()){let marker=new T.Mesh(new T.CylinderGeometry(.22,.22,.12,16),mat(0xd9b75b));marker.position.set(p[0],2.16,p[1]);labels.add(marker);label('ABCD'[i],p[0],p[1],2.65,true);}
label('S125',s125X(s125JunctionZ)+2,s125JunctionZ+6,.4);
label('Trading centre',31,61,3);label('Pamanda',-65,12,7.4);label('Main Gate',entry[0],entry[1],2.3);let pg=G(11.6);label('Small Gate',pg[0],pg[1],1.2);let sec=P(4.4,2),store=P(1.25,2);label('Gatehouse',(sec[0]+store[0])/2,(sec[1]+store[1])/2,3.2);label('Kapinga',-13,32);const sandLabel=label('Open Space',-20,8);const pamandaRoadLabel = label('Pamanda access road',-47,-3,.35);
const cbRoadLabel = label('C–B dirt road',-30,28.3,.35);document.getElementById('labels').setAttribute('aria-pressed','true');document.getElementById('labels').onclick=()=>{labels.visible=!labels.visible;document.getElementById('labels').textContent='Labels: '+(labels.visible?'on':'off');document.getElementById('labels').setAttribute('aria-pressed',String(labels.visible));};
const labelWorldPosition = new T.Vector3();
function updateLabels(){for(const item of labelItems){const {sp,ratio,corner,dimension}=item;let d=camera.position.distanceTo(sp.getWorldPosition(labelWorldPosition));let h=Math.min(dimension?6:sp.parent===labels?2.2:.38,Math.max(.12,d*2*Math.tan(Math.PI/6)*(dimension?19:corner?20:15)/innerHeight));sp.scale.set(h*ratio,h,1);sp.material.opacity=item.room?T.MathUtils.smoothstep(58-d,0,24):1;}}
// Concept placement measured from D along D–A and inward from that boundary.
const hostelSite = {along:25.1, inward:2.1};
const placementNote = document.createElement('small');
placementNote.textContent = 'Hostel siting is provisional. Boundary offsets require confirmation.';
document.getElementById('sitephase').parentElement.after(placementNote);
const planCenter = new T.Vector3(3.7,0,7.23);
const pivot = new T.Group();
pivot.position.set(
  D[0]+v[0]*(hostelSite.along+planCenter.x)-v[1]*(hostelSite.inward+planCenter.z),
  0,
  D[1]+v[1]*(hostelSite.along+planCenter.x)+v[0]*(hostelSite.inward+planCenter.z)
);
scene.add(pivot);
pivot.add(building);
// Reflect across the hostel's long axis to put the corridor end beside D–A.
// The local X axis still points from D toward A, so the veranda faces C–D.
building.scale.z = -1;
building.position.set(-planCenter.x,hostelLift,planCenter.z);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:240});sun.shadow.bias=-.0004;sun.target.position.set(-20,0,15);scene.add(sun.target);scene.traverse(o=>{if(o.isMesh){o.castShadow=!o.userData.noCastShadow;o.receiveShadow=true}});
let walking=false,night=false,fastWalk=false,keys={},yaw=0,pitch=0,drag=null,level=0,cameraTween=null;
const $=id=>document.getElementById(id);
const DEFAULT_CAM = new T.Vector3(-75,94,66);
const DEFAULT_TARGET = new T.Vector3(-41,0,12);
const normalOrbitLimit = T.MathUtils.degToRad(84);
const serviceOrbitLimit = T.MathUtils.degToRad(105);
const foundationOrbitLimit = T.MathUtils.degToRad(135);
orbit.maxPolarAngle = normalOrbitLimit;
orbit.addEventListener('change',()=>{
  // Panning shifts the orbit target as well as the camera. Keep both above grade
  // in regular views, including when the user pans before rotating.
  if (orbit.maxPolarAngle!==normalOrbitLimit) return;
  const lift = sandLevel+grassRise-orbit.target.y;
  if (lift<=0) return;
  orbit.target.y += lift;
  camera.position.y += lift;
});

function defaultCameraPosition() {
  const portraitFit = T.MathUtils.clamp(.74/camera.aspect,1,1.65);
  return DEFAULT_CAM.clone().sub(DEFAULT_TARGET).multiplyScalar(portraitFit).add(DEFAULT_TARGET);
}
function frameSite(points,portraitOverview=false) {
  const corners = points.map(([x,z])=>new T.Vector3(x,2.1,z));
  const target = new T.Box3().setFromPoints(corners).getCenter(new T.Vector3());
  const back = DEFAULT_CAM.clone().sub(DEFAULT_TARGET).normalize();
  if (portraitOverview) {
    // Turn the long axis of the site and road context into the tall part of the viewport.
    const portrait = new T.Vector3(-64,84,-16).normalize();
    const blend = 1-T.MathUtils.smoothstep(camera.aspect,.72,1.2);
    back.lerp(portrait,blend).normalize();
  }
  const right = new T.Vector3().crossVectors(camera.up,back).normalize();
  const up = new T.Vector3().crossVectors(back,right);
  const vertical = Math.tan(T.MathUtils.degToRad(camera.fov/2))*.72;
  const horizontal = Math.tan(T.MathUtils.degToRad(camera.fov/2))*.8*camera.aspect;
  const distance = Math.max(...corners.map(corner=>{
    const delta = corner.clone().sub(target);
    return delta.dot(back)+Math.max(Math.abs(delta.dot(right))/horizontal,Math.abs(delta.dot(up))/vertical);
  }));
  return {target,position:target.clone().addScaledVector(back,distance)};
}
camera.position.copy(defaultCameraPosition());
orbit.target.copy(DEFAULT_TARGET);
orbit.update();
function pressed(id,on){let el=$(id);if(el)el.setAttribute('aria-pressed',String(!!on));}
function stopWalking(){walking=false;orbit.enabled=true;$('move').style.display='none';pressed('walk',false);}
let siteOrbit = null;
function glideTo(position,target,duration=.45){stopWalking();cameraTween={fromPos:camera.position.clone(),toPos:position.clone(),fromTarget:orbit.target.clone(),toTarget:target.clone(),elapsed:0,duration};}
function orient(){pivot.rotation.y=(90-Number($('orientation').value))*Math.PI/180;rebuildCourt();}
function solar(){let h=Number($('time').value),r=Math.PI/180,lat=-14.2*r,d=Number($('season').value)*r,H=(h-12)*15*r;let east=-Math.cos(d)*Math.sin(H),north=Math.sin(d)*Math.cos(lat)-Math.cos(d)*Math.sin(lat)*Math.cos(H),up=Math.sin(lat)*Math.sin(d)+Math.cos(lat)*Math.cos(d)*Math.cos(H);let az=(Math.atan2(east,north)/r+360)%360;sun.position.set(-20+east*100,up*100,15-north*100);sun.intensity=up>0?2:0;ambient.intensity=up>0?1.3:.35;scene.background.set(up>0?0xdce4e8:0x152337);$('solar').textContent='Solar '+h.toFixed(2)+' h · elevation '+(Math.asin(up)/r).toFixed(1)+'° · azimuth '+az.toFixed(0)+'°';}
$('orientation').onchange=orient;$('season').onchange=solar;$('time').oninput=solar;orient();solar();
$('top').onclick=()=>glideTo(new T.Vector3(-20,125,15.01),new T.Vector3(-20,0,15));
function stage(){let v=$('stage').value;blockGroups.forEach(g=>g.visible=true);finishGroups.forEach(g=>g.visible=false);frameGroups.forEach(g=>g.visible=v!=='shell');sheetGroups.forEach(g=>g.visible=v==='finish');}
$('stage').onchange=stage;stage();
$('floor').onchange=()=>{ground.visible=$('floor').value!=='upper';upper.visible=$('floor').value!=='ground';roofs.visible=$('floor').value==='all';pressed('roof',roofs.visible)};
$('roof').onclick=()=>{roofs.visible=!roofs.visible;guardRoof.visible=roofs.visible;pressed('roof',roofs.visible)};pressed('roof',true);
$('night').onclick=()=>{night=!night;$('time').value=night?19:12;pressed('night',night);solar()};pressed('night',false);
$('walk').onclick=()=>{walking=!walking;cameraTween=null;orbit.enabled=!walking;$('move').style.display=walking?'block':'none';pressed('walk',walking);$('hint').textContent=walking?'WASD / arrows · drag to look · free movement (no collisions)':'Drag to orbit · pinch or scroll to zoom · tap object to inspect';if(walking){let start=building.localToWorld(new T.Vector3(loungeFrontX-3,1.65,loungeDoorCenter)),look=building.localToWorld(new T.Vector3(loungeFrontX+1,1.65,loungeDoorCenter));camera.position.copy(start);let dir=look.sub(start).normalize();yaw=Math.atan2(-dir.x,-dir.z);pitch=0}else glideTo(defaultCameraPosition(),DEFAULT_TARGET)};pressed('walk',false);
$('plan').onclick=()=>{let p=building.localToWorld(new T.Vector3(4,0,7));glideTo(p.clone().add(new T.Vector3(0,32,.01)),p)};
$('stairs').onclick=()=>{$('floor').value='ground';syncTabs();$('floor').onchange();let p=building.localToWorld(new T.Vector3(sx,1.5,sz+run/2));glideTo(p.clone().add(new T.Vector3(9,10,9)),p)};
$('reset').textContent='Reset view';
$('reset').onclick=()=>{setGhosted(false);study.visible=plumbing.visible=false;land.visible=soilBase.visible=court.visible=true;$('plmode').value='off';$('floor').value='all';syncTabs();$('floor').onchange();labels.visible=true;pressed('labels',true);night=false;$('time').value=12;pressed('night',false);solar();glideTo(defaultCameraPosition(),DEFAULT_TARGET)};
$('up').onclick=()=>{level=1-level;camera.position.y=1.65+level*3.2};
onkeydown=e=>keys[e.key.toLowerCase()]=true;onkeyup=e=>keys[e.key.toLowerCase()]=false;
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=false});
renderer.domElement.onpointerdown=e=>{if(walking){drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)}};
renderer.domElement.onpointermove=e=>{if(drag&&walking){yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY]}};
renderer.domElement.onpointerup=()=>drag=null;
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};
let clock=new T.Clock();
let firstRender = true;
renderer.setAnimationLoop(()=>{let dt=Math.min(clock.getDelta(),.05);if(cameraTween){cameraTween.elapsed+=dt;let t=Math.min(1,cameraTween.elapsed/cameraTween.duration),e=t*t*(3-2*t);camera.position.lerpVectors(cameraTween.fromPos,cameraTween.toPos,e);orbit.target.lerpVectors(cameraTween.fromTarget,cameraTween.toTarget,e);orbit.update();if(t===1)cameraTween=null}else if(siteOrbit){advanceSiteOrbit(dt)}if(walking){camera.rotation.set(pitch,yaw,0,'YXZ');let f=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),r=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),speed=fastWalk?7:3;if(keys.w||keys.arrowup)camera.position.addScaledVector(f,dt*speed);if(keys.s||keys.arrowdown)camera.position.addScaledVector(f,-dt*speed);if(keys.a||keys.arrowleft)camera.position.addScaledVector(r,-dt*speed);if(keys.d||keys.arrowright)camera.position.addScaledVector(r,dt*speed)}updateExtension(dt);exploreMode.update(dt);updateLabels();renderExtensionFrame();
  updateWallHint(dt);
  if (firstRender) {
    firstRender = false;
    interfaceControls.showGestureGuide();
  }
});

const study=new T.Group();building.add(study);study.visible=false;
const concreteMat=mat(0xaab5bf), footingMat=mat(0xb69b78);
const X=[.115,3.845,4.73,5.345,5.96,9.805], Q=[4.885,8.058,9.771,11.174,12.059,13.203,14.345];
const pt=(i,j)=>[X[i],Q[j]];
const segments=[[[ -1.537,0],[5.96,0]],[[ -1.537,0],[-1.537,Q[0]]],[[-1.537,Q[0]],pt(4,0)],[[5.96,0],[5.96,6.77]],[pt(0,0),pt(0,6)],[pt(1,0),pt(1,6)],[pt(2,0),pt(2,4)],[pt(0,1),pt(2,1)],[pt(0,3),pt(2,3)],[pt(0,6),pt(5,6)],[[5.96,6.77],[9.805,6.77]],[[9.805,6.77],pt(5,6)],[[5.96,6.77],pt(4,6)],[pt(4,2),pt(5,2)],[pt(4,4),pt(5,4)]];
const cols=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,3],[1,3],[2,3],[4,2],[5,2],[4,4],[5,4],[3,5],[0,6],[1,6],[4,6],[5,6]].map(([i,j])=>pt(i,j));
const perimeter=[[pt(0,0),pt(2,0)],[pt(2,0),pt(2,2)],[pt(2,2),pt(4,2)],[pt(4,2),pt(5,2)],[pt(5,2),pt(5,6)],[pt(5,6),pt(0,6)],[pt(0,6),pt(0,0)]];
const beams=[...perimeter,[pt(1,0),pt(1,6)],[pt(0,1),pt(2,1)],[pt(0,3),pt(2,3)],[pt(2,2),pt(2,6)],[pt(4,2),pt(4,6)]];
const items=[];function item(name,mix,note){let g=new T.Group();study.add(g);let o={name,mix,note,g,v:0};g.userData.inspect={title:name,detail:()=>o.v.toFixed(2)+' m³ gross concrete · '+Math.ceil(o.v*1.54*1440*1.05/o.mix/50)+' cement bags (50 kg). '+note};items.push(o);return o}function b(o,x,z,y,w,d,h,m=concreteMat){
  const part = box(o.g,x,z,y,w,d,h,m);
  part.userData.inspect = concretePart(o.name,part,o.note);
  o.v += w*d*h;
}
function l(o,a,c,y,w,h,m=concreteMat){
  const part = line(o.g,a,c,h,m,y,w);
  part.userData.inspect = concretePart(o.name,part,o.note);
  o.v += Math.hypot(c[0]-a[0],c[1]-a[1])*w*h;
}
let f=item('Strip footings',10,'Sheet 18 traced centre lines; 690 × 230 mm; gross intersections not deducted.');segments.forEach(([a,c])=>l(f,a,c,-1,.69,.23,footingMat));
let pads=item('Column bases B1/B2',4,'18 column positions traced; illustrative 1 × 1 × 0.30 m pads, B2 combined geometry unresolved; overlaps not deducted.');cols.forEach(([x,z])=>b(pads,x-.5,z-.5,-1,1,1,.3,footingMat));
let gs=item('Ground slab',4,'100 mm per detail; footprint from existing model, not certified.');b(gs,-2.537,0,-.1,8.615,4.77,.1);b(gs,0,Z,-.1,6.075,9.69,.1);b(gs,6.075,Z+1.885,-.1,3.848,7.805,.1);
let c1=item('Ground columns',4,'18 C1 positions; assumed 230 × 230 mm, 2.9 m height.');cols.forEach(([x,z])=>b(c1,x-.115,z-.115,0,.23,.23,2.9));
let rb=item('Ground ring beams',4,'Illustrative perimeter and internal runs, 230 × 200 mm at +2.1 m; openings not reconciled.');segments.forEach(([a,c])=>l(rb,a,c,2.1,.23,.2));
let sb=item('Suspended slab beams',4,'Sheet 20 grid interpretation; assumed 230 × 150 mm downstand.');beams.forEach(([a,c])=>l(sb,a,c,2.9,.23,.15));
let us=item('First-floor slab',4,'150 mm; sheet 20 outline approximation with stair opening.');b(us,0,Z,3.05,4.845,9.69,.15);b(us,4.845,Z,3.05,1.23,sz-Z,.15);b(us,5.845,sz,3.05,.23,run,.15);b(us,4.845,sz+run,3.05,1.23,end-sz-run,.15);b(us,6.075,Z+4.885,3.05,3.848,4.805,.15);
let st=item('Staircase',4,'18 risers provisional; assumed 150 mm waist; landing excluded.');let len=Math.hypot(run,3.2);let waist=box(st.g,sx,0,0,sw,len,.15,concreteMat);waist.position.set(sx+sw/2,1.6,sz+run/2);waist.rotation.x=-Math.atan2(3.2,run);st.v=sw*len*.15;for(let i=0;i<17;i++)b(st,sx,sz+i*.28,i*rise,sw,.28,rise/2);
let uc=item('Upper columns',4,'Illustrative continuation of C1 grid; assumed 230 × 230 mm × 2.7 m.');cols.filter(([x,z])=>!(x>X[2]&&z<Q[2])).forEach(([x,z])=>b(uc,x-.115,z-.115,3.2,.23,.23,2.7));
let ur=item('Roof ring beams',4,'Illustrative perimeter, assumed 230 × 200 mm at +5.3 m.');perimeter.forEach(([a,c])=>l(ur,a,c,5.3,.23,.2));
const sel=$('concrete');items.forEach((o,i)=>sel.add(new Option(o.name,i)));function budget(){let o=items[Number(sel.value)],bags=Math.ceil(o.v*1.54*1440*1.05/o.mix/50);$('budget').innerHTML='<b>'+o.name+'</b><br>'+o.v.toFixed(2)+' m³ gross concrete · '+bags+' bags (50 kg)<br>Mix '+(o.mix===10?'1:3:6':'1:1:2')+' · 5% allowance<br>Sand '+(o.v*1.54*1.05*(o.mix===10?3:1)/o.mix).toFixed(2)+' m³ · Stone '+(o.v*1.54*1.05*(o.mix===10?6:2)/o.mix).toFixed(2)+' m³<br>K'+(bags*Number($('price').value)).toLocaleString()+'<small>'+o.note+'</small>';if(study.visible)items.forEach((a,i)=>a.g.visible=i===Number(sel.value));}sel.onchange=budget;$('price').oninput=budget;budget();$('inspect').onclick=()=>{study.visible=true;plumbing.visible=false;setGhosted(true);budget();pressed('inspect',true);pressed('plview',false);let p=building.localToWorld(new T.Vector3(4,1,7));glideTo(p.clone().add(new T.Vector3(16,19,18)),p)};$('restore').onclick=()=>{study.visible=false;setGhosted(false);pressed('inspect',false);land.visible=soilBase.visible=court.visible=true;$('floor').value='all';syncTabs();$('floor').onchange()};


const plumbing=new T.Group(), kitchen=new T.Group();building.add(plumbing);ground.add(kitchen);plumbing.visible=false;kitchen.visible=false;
const ghostMaterials=new Map(),ghostVisibility=new Map();
function setGhosted(on){for(const root of [ground,upper,roofs])root.traverse(o=>{if(!o.isMesh)return;if(on){if(!ghostMaterials.has(o)){ghostMaterials.set(o,o.material);ghostVisibility.set(o,o.visible)}let gm=o.material.clone();gm.transparent=true;gm.opacity=.14;gm.wireframe=true;gm.depthWrite=false;o.material=gm;o.visible=true}else if(ghostMaterials.has(o)){o.material.dispose();o.material=ghostMaterials.get(o);o.visible=ghostVisibility.get(o)}});if(!on){ghostMaterials.clear();ghostVisibility.clear()}}
const pgroups={};for(const k of ['grey','soil','below','storm','vent']){pgroups[k]=new T.Group();plumbing.add(pgroups[k]);}
const servicePipes = [];
const pm={grey:mat(0x258ec0),soil:mat(0x925331),below:mat(0x925331),storm:mat(0x39965a),vent:mat(0x9061b4)};
function pipe(k,points,d){const g=pgroups[k];for(let i=1;i<points.length;i++){let a=new T.Vector3(...points[i-1]),b=new T.Vector3(...points[i]),v=b.clone().sub(a);let m=new T.Mesh(new T.CylinderGeometry(d/2,d/2,v.length(),12),pm[k]);m.position.copy(a.add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.userData.inspect={title:k[0].toUpperCase()+k.slice(1)+' pipe',detail:Math.round(d*1000)+' mm diameter · proposed route'};g.add(m);}}
function chamber(x,z,y=-.45){let base=box(pgroups.below,x-.3,z-.3,y,.6,.6,.45,slab);base.userData.inspect={title:'Drainage chamber',detail:'600 × 600 mm proposed inspection chamber'};box(pgroups.below,x-.34,z-.34,y+.45,.68,.68,.06,pm.below);}
// Sheet 11 sink in lounge upper-right corner; kitchen furniture is optional concept only.

pipe('grey',[[5.28,.55,.48],[5.28,.22,.48],[6.65,.18,.48],[6.65,-.35,.48]],.05);
box(pgroups.grey,6.35,.15,-.4,.6,.65,.48,pm.grey);
pipe('grey',[[6.65,-.35,.48],[6.65,-.42,5.95]],.075);
const kitchenDrainJunction = new T.Group();
pgroups.grey.add(kitchenDrainJunction);
const drainConnectorStart = new T.Vector3(6.65,-.42,5.95);
const drainConnectorEnd = new T.Vector3(10.55,-.49,5.95);
const drainConnector = new T.Mesh(new T.CylinderGeometry(.0375,.0375,1,12),pm.grey);
drainConnector.userData.inspect = {title:'Grey pipe',detail:'75 mm diameter · proposed kitchen connection'};
kitchenDrainJunction.add(drainConnector);
function fitKitchenDrain(shift) {
  const endPoint = drainConnectorEnd.clone().add(new T.Vector3(0,0,shift));
  const direction = endPoint.clone().sub(drainConnectorStart);
  drainConnector.position.copy(drainConnectorStart).lerp(endPoint,.5);
  drainConnector.scale.y = direction.length();
  drainConnector.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
}
fitKitchenDrain(0);
const beforeServicePipes = new Set(Object.values(pgroups).flatMap(group=>group.children));
pipe('grey',[[10.55,-.49,5.95],[10.55,-.55,7.1]],.075);
const washStart=Z+1.885+.23+2.77+.23;
for(let i=0;i<4;i++){let z=washStart+.5+i*1.115;let k=i<2?'grey':'soil';pipe(k,[[9.35,.15,z],[10.35,.10,z],[10.35,-.5,z]],i<2?.05:.11);}
for(let z of [7.15,9.25])for(let x of [7.25,8.35,9.3])pipe('grey',[[x,.55,z],[x,.1,z],[10.55,.04,z],[10.55,-.48,z]],.05);
// Upper connections provisional until sheet 13 cubicles are traced.
for(let i=0;i<4;i++){let z=10.05+i*1.1,k=i<2?'grey':'soil';pipe(k,[[9.35,3.35,z],[10.35,3.27,z],[10.35,3.27, i<2?11.0:13.35]],i<2?.05:.11);}
pipe('grey',[[10.35,3.27,11],[10.35,-.55,11]],.075);pipe('soil',[[10.35,3.27,13.35],[10.35,-.62,13.35]],.11);pipe('vent',[[10.35,3.27,13.35],[10.35,7.3,13.35]],.075);
pipe('below',[[10.55,-.55,7.1],[10.55,-.62,11],[10.55,-.69,13.35],[11.75,-.73,13.35],[11.75,-.76,8.0]],.15);for(let z of [7.1,11,13.35])chamber(10.55,z);
// Sheet 24 tank parallel to service wing, followed by distribution chamber and dispersal branches.
box(pgroups.below,11.1,8.0,-1.65,1.65,4.64,1.35,mat(0xb3a28b));box(pgroups.below,11.05,7.95,-.3,1.75,4.74,.12,slab);for(let z of [8.65,10.3,11.9])box(pgroups.below,11.65,z,-.18,.5,.5,.12,pm.below);
pipe('below',[[11.75,-.76,8],[11.75,-.8,7.65]],.15);pipe('below',[[11.75,-.85,12.64],[11.75,-.9,14.3]],.15);chamber(11.75,14.3,-.9);for(let x of [10.3,11.75,13.2])pipe('below',[[11.75,-.9,14.3],[x,-.95,15.8]],.1);
for (const group of Object.values(pgroups)) {
  const serviceGroup = new T.Group();
  for (const mesh of [...group.children]) {
    if (!beforeServicePipes.has(mesh)) serviceGroup.add(mesh);
  }
  group.add(serviceGroup);
  servicePipes.push(serviceGroup);
}
// Separate stormwater concept; no connection to septic system.
for(let [x,z] of [[-1.7,.1],[6.2,.1],[9.95,14.4]])pipe('storm',[[x,2.8,z],[x,.05,z],[x+.7,.02,z+.4]],.09);
const oldRestore=$('restore').onclick,oldInspect=$('inspect').onclick;function plumbingRestore(){land.visible=soilBase.visible=court.visible=true;study.visible=false;$('floor').value='all';syncTabs();$('floor').onchange();}
$('plmode').onchange=()=>{let v=$('plmode').value;plumbing.visible=v!=='off';for(let k in pgroups)pgroups[k].visible=v==='all'?k!=='storm':v===k||(v==='soil'&&k==='vent');};$('kitchen').onchange=()=>{kitchen.visible=$('kitchen').checked;pressed('kitchentoggle',kitchen.visible)};
$('plview').onclick=()=>{study.visible=false;setGhosted(true);if($('plmode').value==='off')$('plmode').value='all';$('plmode').onchange();pressed('plview',true);pressed('inspect',false);let p=building.localToWorld(new T.Vector3(7,1,8));glideTo(p.clone().add(new T.Vector3(16,22,18)),p);};$('plrestore').onclick=()=>{plumbingRestore();setGhosted(false);$('plmode').value='off';$('plmode').onchange();pressed('plview',false);};$('inspect').onclick=()=>{$('plmode').value='off';$('plmode').onchange();oldInspect();};$('restore').onclick=()=>{oldRestore();pressed('inspect',false);};


const roomGroups=[],fixtureGroups=[];
const bedroomFurnishings = [];
const bunkFrame = new T.MeshStandardMaterial({color:0x343738,roughness:.54,metalness:.38});
const bunkMattress = mat(0xbdd3df), bunkTop = mat(0xe8eee9), bunkPillow = mat(0xf5eee2);

function bunkBed(parent,x,z,side) {
  const bunk = new T.Group();
  bunk.position.set(x,0,z);
  bunk.scale.z = side;
  bunk.userData.inspect = {title:'Steel bunk bed',detail:'Two berths · tubular steel frame · 1.90 × 0.88 m mattresses'};
  parent.add(bunk);
  const tube = (start,end,radius=.017)=>rod(bunk,start,end,radius,bunkFrame);

  for (const endX of [.025,1.95]) for (const sideZ of [.025,.93]) {
    tube([endX,.02,sideZ],[endX,1.86,sideZ],.023);
  }
  for (const y of [.40,1.36]) {
    box(bunk,.025,.025,y,1.925,.905,.055,bunkFrame);
    box(bunk,.038,.037,y+.055,1.90,.88,.115,bunkMattress);
    box(bunk,.045,.044,y+.17,1.886,.866,.024,bunkTop);
    box(bunk,.12,.16,y+.194,.40,.63,.075,bunkPillow);
  }
  for (const endX of [.025,1.95]) {
    for (const y of [.73,1.63,1.77]) tube([endX,y,.025],[endX,y,.93]);
  }
  for (const y of [1.63,1.77]) {
    tube([.025,y,.025],[1.95,y,.025]);
    tube([.025,y,.93],[1.44,y,.93]);
  }
  tube([1.44,1.42,.93],[1.44,1.77,.93]);
  for (const x of [1.48,1.83]) tube([x,.02,.975],[x,1.53,.975]);
  for (let rung=1;rung<=6;rung++) tube([1.48,rung*.23,.975],[1.83,rung*.23,.975]);
}

const studyTimber = mat(0xb98c5f), lockerCase = mat(0x647b78);
const lockerDoor = mat(0x8da5a1);

function bedroomFurniture(parent,roomStart) {
  const room = new T.Group();
  room.position.z = roomStart;
  parent.add(room);
  // Inward-facing ladders stay outside the corridor door's 0.90 m opening.
  bunkBed(room,1.30,.035,1);
  bunkBed(room,1.30,2.965,-1);

  const desk = new T.Group();
  desk.userData.inspect = {title:'Shared study desk',detail:'1.40 × 0.45 m desktop under the bedroom window'};
  room.add(desk);
  box(desk,.24,.80,.72,.45,1.40,.045,studyTimber);
  for (const x of [.26,.64]) for (const z of [.83,2.13]) {
    box(desk,x,z,.02,.035,.035,.70,bunkFrame);
  }
  const chair = new T.Group();
  desk.add(chair);
  box(chair,.66,1.31,.43,.39,.38,.04,studyTimber);
  for (const x of [.68,1.0]) for (const z of [1.33,1.64]) {
    box(chair,x,z,.02,.025,.025,x>.9?.77:.41,bunkFrame);
  }
  box(chair,1.002,1.32,.62,.032,.36,.17,studyTimber);

  // Two stacked lockers flank each side of the window, above the desk.
  for (const z of [.32,2.23]) {
    const lockers = new T.Group();
    lockers.userData.inspect = {title:'Wall-mounted study lockers',detail:'Two individual lockers beside the window'};
    room.add(lockers);
    box(lockers,.23,z,1.13,.31,.45,.88,lockerCase);
    for (const y of [1.15,1.59]) {
      box(lockers,.54,z+.015,y,.018,.42,.39,lockerDoor);
      box(lockers,.558,z+.32,y+.16,.023,.027,.08,bunkFrame);
    }
  }
}

for (const [parent,first,count] of [[ground,0,3],[upper,0,3],[extensionGround,3,1],[extensionUpper,3,1]]) {
  const furniture = new T.Group();
  parent.add(furniture);
  fixtureGroups.push(furniture);
  bedroomFurnishings.push(furniture);
  for (let index=first;index<first+count;index++) bedroomFurniture(furniture,Z+.23+index*3.115);
}

function roomGroup(parent){let g=new T.Group();parent.add(g);roomGroups.push(g);return g;}
function roomTag(g,text,x,z,y=.55){
  const sprite = label(text,x,z,y);
  g.add(sprite);
  labelItems.at(-1).room = true;
  if (/^(Room \d+|Added bedroom)$/.test(text)) {
    sprite.userData.inspect.detail = '3.50 × 3.00 m clear · 10.50 m²';
    sprite.userData.inspect.bedroomPlan = {
      title:text,
      level:g.parent===upper || g===extensionUpper ? 'First floor' : 'Ground floor',
    };
  }
}
roomTag(extensionGround,'Added bedroom',1.95,end+1.5);
roomTag(extensionUpper,'Added bedroom',1.95,end+1.5);
const roomGround17=roomGroup(ground),roomUpper17=roomGroup(upper);
roomTag(roomGround17,'Lounge',1.4,2.5);roomTag(roomGround17,'Kitchen area',4.7,.9);roomTag(roomGround17,'Veranda',-2.05,2.3);roomTag(roomGround17,'Corridor',4.25,6.2);roomTag(roomGroup(groundStair),'Staircase',5.35,10.5,2.2);roomTag(roomGroup(groundService),'Laundry',8,8);roomTag(roomGroup(groundService),'Washrooms',6.95,12.1);
roomTag(roomUpper17,'First-floor corridor',4.25,6.2);roomTag(roomGroup(upperService),'Washrooms',6.95,12.1);
for(let i=0;i<3;i++){roomTag(roomGround17,'Room '+(i+1),1.95,Z+.23+i*3.115+1.5);roomTag(roomUpper17,'Room '+(i+4),1.95,Z+.23+i*3.115+1.5);}
const ceramic=mat(0xf4f3ec), basinInside=mat(0xc8d4d5), metal=mat(0x8b969b);
function ell(g,x,y,z,a,b,c,m){let o=new T.Mesh(new T.SphereGeometry(1,20,12),m);o.scale.set(a,b,c);o.position.set(x,y,z);g.add(o);}
function basin(g,x,z){box(g,x-.24,z-.23,.77,.48,.46,.1,ceramic);ell(g,x,.87,z,.19,.035,.16,basinInside);box(g,x-.025,z-.21,.87,.05,.05,.13,metal);}
function wc(g,x,z){box(g,x+.13,z-.19,.12,.19,.38,.67,ceramic);ell(g,x-.06,.36,z,.25,.19,.19,ceramic);ell(g,x-.09,.51,z,.15,.022,.12,basinInside);ell(g,x-.02,.14,z,.13,.15,.13,ceramic);}
function shower(g,x,z){box(g,x-.4,z-.4,.025,.8,.8,.065,ceramic);box(g,x-.32,z-.32,.09,.64,.64,.012,basinInside);box(g,x+.32,z-.025,.1,.035,.05,1.95,metal);ell(g,x+.24,2.05,z,.12,.025,.12,metal);}
const mirror20=new T.MeshStandardMaterial({color:0xb5c9d0,metalness:.7,roughness:.15});
function tap20(g,x,z,y){box(g,x-.025,z-.025,y,.05,.05,.23,metal);box(g,x-.025,z-.025,y+.18,.05,.16,.05,metal);}
function trough20(g,x,z){let m=slab;box(g,x,z,.1,.15,.58,.65,m);box(g,x+2.25,z,.1,.15,.58,.65,m);box(g,x,z,.65,2.4,.58,.1,m);for(let zz of [z,z+.51])box(g,x,zz,.75,2.4,.07,.15,m);for(let xx of [x,x+2.33])box(g,xx,z,.75,.07,.58,.15,m);for(let i=0;i<3;i++)tap20(g,x+.4+i*.8,z+.06,.9);}
for(const [parent,rgp,up] of [[groundService,roomGroup(groundService),false],[upperService,roomGroup(upperService),true]]){let fg=new T.Group();parent.add(fg);fixtureGroups.push(fg);let start=up?Z+4.885+.23:Z+1.885+.23+2.77+.23;let usable=end-.23-start;let step=up?usable/4:1.115;for(let i=0;i<4;i++){let z=start+(i+.5)*step;roomTag(rgp,(i<2?'Shower '+(i+1):'WC '+(i-1)),8.55,z,.95);if(i<2)shower(fg,9.18,z);else wc(fg,9.15,z);}for(let z of (up?[11.45,11.95]:[13.05,13.65]))basin(fg,6.58,z);box(fg,6.32,up?11.2:12.8,1.15,.035,1.15,.65,mirror20);if(!up){trough20(fg,7.1,6.92);trough20(fg,7.1,8.86);}}
$('roomtoggle').setAttribute('aria-pressed','true');$('fixturetoggle').setAttribute('aria-pressed','true');$('roomtoggle').onclick=()=>{let v=!roomGroups[0].visible;roomGroups.forEach(g=>g.visible=v);$('roomtoggle').textContent='Rooms: '+(v?'on':'off');pressed('roomtoggle',v)};$('fixturetoggle').onclick=()=>{let v=!fixtureGroups[0].visible;fixtureGroups.forEach(g=>g.visible=v);$('fixturetoggle').textContent='Fittings: '+(v?'on':'off');pressed('fixturetoggle',v)};

const earlySite = new T.Group();
earlySite.userData.inspect = {title:'Early site works',detail:'Gate lighting concept'};
scene.add(earlySite);

function alignedServiceGroup() {
  const group = new T.Group();
  group.position.set(D[0],0,D[1]);
  group.rotation.y = -Math.atan2(v[1],v[0]);
  scene.add(group);
  return group;
}

// Service equipment uses the same D–A axes as the hostel's default placement.
const futureWater = alignedServiceGroup();
futureWater.userData.inspect = {title:'Future water system',detail:'Provisional water tank and borehole beside the laundry'};
const waterAlong = hostelSite.along + 11.7;
const dryingInward = hostelSite.inward + 7.6;
const tankInward = dryingInward + 4.5;
const boreholeInward = tankInward + 2.1;
const [tx,tz] = sitePoint(waterAlong,tankInward);
const [bx,bz] = sitePoint(waterAlong,boreholeInward);

for (const x of [waterAlong-1,waterAlong+1]) {
  for (const z of [tankInward-1,tankInward+1]) box(futureWater,x-.06,z-.06,0,.12,.12,5,metal);
}
box(futureWater,waterAlong-1.15,tankInward-1.15,4.95,2.3,2.3,.15,metal);
const tank = new T.Mesh(new T.CylinderGeometry(1,1,1.65,32),mat(0x303f38));
tank.position.set(waterAlong,5.925,tankInward);
futureWater.add(tank,label('Future water tank',waterAlong,tankInward,7));

// Keep the wellhead in the site scene independently of the future tank.
const borehole = alignedServiceGroup();
borehole.position.set(bx,0,bz);
borehole.userData.inspect = {title:'Chitsime borehole',detail:'Provisional borehole beside the future water tank'};
box(borehole,-.6,-.55,0,1.2,1.1,.16,slab);
const wellCollar = new T.Mesh(new T.CylinderGeometry(.35,.35,.18,24),slab);
wellCollar.position.y = .25;
const wellCap = new T.Mesh(new T.CylinderGeometry(.25,.25,.025,24),mat(0x293732));
wellCap.position.y = .35;
borehole.add(wellCollar,wellCap);
box(borehole,-.08,-.08,.34,.16,.16,.77,metal);
line(borehole,[0,0],[.44,0],.07,metal,1.04,.07);
line(borehole,[0,0],[-.39,0],.065,metal,.84,.065);
borehole.add(label('Chitsime borehole',0,0,1.45));

const clotheslines = alignedServiceGroup();
clotheslines.userData.inspect = {title:'Laundry clotheslines',detail:'Three parallel drying wires spanning about 6.5 m across three posts'};
const dryingAlong = waterAlong;
const postEnds = [4.8,dryingInward+1.55];
const dryingMidpoint = (postEnds[0]+postEnds[1])/2;
const [dryingX,dryingZ] = sitePoint(dryingAlong,dryingMidpoint);
clotheslines.add(label('Clotheslines',dryingAlong,dryingMidpoint,2.35));
for (const z of [postEnds[0],dryingMidpoint,postEnds[1]]) {
  box(clotheslines,dryingAlong-.055,z-.055,0,.11,.11,2,metal);
  line(clotheslines,[dryingAlong-.44,z],[dryingAlong+.44,z],.055,metal,1.93,.055);
}
for (const x of [dryingAlong-.37,dryingAlong,dryingAlong+.37]) {
  line(clotheslines,[x,postEnds[0]],[x,postEnds[1]],.016,metal,1.985,.016);
}
$('sitephase').options[0].textContent='1 · Fence & water';
// Concept siting near B. Model the shelter only; the pit and setbacks are unresolved.
const latrine = alignedServiceGroup();
const latrineAlong = 38.4, latrineInward = 38.6;
const [latrineX,latrineZ] = sitePoint(latrineAlong,latrineInward);
latrine.position.set(latrineX,0,latrineZ);
latrine.userData.inspect = {title:'Pit latrine (provisional)',detail:'Concept shelter near corner B. Siting and pit design are pending.'};
box(latrine,-.92,-1.02,0,1.84,2.04,.19,slab);
const latrineWalls = new T.Group();
latrine.add(latrineWalls);
box(latrineWalls,-.8,-.9,.19,.14,1.8,2.15,masonry);
box(latrineWalls,.66,-.9,.19,.14,1.8,2.15,masonry);
box(latrineWalls,-.66,.76,.19,1.32,.14,2.15,masonry);
box(latrineWalls,-.66,-.9,.19,.33,.14,2.15,masonry);
box(latrineWalls,.44,-.9,.19,.22,.14,2.15,masonry);
box(latrineWalls,-.33,-.9,2.15,.77,.14,.19,masonry);
const latrineRoof = new T.Group();
latrine.add(latrineRoof);
const latrineSheet = box(latrineRoof,-.92,-1.02,2.34,1.84,2.04,.07,roofmat);
latrineSheet.rotation.x = -.06;
latrine.add(label('Pit Latrine',0,0,2.65));
for (const mesh of latrineWalls.children) {
  const {width,depth,height} = mesh.geometry.parameters;
  mesh.userData.inspect = wallInfo('Latrine block wall',Math.max(width,depth),height,Math.min(width,depth));
}
latrineSheet.userData.inspect = {title:'Pit latrine roof',detail:'1.84 × 2.04 m roof sheet'};
guardRoof.userData.inspect = {title:'Gatehouse roof',detail:'Sloping roof over the 6.38 × 3.96 m gatehouse'};
tank.userData.inspect = {title:'Water tank',detail:'Modeled tank · 2.00 m diameter · 1.65 m high'};
const siteLabels=labelItems.filter(a=>a.sp.material.map&&a.sp.position.y===3.2).map(a=>a.sp);
function sitePhase(){let n=Number($('sitephase').value);building.visible=n>=3;guard.visible=n>=2;siteLabels.forEach(o=>o.visible=n>=2);futureWater.visible=n===4;}
$('sitephase').onchange=sitePhase;sitePhase();

// Dimensions use the modeled lease vertices and the ground slab outline.
const siteDimensions = new T.Group();
const buildingDimensions = new T.Group();
scene.add(siteDimensions);
building.add(buildingDimensions);
function dimensionLabel(parent, text, x, z, y=.12) {
  const sprite = label(text,x,z,y);
  parent.add(sprite);
  sprite.material.depthTest = false;
  sprite.renderOrder = 10;
  delete sprite.userData.inspect;
  labelItems.at(-1).dimension = true;
}
for (const [index, start] of pts.entries()) {
  const endPoint = pts[(index+1)%pts.length];
  const [dx,dz] = [endPoint[0]-start[0],endPoint[1]-start[1]];
  const length = Math.hypot(dx,dz);
  const x = (start[0]+endPoint[0])/2 + 2.6*dz/length;
  const z = (start[1]+endPoint[1])/2 - 2.6*dx/length;
  dimensionLabel(siteDimensions,`${'ABCD'[index]}–${'ABCD'[(index+1)%4]} ${length.toFixed(2)} m`,x,z);
}
const footprintArea = 8.615*4.77 + 6.075*9.69 + 3.848*7.805;
const envelopeWidth = 9.923 + 2.537;
const envelopeMaterial = new T.LineDashedMaterial({color:0x285e52,dashSize:.45,gapSize:.25,depthTest:false});
const footprints = [0,extensionBay].map(extra=>{
  const group = new T.Group();
  buildingDimensions.add(group);
  const length = end+extra;
  const envelope = new T.LineLoop(
    new T.BufferGeometry().setFromPoints([
      [-2.537,0],[9.923,0],[9.923,length],[-2.537,length],
    ].map(([x,z])=>new T.Vector3(x,.09,z))),
    envelopeMaterial,
  );
  envelope.computeLineDistances();
  envelope.renderOrder = 9;
  group.add(envelope);
  const area = footprintArea+6.075*extra;
  dimensionLabel(group,`Footprint ≈ ${Math.round(area)} m²`,-4.2,7.2);
  dimensionLabel(group,`${envelopeWidth.toFixed(2)} × ${length.toFixed(2)} m`,3.7,-1.15);
  return group;
});
const roomMeasurements = [ground,upper].map((floor,index)=>{
  const group = new T.Group();
  floor.add(group);
  for (let room=0;room<4;room++) {
    const name = room===3?'Added room':`Room ${1+room+index*3}`;
    dimensionLabel(group,`${name} · 3.50 × 3.00 m`,1.98,Z+.23+room*3.115+1.5,.3);
  }
  group.visible = false;
  return group;
});
const bedroomNames = labelItems
  .filter(({sp,room})=>room && /^(Room \d+|Added bedroom)$/.test(sp.userData.inspect?.title))
  .map(({sp})=>sp);

function selectMeasurementLayout(active) {
  footprints[0].visible = !active;
  footprints[1].visible = active;
  for (const group of roomMeasurements) group.children.at(-1).visible = active;
}
selectMeasurementLayout(false);
const dimensionsButton = document.createElement('button');
dimensionsButton.type = 'button';
dimensionsButton.textContent = 'Dimensions';
$('siteplan').after(dimensionsButton);
const dimensionsNote = document.createElement('small');
dimensionsNote.textContent = 'Footprint includes the veranda. Dashed box shows the overall ground envelope.';
$('siteplan').parentElement.after(dimensionsNote);
function showDimensions(on) {
  siteDimensions.visible = buildingDimensions.visible = on;
  for (const group of roomMeasurements) group.visible = on;
  for (const name of bedroomNames) name.visible = !on;
  dimensionsNote.hidden = !on;
  dimensionsButton.setAttribute('aria-pressed',String(on));
}
dimensionsButton.onclick = () => showDimensions(!siteDimensions.visible);
$('siteplan').onclick = () => {showDimensions(true);$('top').click();};
$('reset').addEventListener('click',() => showDimensions(false));
showDimensions(false);

// Optional parking study on the forecourt side of the hostel.
const parking = new T.Group();
parking.position.set(D[0],0,D[1]);
parking.rotation.y = -Math.atan2(v[1],v[0]);
scene.add(parking);
const bay = parkingBay;
const tyre = mat(0x292b2a);
const headlights = mat(0xefead2);
const cars = [0x426077,0xd6d7d2,0x775342];
for (const [index,color] of cars.entries()) {
  const car = new T.Group();
  car.position.set(bay.x+index*bay.width+.42,.042,bay.z+bay.length-.4);
  car.rotation.y = Math.PI/2;
  parking.add(car);
  const body = mat(color);
  box(car,0,0,.30,4.15,1.76,.60,body);
  box(car,1.05,.09,.88,2.02,1.58,.40,glass);
  box(car,1.20,.06,1.27,1.75,1.64,.07,body);
  for (const z of [.12,1.40]) box(car,4.13,z,.63,.035,.24,.14,headlights);
  for (const x of [.8,3.35]) for (const z of [0,1.76]) {
    const wheel = new T.Mesh(new T.CylinderGeometry(.29,.29,.16,12),tyre);
    wheel.rotation.x = Math.PI/2;
    wheel.position.set(x,.29,z);
    car.add(wheel);
  }
}
const parkingButton = document.createElement('button');
parkingButton.type = 'button';
parkingButton.textContent = 'Parking';
dimensionsButton.after(parkingButton);
function showParking(on) {
  parking.visible = on;
  parkingButton.setAttribute('aria-pressed',String(on));
}
parkingButton.onclick = () => showParking(!parking.visible);
$('reset').addEventListener('click',() => showParking(false));
showParking(false);
// Simple recognizable appliances, all facing the room.
box(kitchen,3.65,.24,0,2.1,.62,.85,slab);box(kitchen,4.7,.28,.85,1,.52,.045,metal);for(let x of [4.94,5.43])ell(kitchen,x,.895,.53,.19,.015,.18,basinInside);tap20(kitchen,5.2,.31,.9);
box(kitchen,2.9,.24,0,.65,.65,.9,ceramic);box(kitchen,2.95,.84,.25,.55,.025,.42,rail);box(kitchen,2.98,.875,.65,.49,.035,.035,metal);for(let x of [3.06,3.39])for(let z of [.4,.69])ell(kitchen,x,.91,z,.105,.018,.105,rail);for(let i=0;i<4;i++)ell(kitchen,3.0+i*.14,.81,.9,.035,.035,.025,rail);
box(kitchen,2.08,.24,0,.68,.66,1.72,ceramic);box(kitchen,2.1,.9,.06,.64,.035,1.12,white);box(kitchen,2.1,.9,1.21,.64,.035,.48,white);box(kitchen,2.18,.94,.8,.035,.035,.25,metal);box(kitchen,2.18,.94,1.28,.035,.035,.22,metal);
$('kitchen').checked=true;kitchen.visible=true;fixtureGroups.push(kitchen);const prevFit=$('fixturetoggle').onclick;$('fixturetoggle').onclick=()=>{prevFit();$('kitchen').checked=kitchen.visible;};
let kb=document.createElement('button');kb.id='kitchentoggle';kb.type='button';kb.textContent='Kitchen';kb.setAttribute('aria-pressed','true');kb.onclick=()=>{$('kitchen').checked=!kitchen.visible;$('kitchen').onchange();pressed('kitchentoggle',$('kitchen').checked)};$('fixturetoggle').after(kb);
const electrical20 = [], serviceElectrical = [];
const accessoryFace = mat(0xf5f4ef);
const rockerFace = mat(0xffffff), cookerRocker = mat(0xbc312a);

function ep20(group,x,z,y,type,rotation=0) {
  if (type==='light') {
    const holder = new T.Mesh(new T.CylinderGeometry(.048,.048,.014,20),accessoryFace);
    holder.position.set(x,y+.083,z);
    holder.userData.inspect = {
      title:'Round white bulb holder',
      detail:'Round mounting plate with a short white body, based on the supplied fitting photo.',
    };
    const body = new T.Mesh(
      new T.LatheGeometry([
        new T.Vector2(0,-.012), new T.Vector2(.025,-.012),
        new T.Vector2(.025,-.041), new T.Vector2(.034,-.041),
        new T.Vector2(.034,0),
      ],24),accessoryFace
    );
    holder.add(body);
    group.add(holder);
    return;
  }
  const fitting = new T.Group();
  fitting.position.set(x,y,z);
  fitting.rotation.y = rotation;
  group.add(fitting);
  const socket = type==='socket', cooker = type==='cooker';
  const width = socket ? .146 : .086;
  fitting.userData.inspect = {
    title:socket?'Twin switched socket':cooker?'Cooker control switch':'Rocker light switch',
    detail:socket?'White surface-mounted plate with two three-pin outlets'
      :cooker?'White control plate with a red rocker beside the cooker. Position indicative.'
        :'Flush-mounted white faceplate with a single rocker',
  };
  const plateDepth = type==='switch' ? .006 : .027;
  box(fitting,-width/2,0,0,width,plateDepth,.086,accessoryFace);
  box(fitting,-width/2+.004,.004,-.008,width-.008,.014,.012,accessoryFace);
  if (socket) {
    for (const center of [-.035,.035]) {
      box(fitting,center-.005,.027,.035,.010,.003,.014,rail);
      for (const offset of [-.012,.012]) {
        box(fitting,center+offset-.006,.027,.019,.012,.003,.007,rail);
      }
      box(fitting,center+.014,.027,.056,.013,.004,.019,rockerFace);
    }
  } else {
    box(fitting,-.011,plateDepth,.023,.022,.006,.039,cooker?cookerRocker:rockerFace);
  }
  return fitting;
}
for (const [parent,serviceParent,up] of [[ground,groundService,false],[upper,upperService,true]]) {
  const g = new T.Group(), service = new T.Group();
  parent.add(g);
  serviceParent.add(service);
  electrical20.push(g);
  serviceElectrical.push(service);
  g.visible = service.visible = false;
  for (let i=0;i<3;i++) {
    const z = Z+.23+i*3.115;
    ep20(g,.23,z+.65,.3,'socket',Math.PI/2);
    ep20(g,3.73,z+2.35,.3,'socket',-Math.PI/2);
    ep20(g,3.73,z+.9,1.2,'switch',-Math.PI/2);
    ep20(g,1.95,z+1.5,2.58,'light');
  }
  ep20(g,4.2,6.2,2.58,'light');
  ep20(up?upperStair:groundStair,5.3,11,2.58,'light');
  ep20(service,8.4,12.2,2.58,'light');
  ep20(service,6.305,up?10:8.05,1.2,'switch',Math.PI/2);
  if (!up) {
    ep20(service,8,8,2.58,'light');
    ep20(g,2.3,2.2,2.58,'light');
    ep20(g,5.848,3.1,1.2,'switch',-Math.PI/2);
    ep20(g,3.7,.23,1.15,'socket');
    ep20(g,2.8,.23,.45,'socket');
    ep20(g,2.78,.23,1.18,'cooker');
    // This socket is below the veranda window. Turn past the jamb before rising.
    const verandaSocket = ep20(g,loungeFrontX+.23,3.7,.3,'socket',Math.PI/2);
    verandaSocket.userData.conduitRiserZ = 4.14;
  }
}
const stairLights = [groundStair.children.at(-1),upperStair.children.at(-1)];
const stairElectrical = new T.Group(), landingElectrical = new T.Group();
groundStair.add(stairElectrical);
upperStair.add(landingElectrical);
const circulationElectrical = [stairElectrical,landingElectrical];

function twoWaySwitch(group,x,z,angle,title,detail) {
  const fitting = ep20(group,x,z,1.1,'switch',angle);
  fitting.userData.inspect = {title,detail};
}

for (const floorElectrical of electrical20) {
  twoWaySwitch(floorElectrical,3.845,Z+.46,Math.PI/2,'Corridor light · near end',
    'Two-way control. Either corridor switch controls the same floor’s corridor light.');
}
twoWaySwitch(stairElectrical,3.845,end-.71,Math.PI/2,'Ground corridor light · far end',
  'Two-way control paired with the switch at the other end of the ground corridor.');
twoWaySwitch(landingElectrical,3.845,end-.71,Math.PI/2,'First-floor corridor light · far end',
  'Two-way control paired with the switch at the other end of the first-floor corridor.');
twoWaySwitch(stairElectrical,6.075,sz+.08,-Math.PI/2,'Stair light · bottom switch',
  'Two-way control paired with the upper landing switch for the same stair light.');
twoWaySwitch(landingElectrical,6.075,sz+run+.14,-Math.PI/2,'Stair light · top switch',
  'Two-way control paired with the bottom switch for the same stair light.');
for (const light of stairLights) light.visible = false;
let outside20=new T.Group();building.add(outside20);electrical20.push(outside20);outside20.visible=false;for(let [x,z] of [[-1.65,1],[6.15,1],[4,14.55]])ep20(outside20,x,z,2.4,'light');
const outsideServiceLights = new T.Group(); groundService.add(outsideServiceLights);
for (const z of [8,13.5]) ep20(outsideServiceLights,9.98,z,2.4,'light');
outsideServiceLights.visible = false;let gate20=new T.Group();earlySite.add(gate20);electrical20.push(gate20);gate20.visible=false;ep20(gate20,-40,0,2.3,'light');
let eb20=document.createElement('button');eb20.id='electrictoggle';eb20.type='button';eb20.textContent='Electrical: off';eb20.setAttribute('aria-pressed','false');eb20.onclick=()=>{let v=!electrical20[0].visible;electrical20.forEach(g=>g.visible=v);eb20.textContent='Electrical: '+(v?'on':'off');pressed('electrictoggle',v)};$('fixturetoggle').after(eb20);let legend20=document.createElement('small');legend20.textContent='Electrical concept: white PVC in open wall chases · round white bulb holders · white switches and sockets · red cooker control';legend20.style.display='none';eb20.after(legend20);eb20.addEventListener('click',()=>legend20.style.display=electrical20[0].visible?'block':'none');

// Interaction layer: active states, walk speed and click/tap inspection.
const extraStyle=document.createElement('style');extraStyle.textContent=`button[aria-pressed="true"]{background:#354c43;color:#fff;border-color:#354c43;font-weight:600}#move{background:#ffffffd8;padding:8px;border-radius:12px;box-shadow:0 2px 10px #0002}#move button{min-width:40px;min-height:40px}#inspectCard{position:fixed;right:16px;bottom:16px;z-index:12;box-sizing:border-box;max-width:min(320px,calc(100% - 32px));background:#1f2f29f2;color:#f4f7f5;padding:11px 14px;border-radius:10px;box-shadow:0 4px 16px #0003;font-size:13px;line-height:1.5}#inspectCard[hidden]{display:none}#inspectCard header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}#inspectCard b{color:#a7e0c5}#inspectEstimate{border-top:1px solid #ffffff30;margin-top:8px;padding-top:8px}#inspectEstimate strong{display:block;color:#a7e0c5}#inspectEstimate small{color:#d0ded4}#inspectCard button{background:transparent;border:0;color:#cbd5d0;min-width:36px;min-height:36px;padding:0 6px;margin:0;font-size:18px}`;document.head.append(extraStyle);
const sprint=document.createElement('button');sprint.id='sprint';sprint.type='button';sprint.textContent='Fast';sprint.style.fontSize='13px';sprint.setAttribute('aria-pressed','false');sprint.onclick=()=>{fastWalk=!fastWalk;pressed('sprint',fastWalk);sprint.textContent=fastWalk?'Walk':'Fast'};$('move').append(sprint);
const inspectCard=document.createElement('aside');inspectCard.id='inspectCard';inspectCard.hidden=true;inspectCard.innerHTML='<header><b id="inspectTitle">Element</b><button id="closeInspect" type="button" aria-label="Close details">✕</button></header><div id="inspectBody"></div><div id="inspectEstimate" hidden><strong id="inspectQuantity"></strong><div id="inspectMaterial"></div><small id="inspectBasis"></small></div>';document.body.append(inspectCard);$('closeInspect').onclick=()=>inspectCard.hidden=true;
pressed('inspect',false);pressed('plview',false);
inspectCard.setAttribute('aria-label','Element details');
inspectCard.setAttribute('aria-live','polite');
const inspectionRay = new T.Raycaster(), inspectionPointer = new T.Vector2();
const viewport = renderer.domElement;
const activePointers = new Set();
let tapStart = null;
const tapTolerance = 7;

const constructionParts = new Map([
  [roofs,'Roof member'],[guardRoof,'Gatehouse roof'],[latrineRoof,'Latrine roof'],
  [structure,'Ring beam'],[longerStructure,'Ring beam'],
  [ground,'Ground-floor construction'],[upper,'First-floor construction'],
  [latrineWalls,'Latrine wall'],
  ...frameGroups.map(group=>[group,'Timber roof frame']),
  ...sheetGroups.map(group=>[group,'Roof sheet']),
  ...fixtureGroups.map(group=>[group,'Furnishing or fixture']),
  ...electrical20.map(group=>[group,'Electrical component']),
  ...serviceElectrical.map(group=>[group,'Electrical component']),
]);
function partSize(mesh) {
  const size = mesh.geometry?.parameters;
  if (mesh.geometry?.type==='BoxGeometry') {
    const localScale = mesh.scale;
    return `${[size.width*localScale.x,size.depth*localScale.z,size.height*localScale.y].map(n=>Math.abs(n).toFixed(2)).join(' × ')} m`;
  }
  if (mesh.geometry?.type==='CylinderGeometry') {
    return `${Math.round(Math.max(size.radiusTop,size.radiusBottom)*2000)} mm diameter · ${metres(size.height*mesh.scale.y)} length`;
  }
  return 'Modeled construction detail';
}
function inspectVisibleHit(hit) {
  let category;
  for (let node=hit.object;node;node=node.parent) {
    const info = node.userData.inspect;
    if (info) return info;
    category ??= constructionParts.get(node);
  }
  if (!category) return null;
  const mesh = hit.object;
  if (mesh.geometry?.type==='BoxGeometry') {
    if (category==='Ring beam') return concretePart('Concrete ring beam',mesh);
    if (mesh.material===slab && category.endsWith('construction')) return concretePart('Concrete slab section',mesh);
  }
  return {title:category,detail:partSize(mesh)};
}
const planButton = document.createElement('button');
planButton.type = 'button';
planButton.textContent = 'View floor plan';
planButton.hidden = true;
inspectCard.append(planButton);

const bedroomPlan = document.createElement('dialog');
bedroomPlan.setAttribute('aria-labelledby','bedroomPlanTitle');
bedroomPlan.style.cssText = 'position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;border:0;background:#f7f4eb;color:#23362e;padding:max(12px,env(safe-area-inset-top)) 16px max(12px,env(safe-area-inset-bottom));overflow:auto';
bedroomPlan.innerHTML = `
  <div style="max-width:580px;margin:auto">
    <form method="dialog"><button autofocus>← Back to 3D</button></form>
    <h2 id="bedroomPlanTitle" style="margin:10px 0"></h2>
    <label><input type="checkbox" checked> Furnishings</label>
    <svg viewBox="0 0 590 420" role="img" aria-label="Bedroom floor plan with the window on the left and corridor on the right" style="display:block;width:100%;max-height:68dvh">
      <rect x="69" y="68" width="350" height="300" fill="#e1e9dc"/>
      <rect x="430.5" y="68" width="91" height="300" fill="#eae6da"/>
      <path d="M46 56.5H430.5V68H69V168H46ZM46 268H69V368H430.5V379.5H46ZM419 68H430.5V173H419ZM419 263H430.5V368H419Z" fill="#35443d"/>
      <path d="M54 168V268M61 168V268" stroke="#537c8a" stroke-width="3"/>
      <path d="M419 173H329A90 90 0 0 0 419 263" fill="none" stroke="#50645a" stroke-width="2"/>
      <path d="M69 44V22M419 44V22M69 32H419M30 68H13M30 368H13M21 68V368" stroke="#50645a"/>
      <g fill="#23362e" font-size="19" text-anchor="middle">
        <text x="244" y="26">3.50 m</text>
        <text x="17" y="218" transform="rotate(-90 17 218)">3.00 m</text>
        <text x="475" y="218" transform="rotate(-90 475 218)">Corridor</text>
        <text x="244" y="222">10.50 m²</text>
      </g>
      <g id="bedroomPlanFurnishings" fill="#b7ccc0" stroke="#587668" stroke-width="2">
        <rect x="176" y="71.5" width="197" height="95" rx="4"/>
        <rect x="176" y="269.5" width="197" height="95" rx="4"/>
        <rect x="70" y="148" width="45" height="140" rx="2"/>
        <rect x="112" y="199" width="39" height="38" rx="4"/>
      </g>
    </svg>
    <p style="margin:4px 0;font-size:13px">Bedroom detail · partial corridor · dimensions in metres</p>
  </div>`;
document.body.append(bedroomPlan);
const planFurnishings = bedroomPlan.querySelector('input');
planFurnishings.onchange = () => {
  bedroomPlan.querySelector('#bedroomPlanFurnishings').setAttribute('visibility',planFurnishings.checked?'visible':'hidden');
};

function nearestInspectionHit(x,y,far=Infinity) {
  const rect = viewport.getBoundingClientRect();
  inspectionPointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
  inspectionRay.setFromCamera(inspectionPointer,camera);
  inspectionRay.far = far;
  const candidates = [];
  scene.traverseVisible(object=>{
    if (object.userData.inspectIgnore) return;
    if (object.isSprite && object.userData.inspect && object.material.opacity>.05) {
      candidates.push(object);
    } else if (object.isMesh && (object.userData.openingTarget || (object.material.visible && object.material.opacity>0))) {
      // The wall cores give the same dimensions as their decorative block instances.
      if (object.isInstancedMesh && object.parent.userData.inspect) return;
      candidates.push(object);
    }
  });
  return inspectionRay.intersectObjects(candidates,false)[0];
}
function inspectAt(x,y) {
  const hit = nearestInspectionHit(x,y);
  const info = hit && inspectVisibleHit(hit);
  inspectCard.hidden = !info;
  if (!info) return;
  if (info.isWall) wallHintSeen = true;
  wallHint?.remove();
  $('inspectTitle').textContent = info.title;
  for (const [id,value] of [
    ['inspectBody',info.detail],['inspectQuantity',info.quantity],
    ['inspectMaterial',info.material],['inspectBasis',info.basis],
  ]) $(id).textContent = typeof value==='function'?value():value ?? '';
  $('inspectEstimate').hidden = !info.quantity;
  planButton.hidden = !info.bedroomPlan;
  planButton.onclick = info.bedroomPlan ? () => {
    bedroomPlan.querySelector('h2').textContent = info.bedroomPlan.title+' · '+info.bedroomPlan.level;
    bedroomPlan.showModal();
  } : null;
}
function cancelInspectionGesture() {
  tapStart = null;
  inspectCard.hidden = true;
}
function movedFromTap(event) {
  return Math.hypot(event.clientX-tapStart.x,event.clientY-tapStart.y)>tapTolerance;
}
viewport.addEventListener('pointerdown',event=>{
  activePointers.add(event.pointerId);
  if (activePointers.size!==1 || event.button!==0 || walking || extensionMotion) {
    cancelInspectionGesture();
    return;
  }
  tapStart = {id:event.pointerId,x:event.clientX,y:event.clientY};
});
viewport.addEventListener('pointermove',event=>{
  if (tapStart?.id===event.pointerId && movedFromTap(event)) cancelInspectionGesture();
});
viewport.addEventListener('pointerup',event=>{
  activePointers.delete(event.pointerId);
  if (tapStart?.id!==event.pointerId) return;
  const isTap = !activePointers.size && !movedFromTap(event) && !extensionMotion;
  tapStart = null;
  if (isTap) inspectAt(event.clientX,event.clientY);
});
for (const event of ['pointercancel','lostpointercapture']) {
  viewport.addEventListener(event,pointerEvent=>{
    if (!activePointers.delete(pointerEvent.pointerId)) return;
    cancelInspectionGesture();
  });
}
viewport.addEventListener('wheel',cancelInspectionGesture,{passive:true});
let wallHintSeen = false, wallHint = null, wallHintPoll = 0;
function updateWallHint(dt) {
  if (wallHintSeen || walking || extensionMotion || !inspectCard.hidden) return;
  wallHintPoll += dt;
  if (wallHintPoll < .20) return;
  wallHintPoll = 0;
  if (document.querySelector('.viewer-gesture-guide')) return;
  const rect = viewport.getBoundingClientRect();
  const screenY = rect.top+rect.height*.5;
  const sampleXs = exploreMode.active?[.61,.40,.5]:[.5];
  const screenX = sampleXs.map(fraction=>rect.left+rect.width*fraction).find(x=>{
    const hit = nearestInspectionHit(x,screenY,exploreMode.active?6:10);
    return hit && inspectVisibleHit(hit)?.isWall;
  });
  if (screenX===undefined) return;

  wallHintSeen = true;
  wallHint = document.createElement('div');
  wallHint.className = 'viewer-glass viewer-wall-hint';
  wallHint.setAttribute('role','note');
  wallHint.style.left = `${screenX}px`;
  wallHint.style.top = `${screenY+22}px`;
  const touch = matchMedia('(pointer:coarse)').matches;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const hand = document.createElement('img');
    hand.src = './assets/hand-tap.webp';
    hand.width = hand.height = 56;
    hand.alt = '';
    hand.decoding = 'async';
    wallHint.append(hand);
  }
  wallHint.append(touch?'Tap for details':'Click for details');
  $('viewer-interface').append(wallHint);
  const hint = wallHint;
  setTimeout(()=>hint.classList.add('is-dismissing'),2100);
  setTimeout(()=>hint.remove(),2300);
}
const wallMeshes = [...wallDetails];
for (const group of blockGroups) group.traverse(mesh=>{if(mesh.isMesh)wallMeshes.push(mesh);});
const roofMeshes = [];
roofs.traverse(mesh=>{if(mesh.isMesh)roofMeshes.push(mesh);});
const originalMaterials = new Map();
const xrayMaterials = new Map();
for (const mesh of [...wallMeshes,...roofMeshes]) {
  originalMaterials.set(mesh,mesh.material);
  if (!xrayMaterials.has(mesh.material)) {
    const faded = mesh.material.clone();
    Object.assign(faded,{transparent:true,opacity:.25,depthWrite:false});
    xrayMaterials.set(mesh.material,faded);
  }
}

// Diagrammatic electrical runs connect the existing points on each floor.
const pvcConduitMaterial = mat(0xf2f2ee);
const chaseBed = new T.MeshStandardMaterial({color:0x746d62,roughness:1,side:T.DoubleSide});

function showChase(group, [start,corner,end], normal) {
  const path = new T.CurvePath();
  if (start.distanceToSquared(corner)<1e-6) {
    path.add(new T.LineCurve3(start,end));
  } else {
    const bend = .055;
    const approach = corner.clone().lerp(start,bend/corner.distanceTo(start));
    const departure = corner.clone().lerp(end,bend/corner.distanceTo(end));
    path.add(new T.LineCurve3(start,approach));
    path.add(new T.QuadraticBezierCurve3(approach,corner,departure));
    path.add(new T.LineCurve3(departure,end));
  }
  const segments = path.curves.length===1 ? 1 : 40;
  const vertices = [], indices = [];
  const samples = path.getSpacedPoints(segments);
  for (let k=0;k<samples.length;k++) {
    const point = samples[k];
    const tangent = samples[Math.min(k+1,segments)].clone().sub(samples[Math.max(k-1,0)]).normalize();
    const side = tangent.cross(normal);
    for (const offset of [-.019,.019]) {
      vertices.push(...point.clone().addScaledVector(normal,.003).addScaledVector(side,offset).toArray());
    }
    if (k>0) {
      const j = k*2;
      indices.push(j-2,j-1,j,j,j-1,j+1);
    }
  }
  const groove = new T.BufferGeometry();
  groove.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  groove.setIndex(indices);
  groove.computeVertexNormals();
  group.add(new T.Mesh(groove,chaseBed));
  const pipe = new T.Mesh(new T.TubeGeometry(path,segments,.009,8,false),pvcConduitMaterial);
  pipe.position.addScaledVector(normal,.011);
  group.add(pipe);
}

for (const group of [...electrical20.slice(0,2),...serviceElectrical,...circulationElectrical]) {
  // Depict the open wall chase at the rough-in stage.
  for (const fitting of group.children.filter(child=>child.isGroup)) {
    const normal = new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),fitting.rotation.y);
    const start = fitting.position.clone();
    start.y += .043;
    const riserZ = fitting.userData.conduitRiserZ ?? start.z;
    showChase(group,[
      start,
      new T.Vector3(start.x,start.y,riserZ),
      new T.Vector3(start.x,2.5,riserZ),
    ],normal);
  }
}

const loungePanel = new T.Group();
loungePanel.position.set(loungeFrontX+.23,1.36,1.9);
loungePanel.userData.inspect = {
  title:'Proposed hostel breaker panel',
  detail:'Inside the lounge, between the veranda door and window. Illustrative recessed enclosure with breaker levers. Circuit ratings are provisional.',
};
electrical20[0].add(loungePanel);
const panelFrame = mat(0xc6c8c5), panelInterior = mat(0x3d4141), breakerLever = mat(0x245c9d);
box(loungePanel,0,0,0,.007,.36,.24,panelInterior);
for (const z of [0,.346]) box(loungePanel,0,z,0,.022,.014,.24,panelFrame);
for (const y of [0,.226]) box(loungePanel,0,.014,y,.022,.332,.014,panelFrame);
box(loungePanel,.007,.033,.08,.009,.294,.075,panelFrame);
for (const [z,width] of [[.044,.052],[.104,.041],[.153,.041],[.202,.041],[.251,.041]]) {
  box(loungePanel,.016,z,.086,.014,width,.064,accessoryFace);
  box(loungePanel,.03,z+.008,.103,.009,width-.016,.018,breakerLever);
}

let xrayActive = false;
const extensionGroups = [extensionGround,extensionUpper,extendedWingRoof,longerStructure];
const extensionClip = new T.Plane();
const clippedMaterials = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let extensionMotion = null;
let revealDistance = null;

function moveHostel(shift) {
  extensionShift = shift;
  const [x,z] = sitePoint(hostelSite.along+planCenter.x,hostelSite.inward+planCenter.z+shift);
  pivot.position.set(x,0,z);
  for (const group of [groundService,upperService,serviceRoof,groundStair,upperStair]) group.position.z = shift;
  for (const group of servicePipes) group.position.z = shift;
  fitKitchenDrain(shift);
  fitStairOpening(shift,end+(extensionActive?(revealDistance ?? extensionBay):0));
}

function showExtensionLayout(active) {
  extensionActive = active;
  selectMeasurementLayout(active);
  for (const group of extensionGroups) group.visible = active;
  baselineGround.visible = baselineUpper.visible = baseWingRoof.visible = structure.visible = !active;
  fitStairOpening(extensionShift,end+(active?extensionBay:0));
}

function finishExtensionMotion() {
  extensionMotion = null;
  revealDistance = null;
  for (const material of clippedMaterials.values()) material.dispose();
  clippedMaterials.clear();
}

function selectExtension(active, instant) {
  if (!instant && active===(extensionMotion?.active ?? extensionActive)) return;
  finishExtensionMotion();
  if (instant || reducedMotion.matches) {
    moveHostel(active?extensionBay:0);
    showExtensionLayout(active);
    rebuildCourt();
    return;
  }
  showExtensionLayout(false);
  rebuildCourt();
  extensionMotion = {active,from:extensionShift,elapsed:0};
}

function updateExtension(dt) {
  if (!extensionMotion) return;
  const motion = extensionMotion;
  motion.elapsed += dt;
  const slide = Math.min(motion.elapsed/1.55,1);
  const eased = slide*slide*(3-2*slide);
  moveHostel(T.MathUtils.lerp(motion.from,motion.active?extensionBay:0,eased));
  if (slide < 1) return;
  if (motion.active && !extensionActive) {
    showExtensionLayout(true);
    rebuildCourt();
  }
  const reveal = Math.min((motion.elapsed-1.55)/.6,1);
  if (motion.active && reveal < 1) {
    revealDistance = extensionBay*(1-Math.pow(1-reveal,2));
    fitStairOpening(extensionShift,end+revealDistance);
    return;
  }
  if (!motion.active) rebuildCourt();
  finishExtensionMotion();
  fitStairOpening(extensionShift,end+(extensionActive?extensionBay:0));
}

function renderExtensionFrame() {
  if (revealDistance===null) {
    renderer.render(scene,camera);
    return;
  }
  building.updateWorldMatrix(true,false);
  const edge = building.localToWorld(new T.Vector3(0,0,end+revealDistance));
  const normal = building.localToWorld(new T.Vector3(0,0,end+revealDistance-1)).sub(edge).normalize();
  extensionClip.setFromNormalAndCoplanarPoint(normal,edge);
  const swaps = [];
  for (const group of extensionGroups) {
    group.traverseVisible(mesh=>{
      if (!mesh.isMesh) return;
      const source = mesh.material;
      if (!clippedMaterials.has(source)) {
        const clipped = source.clone();
        clipped.clippingPlanes = [extensionClip];
        clipped.clipShadows = true;
        clippedMaterials.set(source,clipped);
      }
      swaps.push([mesh,source]);
      mesh.material = clippedMaterials.get(source);
    });
  }
  renderer.localClippingEnabled = true;
  try {
    renderer.render(scene,camera);
  } finally {
    renderer.localClippingEnabled = false;
    for (const [mesh,source] of swaps) mesh.material = source;
  }
}
function setViewerView({scope,floor,layers,focus,extension,instant}) {
  inspectCard.hidden = true;
  wallHint?.remove();
  selectExtension(extension,instant);
  const site = scope==='site';
  const hostel = site || scope==='hostel';
  const allFloors = site || floor==='all';
  const foundation = scope==='hostel' && floor==='foundation';
  const gatehouse = site || scope==='gatehouse';
  const tankScope = scope==='tank';
  const fenceScope = scope==='fence';
  const latrineScope = scope==='latrine';
  orbit.maxPolarAngle = foundation ? foundationOrbitLimit
    : (tankScope || latrineScope) ? serviceOrbitLimit : normalOrbitLimit;
  const enabled = [];
  if (site || (hostel && !foundation) || gatehouse || latrineScope) enabled.push('walls');
  if ((hostel && allFloors) || gatehouse || latrineScope) enabled.push('roof');
  if (hostel && !foundation) enabled.push('appliances','electrical');
  if (hostel && allFloors) enabled.push('plumbing');
  const pipesOn = enabled.includes('plumbing') && layers.plumbing;
  const wiringOn = enabled.includes('electrical') && layers.electrical;
  const xray = pipesOn;
  building.visible = hostel;
  ground.visible = hostel && !foundation && (allFloors || floor==='ground');
  upper.visible = hostel && !foundation && (allFloors || floor==='first');
  study.visible = foundation;
  if (foundation) items.forEach((item,index)=>{item.g.visible=index<2;});
  land.visible = soilBase.visible = !foundation;
  context.visible = !foundation;
  court.visible = !foundation;
  guard.visible = gatehouse;
  for (const mesh of guard.children) if (mesh.material===fence) mesh.visible = layers.walls;
  futureWater.visible = site || tankScope;
  clotheslines.visible = site || tankScope || (scope==='hostel' && !foundation);
  earlySite.visible = site || tankScope || scope==='hostel' && !foundation;
  showParking(site);
  labels.visible = !foundation;
  for (const {sp,corner} of labelItems) {
    if (sp.parent===labels && !siteLabels.includes(sp)) sp.visible = site || fenceScope || corner || sp===cbRoadLabel || sp===pamandaRoadLabel;
  }
  sandLabel.visible = site;
  siteLabels.forEach(sprite=>{sprite.visible=site;});
  wallMeshes.forEach(mesh=>{mesh.visible=layers.walls;});
  openingTargets.forEach(mesh=>{mesh.visible=layers.walls;});
  showDimensions(false);
  roofs.visible = hostel && allFloors && layers.roof;
  guardRoof.visible = gatehouse && layers.roof;
  latrine.visible = site || latrineScope;
  latrineWalls.visible = layers.walls;
  latrineRoof.visible = layers.roof;
  fixtureGroups.forEach(group=>{group.visible=layers.appliances;});
  $('plmode').value = pipesOn?'all':'off';
  $('plmode').onchange();
  electrical20.forEach((group,index)=>{group.visible=wiringOn && (index<2 || allFloors);});
  for (const group of [...serviceElectrical,...stairLights,...circulationElectrical]) group.visible = wiringOn;
  outsideServiceLights.visible = wiringOn && allFloors;
  if (xray!==xrayActive) {
    for (const [mesh,original] of originalMaterials) {
      mesh.material = xray?xrayMaterials.get(original):original;
    }
    xrayActive = xray;
  }
  if (focus) {
    siteOrbit = null;
    if (site) {
      const {target,position} = frameSite([...pts,...cbRoadPoints,[-85,39],[-79,-9],[46,64]],true);
      if (reducedMotion.matches || instant) {
        cameraTween = null;
        camera.position.copy(position);
        orbit.target.copy(target);
        orbit.update();
      } else {
        glideTo(position,target,1.8);
        siteOrbit = {target,offset:position.clone().sub(target),elapsed:0};
      }
    }
    else if (fenceScope) $('top').click();
    else {
      const [gateX,gateZ] = P(L/2,W/2);
      const target = scope==='hostel'
        ? building.localToWorld(new T.Vector3(3.7,floor==='first'?3.2:0,7.23+(extensionActive?extensionBay/2:0)))
        : tankScope?new T.Vector3((tx+bx+dryingX)/3,2.5,(tz+bz+dryingZ)/3)
          : latrineScope?new T.Vector3(latrineX,1.15,latrineZ):new T.Vector3(gateX,1.2,gateZ);
      const offset = scope==='hostel'?new T.Vector3(-17,17,15):tankScope?new T.Vector3(-10,12,9):new T.Vector3(-9,9,8);
      if (scope==='hostel' && camera.aspect<.85) offset.multiplyScalar(.85/Math.max(camera.aspect,.45));
      const closeHostel = hostel && !foundation && !instant;
      const framing = closeHostel ? frameHostel(target,floor==='all'?1.15:1)
        : hostel && !foundation ? frameSite([...pts,cbOffset(C),cbOffset(B)])
          : {target,position:target.clone().add(offset)};
      if (instant || reducedMotion.matches) {
        cameraTween = null;
        camera.position.copy(framing.position);
        orbit.target.copy(framing.target);
        orbit.update();
      } else glideTo(framing.position,framing.target,closeHostel?2.2:.45);
    }
  }
  return {xray,enabled};
}

$('stage').value = 'finish';
stage();
const exploreMode = createExploreMode({scene,camera,canvas:renderer.domElement,container:$('viewer-interface')});
function setExploreMode(active, extension) {
  if (!active) {
    exploreMode.stop();
    orbit.enabled = true;
    return;
  }
  stopSiteOrbit();
  stopWalking();
  cameraTween = null;
  orbit.enabled = false;
  inspectCard.hidden = true;
  setViewerView({scope:'site',floor:'all',layers:{walls:true,roof:false,appliances:true,electrical:true},extension,instant:true});
  labels.visible = false;
  const visible = mesh=>{
    for (let node=mesh;node;node=node.parent) if (!node.visible) return false;
    return true;
  };
  const colliders = [...blockGroups.map(group=>group.children[0]),...wallDetails];
  for (const group of [perimeterFence,sharedGatehouseWalls,guard,latrineWalls,entrance,parking,...bedroomFurnishings]) {
    group.traverse(mesh=>{
      if (mesh.isMesh && !mesh.isInstancedMesh && mesh.geometry.type==='BoxGeometry') colliders.push(mesh);
    });
  }
  const surfaces = [soilBase,land,...court.children,...stairTreads];
  for (const group of [ground,upper,baselineGround,baselineUpper,extensionGround,extensionUpper,groundService,upperService,upperCorridorFloor]) {
    for (const mesh of group.children) {
      const size = mesh.geometry?.parameters;
      if (mesh.isMesh && mesh.material===slab && size?.height<=.4 && mesh.position.y<=.2) surfaces.push(mesh);
    }
  }
  const inward = new T.Vector3(-cd[1],0,cd[0]);
  const spawn = new T.Vector3(entry[0],grassRise,entry[1]).addScaledVector(inward,2.6);
  const heading = building.localToWorld(new T.Vector3(-3.5,0,loungeDoorCenter)).sub(spawn);
  heading.y = 0;
  exploreMode.start({spawn,heading:heading.normalize(),colliders:colliders.filter(visible),surfaces:surfaces.filter(visible)});
}
function frameHostel(target, scale=1) {
  const direction = camera.position.clone().sub(orbit.target).normalize();
  if (direction.y<.45) direction.setY(.65).normalize();
  const distance = 27*scale*Math.max(1,.85/Math.max(.45,camera.aspect));
  return {target,position:target.clone().addScaledVector(direction,distance)};
}

const siteOrbitAxis = new T.Vector3(0,1,0);
function advanceSiteOrbit(dt) {
  if (reducedMotion.matches) {
    siteOrbit = null;
    return;
  }
  siteOrbit.elapsed += dt;
  const progress = Math.min(1,siteOrbit.elapsed/32);
  const angle = Math.PI*2*(progress-Math.sin(Math.PI*2*progress)/(Math.PI*2));
  camera.position.copy(siteOrbit.offset).applyAxisAngle(siteOrbitAxis,angle).add(siteOrbit.target);
  orbit.update();
  if (progress===1) siteOrbit = null;
}

function stopSiteOrbit() {
  if (!siteOrbit) return;
  siteOrbit = null;
  cameraTween = null;
}
for (const event of ['pointerdown','wheel','keydown']) {
  window.addEventListener(event,stopSiteOrbit,{capture:true,passive:true});
}

const interfaceControls = mountViewerControls($('viewer-interface'), {
  setView: setViewerView,
  setExplore: setExploreMode,
  setSunlight(declination, time) {
    $('season').value = declination;
    $('time').value = time;
    solar();
    return $('solar').textContent.split(' · ').slice(1).join(' · ');
  },
  resetScene() {
    stopSiteOrbit();
    $('reset').click();
    inspectCard.hidden = true;
  },
});
for (const event of ['pointerdown','wheel']) {
  renderer.domElement.addEventListener(event,interfaceControls.collapse,{passive:true});
}
document.body.classList.add('viewer-ready');
if (!reducedMotion.matches) {
  let introTween;
  const interactionEvents = ['pointerdown','wheel','keydown'];
  function stopIntro(event) {
    if (event) {
      clearTimeout(introDelay);
      if (introTween && cameraTween===introTween) cameraTween = null;
    }
    for (const type of interactionEvents) window.removeEventListener(type,stopIntro,true);
  }
  const introDelay = setTimeout(()=>{
    if (reducedMotion.matches || cameraTween) {
      stopIntro();
      return;
    }
    const target = building.localToWorld(new T.Vector3(3.7,0,7.23));
    const framing = frameHostel(target);
    glideTo(framing.position,framing.target,2.6);
    introTween = cameraTween;
    setTimeout(stopIntro,3500);
  },750);
  for (const type of interactionEvents) {
    window.addEventListener(type,stopIntro,{capture:true,passive:true});
  }
}

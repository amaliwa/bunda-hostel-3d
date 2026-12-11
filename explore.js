import * as T from 'three';

const up = new T.Vector3(0,1,0);
const down = new T.Vector3(0,-1,0);
const radius = .19;
const stepHeight = .23;

function makeAvatar() {
  const avatar = new T.Group();
  const fabric = new T.MeshStandardMaterial({color:0x286c60,roughness:.9});
  const denim = new T.MeshStandardMaterial({color:0x28374c,roughness:.92});
  const skin = new T.MeshStandardMaterial({color:0x8b543a,roughness:.9});
  const shoes = new T.MeshStandardMaterial({color:0x272b2b});
  const hair = new T.MeshStandardMaterial({color:0x25211f});
  function mesh(parent,geometry,material,x,y,z) {
    const part = new T.Mesh(geometry,material);
    part.position.set(x,y,z);
    part.castShadow = true;
    parent.add(part);
    return part;
  }
  mesh(avatar,new T.CapsuleGeometry(.17,.27,5,12),fabric,0,1.10,0);
  mesh(avatar,new T.SphereGeometry(.125,14,12),skin,0,1.52,.018);
  mesh(avatar,new T.SphereGeometry(.13,14,12,0,Math.PI*2,0,Math.PI*.46),hair,0,1.56,.011);
  mesh(avatar,new T.BoxGeometry(.27,.32,.12),denim,0,1.10,-.165);
  const limbs = [];
  for (const side of [-1,1]) {
    const leg = new T.Group(), arm = new T.Group();
    leg.position.set(side*.087,.85,0);
    arm.position.set(side*.21,1.25,0);
    avatar.add(leg,arm);
    mesh(leg,new T.CapsuleGeometry(.068,.62,4,10),denim,0,-.38,0);
    mesh(leg,new T.BoxGeometry(.13,.10,.23),shoes,0,-.8,.038);
    mesh(arm,new T.CapsuleGeometry(.055,.33,4,10),fabric,0,-.2,0);
    mesh(arm,new T.SphereGeometry(.052,10,8),skin,0,-.43,0);
    limbs.push({leg,arm,side});
  }
  return {avatar,limbs};
}

export function createExploreMode({scene,camera,canvas,container}) {
  const {avatar,limbs} = makeAvatar();
  scene.add(avatar);
  avatar.visible = false;
  const hud = document.createElement('div');
  hud.className = 'explore-hud';
  hud.hidden = true;
  hud.innerHTML = `
    <div class="explore-instructions viewer-glass">
      <span class="explore-touch">Thumbstick to move · Drag the scene to look</span>
      <span class="explore-mouse">WASD or arrow keys to move · Drag to look</span>
    </div>
    <div class="explore-stick" aria-hidden="true"><span></span></div>
    <button type="button" class="explore-run" aria-pressed="false">Run</button>`;
  container.append(hud);
  const stick = hud.querySelector('.explore-stick');
  const thumb = stick.firstElementChild;
  const run = hud.querySelector('.explore-run');
  const input = new T.Vector2(), velocity = new T.Vector3();
  const forward = new T.Vector3(), right = new T.Vector3(), motion = new T.Vector3();
  const feet = new T.Vector3(), local = new T.Vector3(), contact = new T.Vector3();
  const floorRay = new T.Raycaster();
  const focus = new T.Vector3(), cameraGoal = new T.Vector3(), cameraDir = new T.Vector3();
  const cameraRay = new T.Ray(), localRay = new T.Ray();
  const held = new Set();
  const movementKeys = new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']);
  let active = false, fast = false, stickPointer = null, looking = null;
  let yaw = 0, pitch = .35, fallSpeed = 0, stride = 0, boom = 3.5;
  let solids = [], floors = [], spawnPoint;

  function clearStick() {
    stickPointer = null;
    input.set(0,0);
    thumb.style.translate = '0 0';
  }
  function clearInput() {
    clearStick();
    held.clear();
    looking = null;
  }
  function moveStick(event) {
    const rect = stick.getBoundingClientRect();
    const reach = rect.width*.32;
    input.set((event.clientX-rect.x-rect.width/2)/reach,(event.clientY-rect.y-rect.height/2)/reach).clampLength(0,1);
    thumb.style.translate = `${input.x*reach}px ${input.y*reach}px`;
  }
  stick.addEventListener('pointerdown', event=>{
    if (stickPointer!==null) return;
    stickPointer = event.pointerId;
    stick.setPointerCapture(event.pointerId);
    moveStick(event);
  });
  stick.addEventListener('pointermove', event=>{if (event.pointerId===stickPointer) moveStick(event);});
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    stick.addEventListener(event, pointer=>{if (pointer.pointerId===stickPointer) clearStick();});
    canvas.addEventListener(event, pointer=>{if (pointer.pointerId===looking?.id) looking=null;});
  }
  run.onclick = ()=>{
    fast = !fast;
    run.setAttribute('aria-pressed',String(fast));
  };
  canvas.addEventListener('pointerdown',event=>{
    if (!active || looking || event.button!==0) return;
    looking = {id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if (!active || event.pointerId!==looking?.id) return;
    yaw -= (event.clientX-looking.x)*.007;
    pitch = T.MathUtils.clamp(pitch+(event.clientY-looking.y)*.006,-.15,.95);
    looking.x = event.clientX;
    looking.y = event.clientY;
  });
  addEventListener('keydown',event=>{
    const key = event.key.toLowerCase();
    if (!active || !movementKeys.has(key) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    held.add(key);
  });
  addEventListener('keyup',event=>held.delete(event.key.toLowerCase()));
  addEventListener('blur',clearInput);

  function blocked(x,y,z) {
    for (const {inverse,bounds} of solids) {
      local.set(x,y,z).applyMatrix4(inverse);
      if (local.y+1.48<=bounds.min.y || local.y+.18>=bounds.max.y) continue;
      const dx = local.x-T.MathUtils.clamp(local.x,bounds.min.x,bounds.max.x);
      const dz = local.z-T.MathUtils.clamp(local.z,bounds.min.z,bounds.max.z);
      if (dx*dx+dz*dz<radius*radius) return true;
    }
    return false;
  }
  function floorAt(x,y,z) {
    floorRay.set(local.set(x,y+stepHeight,z),down);
    return floorRay.intersectObjects(floors,false)[0]?.point.y ?? -Infinity;
  }
  function followCamera(dt) {
    focus.copy(feet).addScaledVector(up,1.25);
    cameraDir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    cameraRay.set(focus,cameraDir);
    let available = 3.5;
    for (const {inverse,bounds} of solids) {
      localRay.copy(cameraRay).applyMatrix4(inverse);
      if (localRay.intersectBox(bounds,contact)) {
        available = Math.min(available,Math.max(.32,contact.distanceTo(localRay.origin)-.16));
      }
    }
    boom = Math.min(available,T.MathUtils.damp(boom,available,9,dt));
    cameraGoal.copy(focus).addScaledVector(cameraDir,boom);
    camera.position.copy(cameraGoal);
    camera.lookAt(focus);
  }
  function update(dt) {
    if (!active || !dt) return;
    forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    right.set(Math.cos(yaw),0,-Math.sin(yaw));
    const axis = (positive,negative)=>Number(positive.some(key=>held.has(key)))-Number(negative.some(key=>held.has(key)));
    motion.copy(right).multiplyScalar(input.x+axis(['d','arrowright'],['a','arrowleft']));
    motion.addScaledVector(forward,-input.y+axis(['w','arrowup'],['s','arrowdown'])).clampLength(0,1);
    motion.multiplyScalar(fast || held.has('shift')?4.4:2.35);
    velocity.lerp(motion,1-Math.exp(-13*dt));

    const previousX = feet.x, previousZ = feet.z;
    const slices = Math.max(1,Math.ceil(velocity.length()*dt/.085));
    for (let i=0;i<slices;i++) {
      const x = feet.x+velocity.x*dt/slices, z = feet.z+velocity.z*dt/slices;
      for (const [testX,testZ] of [[x,feet.z],[feet.x,z]]) {
        const level = floorAt(testX,feet.y,testZ);
        const testY = Math.max(feet.y,level);
        if (blocked(testX,testY,testZ)) continue;
        feet.set(testX,testY,testZ);
      }
    }
    const level = floorAt(feet.x,feet.y,feet.z);
    fallSpeed -= 9.8*dt;
    feet.y = Math.max(level,feet.y+fallSpeed*dt);
    if (feet.y===level) fallSpeed = 0;
    if (feet.y<-4) {
      feet.copy(spawnPoint);
      fallSpeed = 0;
      velocity.set(0,0,0);
    }
    avatar.position.copy(feet);
    const speed = Math.hypot(feet.x-previousX,feet.z-previousZ)/dt;
    if (motion.lengthSq()>.03) {
      const heading = Math.atan2(motion.x,motion.z);
      const delta = Math.atan2(Math.sin(heading-avatar.rotation.y),Math.cos(heading-avatar.rotation.y));
      avatar.rotation.y += delta*(1-Math.exp(-15*dt));
    }
    stride += speed*4*dt;
    const swing = Math.sin(stride)*Math.min(.75,speed*.28);
    for (const {leg,arm,side} of limbs) {
      leg.rotation.x = swing*side;
      arm.rotation.x = -swing*side*.75;
    }
    followCamera(dt);
    avatar.visible = boom>.68;
  }

  return {
    get active() {return active;},
    start({spawn,heading,colliders,surfaces}) {
      scene.updateMatrixWorld(true);
      solids = colliders.map(mesh=>{
        mesh.geometry.computeBoundingBox();
        return {bounds:mesh.geometry.boundingBox,inverse:mesh.matrixWorld.clone().invert()};
      });
      floors = surfaces;
      feet.copy(spawn);
      const level = floorAt(feet.x,feet.y,feet.z);
      if (Number.isFinite(level)) feet.y = level;
      spawnPoint = feet.clone();
      yaw = Math.atan2(-heading.x,-heading.z);
      pitch = .35;
      boom = 3.5;
      avatar.rotation.y = Math.atan2(heading.x,heading.z);
      avatar.position.copy(feet);
      fast = false;
      run.setAttribute('aria-pressed','false');
      fallSpeed = stride = 0;
      velocity.set(0,0,0);
      active = avatar.visible = true;
      hud.hidden = false;
      followCamera(1);
    },
    update,
    stop() {
      active = avatar.visible = false;
      hud.hidden = true;
      clearInput();
    },
  };
}

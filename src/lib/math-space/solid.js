import { OrthographicCamera, Vector3 } from "three";

export function makeSolidView() {
  const camera = new OrthographicCamera();
  const up = new Vector3(0, 0, 1);
  let yaw = .8, pitch = .55, width = 0, height = 0, zoom=1;
  function update(w, h) {
    width = w;
    height = h;
    const scale = 4.8 / Math.min(w,h) * 2 / zoom;
    Object.assign(camera, {left:-w*scale/2,right:w*scale/2,bottom:-h*scale/2,top:h*scale/2,near:.1,far:120});
    camera.position.set(20*Math.cos(yaw)*Math.cos(pitch),20*Math.sin(yaw)*Math.cos(pitch),20*Math.sin(pitch));
    camera.up.copy(up);
    camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  return {
    update,
    orbit(dx, dy) {
      yaw -= dx * .012;
      pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * .012));
    },
    zoom(factor){zoom=Math.max(.15,Math.min(8,zoom*factor));},
    setView(name){
      [yaw,pitch]=({top:[-Math.PI/2,Math.PI/2-.0001],front:[-Math.PI/2,.002],side:[0,.002]})[name]??[.8,.55];
      if(name==="reset")zoom=1;
    },
    frontFace(ps,center){
      const a=new Vector3(...ps[0]),b=new Vector3(...ps[1]).sub(a),c=new Vector3(...ps[2]).sub(a);
      const normal=b.cross(c);
      if(normal.dot(a.clone().sub(new Vector3(...center)))<0)normal.negate();
      return normal.dot(camera.position)>1e-8;
    },
    project(point) {
      const p = new Vector3(...point).project(camera);
      return [(p.x + 1)*width/2, (1 - p.y)*height/2];
    },
    directions(){
      const origin=new Vector3(0,0,0).project(camera);
      const scale=Math.min(width,height)*zoom/9.6;
      return [[1,0,0],[0,1,0],[0,0,1]].map(axis=>{
        const end=new Vector3(...axis).project(camera).sub(origin);
        return [end.x*width/2/scale,-end.y*height/2/scale];
      });
    },
    unproject(x, y, fixed = [0,0,0]) {
      const X = x / width * 2 - 1, Y = 1 - y / height * 2;
      const a = new Vector3(X,Y,-1).unproject(camera);
      const b = new Vector3(X,Y,1).unproject(camera);
      const d=b.clone().sub(a).toArray();
      const axis=Math.abs(d[2])>Math.max(Math.abs(d[0]),Math.abs(d[1]))*.35?2:Math.abs(d[0])>Math.abs(d[1])?0:1;
      if(Math.abs(d[axis])<1e-7)return null;
      return a.lerp(b,(fixed[axis]-a.getComponent(axis))/d[axis]).toArray();
    }
  };
}

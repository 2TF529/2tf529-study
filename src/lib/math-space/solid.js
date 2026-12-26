import { OrthographicCamera, Vector3 } from "three";

export function makeSolidView() {
  const camera = new OrthographicCamera();
  const up = new Vector3(0, 0, 1);
  let yaw = .8, pitch = .55, width = 0, height = 0;
  function update(w, h) {
    width = w;
    height = h;
    const scale = 4.8 / Math.min(w,h) * 2;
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
    project(point) {
      const p = new Vector3(...point).project(camera);
      return [(p.x + 1)*width/2, (1 - p.y)*height/2];
    },
    unproject(x, y, z = 0) {
      const X = x / width * 2 - 1, Y = 1 - y / height * 2;
      const a = new Vector3(X,Y,-1).unproject(camera);
      const b = new Vector3(X,Y,1).unproject(camera);
      if (Math.abs(b.z-a.z) < 1e-7) return null;
      const p = a.lerp(b,(z-a.z)/(b.z-a.z));
      return [p.x,p.y,z];
    }
  };
}

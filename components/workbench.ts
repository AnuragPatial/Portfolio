import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Stage = "cover" | "assembly";
export function mount(
  host: HTMLDivElement,
  stage: Stage,
  select: (n: number) => void,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const assembly = stage === "assembly";
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });

  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  const desk = group(scene),
    pad = group(scene),
    base = group(pad),
    board = group(pad),
    top = group(pad),
    keys = group(pad);
  const shapes = new Map<string, T.BufferGeometry>(),
    materials = new Map<string, T.Material>();
  function surface(color: string, metalness = 0, roughness = 0.52) {
    const key = [color, metalness, roughness].join();
    if (!materials.has(key))
      materials.set(
        key,
        new T.MeshStandardMaterial({ color, metalness, roughness }),
      );
    return materials.get(key)!;
  }
  function mesh(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  function block(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    mat: T.Material,
  ) {
    const id = [w, h, d, r].join();
    if (!shapes.has(id))
      shapes.set(
        id,
        r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      );
    return mesh(parent, shapes.get(id)!, mat, x, y, z);
  }
  function disk(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    mat: T.Material,
  ) {
    return mesh(parent, new T.CylinderGeometry(r, r, h, 48), mat, x, y, z);
  }
  function print(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    text: string,
    color: string,
    background = "",
    angle = -Math.PI / 2,
  ) {
    const c = document.createElement("canvas");
    c.width = w > 3 ? 768 : 256;
    c.height = Math.max(32, Math.round((c.width * h) / w));
    const ctx = c.getContext("2d")!;
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold " + Math.floor(c.height * 0.78) + "px Arial, sans-serif";
    ctx.fillText(text, c.width / 2, c.height * 0.53, c.width * 0.96);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const m = mesh(
      parent,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map,
        transparent: !background,
        depthWrite: !!background,
      }),
      x,
      y,
      z,
    );
    m.rotation.x = angle;
    return m;
  }
  const alloy = surface("#acaba5", 0.55, 0.3),
    black = surface("#151618"),
    carbon = surface("#383b40", 0.18),
    chalk = surface("#e7e2d6"),
    orange = surface("#ff5215"),
    copper = surface("#ee9850", 0.28),
    dark = surface("#080909"),
    led = new T.MeshBasicMaterial({ color: "#ff632d" });
  const sun = new T.DirectionalLight(0xfff2dc, 3.1);
  sun.position.set(-4, 7, 2);
  const rim = new T.DirectionalLight(0xc6dcff, 2.8);
  rim.position.set(1, 2, -5);
  scene.add(sun, rim, new T.HemisphereLight(0xffffff, 0x776b63, 1.18));
  // Machined shell, PCB and individual switch housings.
  block(base, 0, -0.35, 0, 5.48, 0.45, 4.28, 0.18, carbon);
  block(base, 0, -0.23, 0, 5.5, 0.08, 4.3, 0.04, alloy);
  block(board, 0, -0.09, 0, 5.32, 0.14, 4.1, 0.06, surface("#184139"));
  block(top, 0, 0.07, 0, 5.48, 0.26, 4.28, 0.12, alloy);
  block(top, 0, 0.19, 0.51, 5.11, 0.07, 3.09, 0.035, dark);
  const labels = [
    "AP",
    "⌘",
    "{ }",
    "/",
    "F1",
    "01",
    "02",
    "03",
    "04",
    "05",
    "<",
    ">",
    "—",
    "+",
    "↵",
  ];
  const caps: T.Group[] = [];
  for (let i = 0; i < 15; i++) {
    const x = (i % 5) - 2,
      z = Math.floor(i / 5) - 0.5;
    block(board, x, -0.008, z, 0.6, 0.07, 0.62, 0.02, black);
    block(board, x, 0.068, z, 0.28, 0.12, 0.28, 0.025, copper);
    block(board, x + 0.34, -0.011, z, 0.024, 0.025, 1, 0, copper);
    const cap = group(keys, x, 0, z);
    caps.push(cap);
    const light = i > 4 && i < 10;
    block(
      cap,
      0,
      0.39,
      0,
      0.946,
      0.38,
      0.946,
      0.085,
      i === 0 ? orange : light ? chalk : carbon,
    );
    block(
      cap,
      0,
      0.565,
      0,
      0.852,
      0.12,
      0.852,
      0.059,
      i === 0 ? orange : light ? chalk : carbon,
    );
    print(
      cap,
      0,
      0.627,
      0,
      0.71,
      i === 0 ? 0.51 : 0.29,
      labels[i],
      light || !i ? "#151515" : "#fffdf0",
    );
  }
  block(top, -0.66, 0.212, -1.52, 3.79, 0.09, 0.82, 0.045, black);
  print(top, -1.37, 0.261, -1.52, 2.1, 0.29, "PATIAL   /   P—01", "#fff8e4");
  for (let i = 0; i < 11; i++)
    block(
      top,
      0.05 + i * 0.082,
      0.269,
      -1.52,
      0.042,
      0.015,
      0.33 - i * 0.013,
      0,
      i < 7 ? led : carbon,
    );
  disk(top, 1.97, 0.27, -1.49, 0.5, 0.18, black);
  disk(top, 1.97, 0.49, -1.49, 0.435, 0.41, carbon);
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20;
    block(
      top,
      1.97 + 0.433 * Math.sin(a),
      0.49,
      -1.49 + 0.433 * Math.cos(a),
      0.032,
      0.39,
      0.022,
      0,
      black,
    ).rotation.y = a;
  }
  disk(top, 1.97, 0.7, -1.49, 0.423, 0.025, alloy);
  block(top, 1.97, 0.719, -1.79, 0.045, 0.02, 0.2, 0, orange);
  for (const x of [-2.64, 2.64])
    for (const z of [-1.97, 1.97]) disk(top, x, 0.196, z, 0.046, 0.015, black);
  const monitor = group(desk, 0, 0, -4.5),
    journal = group(desk, -5, -0.5, 0.25),
    phone = group(desk, 4.2, -0.45, -0.85),
    card = group(desk, 5, -0.4, 2);
  block(desk, 0, -0.77, -1, 15, 0.36, 10, 0.18, surface("#26282a"));
  block(monitor, 0, 0, 0, 1.25, 2, 0.36, 0.08, alloy);
  block(monitor, 0, 2.5, 0, 8, 4.35, 0.3, 0.14, carbon);
  block(monitor, 0, 2.5, 0.15, 7.8, 4.15, 0.05, 0.02, black);
  print(monitor, 0, 2.5, 0.19, 7.6, 3.95, "Work.", "#191916", "#ff652d", 0);
  const display = new T.MeshBasicMaterial({ transparent: true, opacity: 0 });
  const screen = mesh(
    monitor,
    new T.PlaneGeometry(7.6, 3.95),
    display,
    0,
    2.5,
    0.2,
  );
  screen.visible = false;
  function loadDisplay() {
    const photo = new T.TextureLoader().load(
      "/projects/street-bill.jpg",
      () => {
        if (disposed) {
          photo.dispose();
          return;
        }
        photo.colorSpace = T.SRGBColorSpace;
        photo.repeat.y = Math.min(
          1,
          ((photo.image.width / photo.image.height) * 3.95) / 7.6,
        );
        photo.offset.y = 1 - photo.repeat.y;
        display.map = photo;
        display.needsUpdate = true;
        screen.visible = true;
        request();
      },
    );
  }
  journal.rotation.y = 0.15;
  block(journal, 0, 0, 0, 3, 0.21, 4.4, 0.09, chalk);
  block(journal, 1.12, 0.12, 0, 0.13, 0.04, 4.39, 0, black);
  print(journal, -0.18, 0.11, -1, 2.12, 0.5, "Field notes", "#212224");
  for (let i = 0; i < 8; i++)
    block(journal, -0.24, 0.11, i * 0.19, 1.92, 0.01, 0.012, 0, alloy);
  phone.rotation.y = -0.15;
  block(phone, 0, 0, 0, 1.8, 0.31, 3.45, 0.15, alloy);
  block(phone, 0, 0.15, 0, 1.72, 0.08, 3.37, 0.04, black);
  print(phone, 0, 0.2, 0, 1.55, 0.37, "FocusGuard", "#ff8555");
  card.rotation.y = -0.22;
  block(card, 0, 0, 0, 2.96, 0.08, 1.68, 0.04, orange);
  print(card, 0, 0.048, 0, 2.35, 0.57, "Contact ↗", "#141412");
  // Soft contacts keep the objects grounded without a second shadow render.
  const gradient = document.createElement("canvas");
  gradient.width = gradient.height = 128;
  const ctx = gradient.getContext("2d")!;
  ctx.shadowBlur = 9;
  ctx.shadowColor = "#000";
  ctx.fillStyle = "#000";
  ctx.fillRect(12, 12, 104, 104);
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(gradient),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  for (const [x, z, w, d, angle] of [
    [0, 0, 6.98, 5.5, 0],
    [-5, 0.25, 3.9, 5.5, 0.15],
    [4.2, -0.85, 2.35, 4.4, -0.15],
    [5, 2, 3.74, 2.14, -0.22],
  ]) {
    const shadow = mesh(
      desk,
      new T.PlaneGeometry(w, d),
      shade,
      x + 0.05,
      -0.58,
      z + 0.05,
    );
    shadow.rotation.order = "YXZ";
    shadow.rotation.set(-Math.PI / 2, angle, 0);
  }
  const targets = [monitor, pad, journal, phone, card];
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  let frame = 0,
    over = false,
    down = false,
    start = 0,
    drag = 0,
    turn = 0,
    tilt = 0,
    pressed = -1,
    disposed = false;
  let loading = false;
  function draw() {
    frame = 0;
    if (!over || document.hidden || disposed) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const mobile = matchMedia("(max-width:700px)").matches;
    const tablet =
      !mobile &&
      (matchMedia("(max-width:1100px)").matches ||
        matchMedia("(pointer:coarse) and (min-width:1101px)").matches);
    const track = host.closest(".track")!;
    const rect = track.getBoundingClientRect();
    const progress =
      innerHeight <= 590 ||
      track.classList.contains("still") ||
      rect.height <= innerHeight + 1
        ? 0
        : Math.min(
            1,
            Math.max(0, -rect.top / Math.max(1, rect.height - innerHeight)),
          );
    const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
    const wide = assembly || mobile ? 0 : tablet ? 1 : smooth(progress / 0.62);
    const close =
      tablet || assembly || mobile ? 0 : smooth((progress - 0.56) / 0.44);
    if (close > 0 && !loading) {
      loading = true;
      loadDisplay();
    }
    display.opacity = smooth((close - 0.24) / 0.55);
    const split = assembly ? Number(host.dataset.split || 0) : 0;
    desk.visible = wide > 0.14;
    desk.position.y = -6 * (1 - smooth((wide - 0.14) / 0.4));
    base.position.y = -split * 1.48;
    board.position.y = -split * 0.56;
    top.position.y = split * 0.49;
    keys.position.y = split * 1.52;
    pad.rotation.y = (0.52 + tilt * 0.1) * (1 - wide) + turn;
    caps.forEach((cap, i) => (cap.position.y = i === pressed ? -0.14 : 0));
    const distance = Math.max(12, 12.4 / (w / h)) + (assembly ? 2 : 0);
    const radius = distance * (1 - wide) + Math.max(22, 29 / (w / h)) * wide;
    const pitch =
      (assembly ? 0.5 : mobile ? 0.89 : 0.76) + wide * (tablet ? 0.39 : 0.16);
    camera.aspect = w / h;
    camera.position.set(
      0,
      radius * Math.sin(pitch),
      radius * Math.cos(pitch) - wide * 1.4,
    );
    camera.position.lerp(new T.Vector3(0, 2.55, 3.35), close);
    camera.lookAt(0, wide * 0.3 + close * 2.2, -wide * 1.4 - close * 3.1);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    canvas.style.opacity = "1";
    host.classList.add("rendered");
  }
  function request() {
    if (!frame && over && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, host.clientWidth < 600 ? 1.25 : 1.5),
    );
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    request();
  });
  const observer = new IntersectionObserver(([e]) => {
    over = e.isIntersecting;
    request();
  });
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    );
    ray.setFromCamera(pointer, camera);
    scene.updateMatrixWorld();
    const obj = ray
      .intersectObjects(desk.visible ? targets : [pad], true)
      .find((h) => h.object.visible)?.object;
    return (list: T.Object3D[]) =>
      list.findIndex((item) => obj && item.getObjectById(obj.id));
  }
  function press(e: PointerEvent) {
    down = true;
    start = e.clientX;
    drag = turn;
    pressed = hit(e)(caps);
    canvas.setPointerCapture(e.pointerId);
    request();
  }
  function move(e: PointerEvent) {
    if (down) turn = drag + (e.clientX - start) * 0.009;
    else if (
      e.pointerType === "mouse" &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      tilt = e.offsetX / host.clientWidth - 0.5;
    request();
  }
  function release(e: PointerEvent) {
    if (down && e.type === "pointerup" && Math.abs(start - e.clientX) < 7) {
      const index = hit(e)(targets);
      if (index >= 0) select(index);
    }
    pressed = -1;
    down = false;
    request();
  }
  function lost() {
    canvas.style.opacity = "0";
    host.classList.remove("rendered");
    host.classList.add("static-model");
  }
  canvas.style.opacity = "0";
  host.appendChild(canvas);
  resize.observe(host);
  observer.observe(host);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", () => {
    host.classList.remove("static-model");
    request();
  });
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  host.addEventListener("adjust", request);
  window.addEventListener("scroll", request, { passive: true });
  document.addEventListener("visibilitychange", request);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", request);
    host.removeEventListener("adjust", request);
    document.removeEventListener("visibilitychange", request);
    canvas.remove();
    host.classList.remove("rendered");
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    renderer.dispose();
  };
}

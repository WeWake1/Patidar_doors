"""PROTOTYPE round 6 · what stands behind the home page's five doorways (the owner, 26 Dec 2026, on the first set, cut
from five unrelated films: "They look too messy, I want you to come up with better ones when the main animation is
done and all the doors open").

One set, so five open doors read as one picture: the same bare room, the same light from the same side, the same line
where the floor meets the wall, the same locked camera. One thing stands in each, and does one slow thing as its door
opens, then rests:
  timbers   a log, upright, opens like a pair of doors: bark outside, matched teak grain inside
  doors     a door turns round, and its other side is another door
  ply       a stack of six sheets, 6 to 25 mm, rises apart in the air
  wpc       a WPC door stands in water while it rains (a seamless loop: the rain never stops)
  nfc       a board rises out of a heap of rice husk

The camera stands where the page's own camera stands (8 m from the wall, eye height), so the room's floor carries on
from the studio's. The page hangs the picture FAR behind the wall and slides it as you pass (src/reboot/r6/ways.ts).

  blender -b --factory-startup --python tools/render/r6/rooms.py -- --room timbers --out <dir> --size 640x1216
      [--count 84] [--look hue|day|dark] [--frames 0-83] [--test]
"""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "r3"))
import common as C  # noqa: E402

ap = C.argparse.ArgumentParser()
ap.add_argument("--room", required=True, choices=["timbers", "doors", "ply", "wpc", "nfc"])
ap.add_argument("--look", default="hue", choices=["hue", "day", "dark"])
ap.add_argument("--count", type=int, default=84)
ap.add_argument("--exposure", type=float, default=0.0)
ap.add_argument("--wall", default="")
opt, _ = ap.parse_known_args(C.argv)
N = opt.count
FPS = 30
C.setup_cycles(exposure=opt.exposure, bounces=8)
import bmesh  # noqa: E402
import bpy  # noqa: E402
import numpy as np  # noqa: E402
import doorkit as D  # noqa: E402
import kit3 as K  # noqa: E402
from mathutils import Matrix, Vector, noise  # noqa: E402

scene = C.scene
rng = random.Random(5)

# ------------------------------------------------------------------ the picture: the doorway, seen from the page's camera
EYE, BACK, FAR = 1.35, 8.0, 1.6     # the eye's height, how far it stands from the wall, how far behind it the picture hangs
DOOR_W, DOOR_H = 0.98, 2.1
LOOSE_X, LOOSE_Y = 1.2, 1.04        # a little more than the doorway shows (ways.ts: LOOSE)
T = FAR / BACK
VIEW_W = DOOR_W * (1 + T) * LOOSE_X
VIEW_H = DOOR_H * (1 + T) * LOOSE_Y
VIEW_Z = DOOR_H / 2 + (DOOR_H / 2 - EYE) * T
OBJ_Y = FAR
WALL_Y = 3.0

HUE = {"timbers": "#33483C", "doors": "#8E4B38", "ply": "#4D6A70", "wpc": "#3B4347", "nfc": "#5E3A48"}
wall_hex = opt.wall or {"hue": HUE[opt.room], "day": "#DAD8D3", "dark": "#262827"}[opt.look]


def room():
    m = K.white_wall("room", wall_hex, bump=0.35)
    f = D.plaster("floor", wall_hex, rough=0.55 if opt.look != "day" else 0.7, bump=0.03)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, WALL_Y, 2.0), rotation=(math.pi / 2, 0, 0))
    w = bpy.context.active_object
    w.scale = (12, 6, 1)
    w.data.materials.append(m)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 1.0, 0))
    fl = bpy.context.active_object
    fl.scale = (12, 8, 1)
    fl.data.materials.append(f)
    return w, fl


wall, floor = room()


def light():
    """One sun for the whole row, high from the front left through a tall slot, so it lies across every room at the
    same slant; the studio's own soft daylight comes in at the doorway."""
    if opt.look == "dark":
        C.world_color("#FFFFFF", 0.03)
        sp = K.spot("top", (-0.5, OBJ_Y - 1.6, 4.4), (0.0, OBJ_Y, 0.8), 900, "#FFF1DE", 34, 0.9, 0.16)
        C.area("door", (0, -0.9, 1.6), 1.6, 26, "#FFF6EC", (0, OBJ_Y, 0.9), size_y=2.0)
        C.area("rim", (0.9, WALL_Y - 0.1, 3.4), 0.5, 40, "#FFFFFF", (0, OBJ_Y, 0.9))
        return sp
    C.world_color("#F4F1EC", 0.34 if opt.look == "hue" else 0.5)
    a = C.area("door", (0.35, -1.3, 1.7), 2.2, 60 if opt.look == "hue" else 42, "#FFFAF3", (0, OBJ_Y, 0.8), size_y=2.4)
    a.visible_camera = False
    a.visible_glossy = opt.room not in ("wpc", "doors")          # it would lie on a varnished face as a haze
    s = C.sun("sun", 5.2, "#FFEBCF", 1.4)
    if opt.room == "wpc":                             # a rainy day: the same slant, cooler and weaker, so the grey door stays grey
        a.data.energy, a.data.color = 34, C.srgb("#DCE8F2")
        s.data.energy, s.data.color = 3.0, C.srgb("#E4EDF5")
    C.aim_sun(s, 47, 57)
    # the slot: two flags, never seen, leaving a band of sun
    to_sun = -(s.rotation_euler.to_matrix() @ Vector((0, 0, -1)))
    for side, off in ((-1, -2.62), (1, 2.62)):
        bpy.ops.mesh.primitive_plane_add(size=1)
        p = bpy.context.active_object
        p.scale = (4.2, 9, 1)
        p.rotation_euler = to_sun.to_track_quat("Z", "Y").to_euler()
        right = p.rotation_euler.to_matrix() @ Vector((1, 0, 0))
        p.location = Vector((0.05, OBJ_Y, 1.0)) + to_sun * 4.0 + right * off
        p.visible_camera = p.visible_glossy = p.visible_diffuse = False
        p.data.materials.append(D.flat("flag", "#000000"))
    return s


light()

cam = C.camera(50)
cam.location = (0, -BACK, EYE)
cam.rotation_euler = (math.pi / 2, 0, 0)
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 24.0
cam.data.lens = 24.0 * (BACK + FAR) / VIEW_H
cam.data.shift_y = (VIEW_Z - EYE) / VIEW_H
cam.data.dof.use_dof = False

anim = []            # (owner, path) to keyframe in every frame


def key(ob, *paths):
    for p in paths or ("location", "rotation_euler"):
        anim.append((ob, p))


def span(t, a, b):
    return C.ease_in_out(min(max((t - a) / (b - a), 0.0), 1.0))


# ================================================================== timbers: a log that opens like a pair of doors
def timbers():
    TE = os.path.join(C.TEXTURES, "TreeEnd003", "TreeEnd003_2K-JPG_")
    im = bpy.data.images.load(TE + "Opacity.jpg", check_existing=True)
    w, h = im.size
    mask = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[..., 0] > 0.5
    ys, xs = np.nonzero(mask)
    cx, cy = xs.mean(), ys.mean()
    rs = []
    for a in np.linspace(0, 2 * math.pi, 360, endpoint=False):
        r = 0
        while 0 <= int(cx + r * math.cos(a)) < w and 0 <= int(cy + r * math.sin(a)) < h and mask[int(cy + r * math.sin(a)), int(cx + r * math.cos(a))]:
            r += 1
        rs.append(r)
    rs = np.convolve(np.r_[rs[-6:], rs, rs[:6]], np.ones(13) / 13, mode="same")[6:-6]
    rs = rs / rs.mean()
    R0, H = 0.215, 1.78

    def radius(th, z):
        k = (th % (2 * math.pi)) / (2 * math.pi) * 360
        i = int(k)
        o = rs[i % 360] * (1 - (k - i)) + rs[(i + 1) % 360] * (k - i)
        lump = noise.noise(Vector((math.cos(th) * 1.3, math.sin(th) * 1.3, z * 1.1))) * 0.05
        flare = 0.16 * math.exp(-z / 0.16)
        return R0 * (0.55 + 0.45 * o) * (1.03 - 0.05 * z / H + lump + flare)

    bark = D.wood("bark", "Bark014", tile_m=0.75, sat=0.75, val=0.62, rough=(0.75, 0.95), normal=1.6, var=0.0,
                  per_object=False)
    raw = D.teak("heart", "raw", val=0.98, sat=1.12, per_object=False, tile_m=1.9)
    # the sapwood: a paler band down both edges of the cut, then the bark's dark line
    n, l = raw.node_tree.nodes, raw.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    src = next(k for k in l if k.to_node == b and k.to_socket.name == "Base Color").from_socket
    at = n.new("ShaderNodeAttribute")
    at.attribute_name = "edge"
    ramp = n.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.74, (0, 0, 0, 1)
    els[1].position, els[1].color = 0.84, (1, 1, 1, 1)
    l.new(at.outputs["Fac"], ramp.inputs["Fac"])
    mx = n.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.blend_type = "SCREEN"
    fac = n.new("ShaderNodeMath")
    fac.operation = "MULTIPLY"
    fac.inputs[1].default_value = 0.42
    l.new(ramp.outputs["Color"], fac.inputs[0])
    l.new(fac.outputs[0], mx.inputs["Factor"])
    l.new(src, D._sock(mx, "A", "RGBA"))
    D._sock(mx, "B", "RGBA").default_value = (*C.srgb("#E9CF9F"), 1)
    dk = n.new("ShaderNodeMix")
    dk.data_type = "RGBA"
    lim = n.new("ShaderNodeMath")
    lim.operation = "GREATER_THAN"
    lim.inputs[1].default_value = 0.955
    l.new(at.outputs["Fac"], lim.inputs[0])
    l.new(lim.outputs[0], dk.inputs["Factor"])
    l.new(D._out(mx, "RGBA"), D._sock(dk, "A", "RGBA"))
    D._sock(dk, "B", "RGBA").default_value = (*C.srgb("#3A2A1E"), 1)
    l.new(D._out(dk, "RGBA"), b.inputs["Base Color"])

    NT, NZ = 90, 110
    hinges = []
    for side in (-1, 1):
        # the left half is x < 0; the cut is the plane x = 0; it hinges at the back, on the bark
        bm = bmesh.new()
        uv = bm.loops.layers.uv.verify()
        ed = bm.verts.layers.float.new("edge")
        th0 = math.pi / 2 if side < 0 else -math.pi / 2
        rings = []
        for j in range(NZ + 1):
            z = H * j / NZ
            ring = []
            for i in range(NT + 1):
                th = th0 + math.pi * i / NT
                r = radius(th, z)
                ring.append(bm.verts.new((0.0 if i in (0, NT) else r * math.cos(th), r * math.sin(th), z)))
            rings.append(ring)
        # the cut face in strips, so the edge band follows the log's outline
        NS = 24
        cuts = []
        for j in range(NZ + 1):
            a, c = rings[j][0].co, rings[j][NT].co
            row = []
            for s in range(NS + 1):
                v = bm.verts.new(a.lerp(c, s / NS))
                v[ed] = abs(2 * s / NS - 1)
                row.append(v)
            cuts.append(row)
        back_y = radius(math.pi / 2, H * 0.5)
        for j in range(NZ):
            for i in range(NT):
                f = bm.faces.new((rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i]))
                f.material_index, f.smooth = 0, True
                for lp in f.loops:
                    co = lp.vert.co
                    a_ = math.atan2(co.y, co.x)
                    lp[uv].uv = (co.z, (a_ + 2 * math.pi if side < 0 and a_ < 0 else a_) * R0)   # fissures up the log
            for s in range(NS):
                f = bm.faces.new((cuts[j][s], cuts[j][s + 1], cuts[j + 1][s + 1], cuts[j + 1][s]))
                f.material_index = 1
                for lp in f.loops:
                    lp[uv].uv = (lp.vert.co.y, lp.vert.co.z + 0.06)          # the same on both halves: matched
        top = bm.faces.new(rings[NZ])
        top.material_index = 1
        bmesh.ops.recalc_face_normals(bm, faces=[f for f in bm.faces])
        me = bpy.data.meshes.new(f"half_{side}")
        bm.to_mesh(me)
        bm.free()
        # recalc on open shells can flip the cut: point it at the other half
        for p in me.polygons:
            if p.material_index == 1 and abs(p.normal.z) < 0.5 and p.normal.x * side > 0:
                p.flip()
            elif p.material_index == 0 and p.normal.x * p.center.x + p.normal.y * p.center.y < 0:
                p.flip()
        me.materials.append(bark)
        me.materials.append(raw)
        ob = bpy.data.objects.new(f"half_{side}", me)
        scene.collection.objects.link(ob)
        hg = D.empty(f"hinge_{side}")
        hg.location = (0, OBJ_Y + 0.1 + back_y * 0.7, 0)
        ob.parent = hg
        ob.location = (0, -back_y * 0.7, 0)
        key(hg)
        hinges.append((side, hg))

    def place(t):
        o = span(t, 0.04, 0.96)
        for side, hg in hinges:
            hg.rotation_euler = (0, 0, side * math.radians(0.5 + 71.5 * o))
            hg.location.x = side * 0.012 * o
    return place


# ================================================================== doors: one door, and on its back another
def doors():
    H = 1.86
    faces = [K.photo_door(i, height=H, thickness=0.045, gloss=0.12) for i in ("mahagony-ab-door", "korean-membrane-door")]
    piv = D.empty("turn")
    piv.location = (0, OBJ_Y, 0.0)
    wid = 0.86
    for k, (ob, w) in enumerate(faces):
        ob.parent = piv
        ob.scale.x = wid / w
        ob.scale.y = 0.5
        ob.rotation_euler = (0, 0, math.pi * k)
        ob.location = (0, -0.0225 if k == 0 else 0.0225, 0.012)
    key(piv)

    def place(t):
        piv.rotation_euler = (0, 0, math.radians(-168 + 180 * span(t, 0.0, 1.0)))
    return place


# ================================================================== ply: six sheets, rising apart
def ply():
    def mats(i, tint, val, cross):
        face = D.wood(f"face{i}", "teak_veneer", sat=0.62, val=val, hue=0.515, rough=(0.5, 0.7), tint=tint)
        a = D.wood(f"long{i}", "Wood087", tile_m=0.08, sat=0.7, val=0.98, hue=0.51, rough=(0.6, 0.8), normal=0.7, tint="#F3E2C6")
        c = D.wood(f"cross{i}", "Wood087", tile_m=0.05, sat=1.2, val=cross, hue=0.495, rough=(0.65, 0.85), normal=0.9, tint="#C79C74")
        return face, a, c

    SHEETS = [(25, 11, "#E9D2AC"), (18, 9, "#C99672"), (16, 9, "#E7CFA8"), (12, 7, "#EED9B6"), (9, 5, "#D9B78E"), (6, 3, "#EBD5AE")]
    L, W = 430.0, 350.0         # offcuts, shown one and a half times their size so the edges read
    glue = D.flat("glue", "#4A3322", 0.7)
    root = D.empty("tilt")
    root.location = (0, OBJ_Y, 0.98)
    root.rotation_euler = (math.radians(24), 0, 0)
    root.scale = (1.5,) * 3
    plan = D.empty("plan", (0, 0, 0), root)
    plan.rotation_euler = (0, 0, math.radians(33))
    sheets = []
    total = sum(s[0] for s in SHEETS)
    z = -total / 2
    for i, (th, plies, tint) in enumerate(SHEETS):
        face, long_, cross = mats(i, tint, 1.08, 0.66)
        sh = D.empty(f"sheet_{i}", (0, 0, 0), plan)
        ft = 1.0
        inner = (th - 2 * ft) / (plies - 2)
        zz = -th / 2
        for k in range(plies):
            t = ft if k in (0, plies - 1) else inner
            mat = face if k in (0, plies - 1) else (cross if k % 2 else long_)
            D.box(f"p{i}_{k}", (L, W, t - 0.25), (0, 0, zz + t / 2), mat, "x" if k % 2 == 0 else "y", 0.12, sh, segments=1)
            zz += t
        D.box(f"g{i}", (L - 1.2, W - 1.2, th - 1.2), (0, 0, 0), glue, "x", 0, sh)
        base = (z + th / 2) / 1000
        z += th
        sheets.append((sh, base))
        key(sh)

    def place(t):
        n = len(sheets)
        for i, (sh, base) in enumerate(sheets):
            c = (i - (n - 1) / 2)
            o = span(t, 0.02 + 0.05 * abs(c), 0.86 + 0.04 * abs(c))
            sh.location = (0, 0, base + c * 0.17 * o)
            sh.rotation_euler = (0, 0, math.radians(-c * 7.0 * (1 - o)))
    return place


# ================================================================== wpc: a door in the rain, standing in water
def wpc():
    ob, w = K.photo_door("wpc-cnc-door", height=1.82, thickness=0.04, gloss=0.5)
    ob.location = (0, OBJ_Y + 0.1, 0.0)
    ob.rotation_euler = (0, 0, math.radians(-14))
    dur = N / FPS
    # the pool: a dark basin under a sheet of water, stirred by drops that come round with the film
    floor.location.z = -0.05
    X0, X1, Y0, Y1, ST = -1.1, 1.1, -0.9, WALL_Y, 0.009
    nx, ny = int((X1 - X0) / ST), int((Y1 - Y0) / ST)
    gx, gy = np.meshgrid(np.linspace(X0, X1, nx + 1), np.linspace(Y0, Y1, ny + 1))
    co = np.stack([gx, gy, np.zeros_like(gx)], -1).reshape(-1, 3).astype(np.float32)
    idx = np.arange((nx + 1) * (ny + 1)).reshape(ny + 1, nx + 1)
    quads = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new("water")
    me.from_pydata(co.tolist(), [], quads.tolist())
    me.polygons.foreach_set("use_smooth", np.ones(len(quads), dtype=bool))
    pool = bpy.data.objects.new("water", me)
    scene.collection.objects.link(pool)
    m = bpy.data.materials.new("water")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*[v * 0.35 for v in C.srgb(wall_hex)], 1)
    b.inputs["Roughness"].default_value = 0.03
    b.inputs["Specular IOR Level"].default_value = 0.8
    b.inputs["Coat Weight"].default_value = 1.0
    b.inputs["Coat Roughness"].default_value = 0.02
    me.materials.append(m)
    drops = [(rng.uniform(-0.8, 0.8), rng.uniform(-0.6, 2.7), rng.uniform(0, dur), rng.uniform(0.7, 1.3)) for _ in range(46)]

    def surface(sec):
        z = np.zeros(gx.shape, dtype=np.float32)
        for dx, dy, t0, a in drops:
            age = (sec - t0) % dur
            if age > 1.9:
                continue
            r = np.hypot(gx - dx, gy - dy)
            front = 0.34 * age
            env = np.exp(-(((r - front) / 0.045) ** 2)) * math.exp(-age * 1.7) * min(age / 0.05, 1.0)
            z += a * 0.0068 * env * np.cos((r - front) * 2 * math.pi / 0.046)
        c = co.copy()
        c[:, 2] = z.reshape(-1)
        me.vertices.foreach_set("co", c.reshape(-1))
        me.update()

    # the rain: thin streaks that fall one whole field's height in a loop
    V = 6.0
    field = V * dur
    strands = []
    bm = bmesh.new()
    for _ in range(int(260 * field / 4)):
        x, y, z0 = rng.uniform(-1.0, 1.0), rng.uniform(0.15, 2.7), rng.uniform(0, field)
        if abs(x) < 0.5 and 1.55 < y < 1.9:
            continue
        ln, r = rng.uniform(0.2, 0.34), 0.0008         # as long as a drop falls while a shutter is open
        for zz in (z0, z0 + field):
            vs = [bm.verts.new((x + dx, y + dy, zz + dz)) for dz in (0, ln) for dx, dy in ((-r, 0), (r, 0), (0, r))]
            for i in range(3):
                j = (i + 1) % 3
                bm.faces.new((vs[i], vs[j], vs[3 + j], vs[3 + i]))
    rm_ = bpy.data.meshes.new("rain")
    bm.to_mesh(rm_)
    bm.free()
    rain = bpy.data.objects.new("rain", rm_)
    scene.collection.objects.link(rain)
    rmat = bpy.data.materials.new("rain")
    rmat.use_nodes = True
    nn, ll = rmat.node_tree.nodes, rmat.node_tree.links
    em, tr, ms = nn.new("ShaderNodeEmission"), nn.new("ShaderNodeBsdfTransparent"), nn.new("ShaderNodeMixShader")
    em.inputs["Color"].default_value = (*C.srgb("#E9F0F2"), 1)
    em.inputs["Strength"].default_value = 0.9
    ms.inputs["Fac"].default_value = 0.27
    ll.new(tr.outputs[0], ms.inputs[1])
    ll.new(em.outputs[0], ms.inputs[2])
    ll.new(ms.outputs[0], nn["Material Output"].inputs["Surface"])
    rm_.materials.append(rmat)
    rain.visible_shadow = rain.visible_diffuse = False
    key(rain, "location")

    def place(t):
        rain.location = (0, 0, -t * field)
    place.surface = surface
    place.loops = True
    return place


# ================================================================== nfc: a board rising out of the husk it is made of
def nfc():
    src = open(os.path.join(HERE, "husk.py"), encoding="utf-8").read()
    # husk.py builds its whole court when run, so only its two materials are taken from it
    cut = src[src.index("def _ramp("):src.index("nfc = nfc_board(")]
    cut = cut.replace("(380.0, 0.22, 0.6", "(150.0, 0.26, 0.55").replace("(260.0, 0.2, 0.7", "(105.0, 0.24, 0.6")   # bigger flecks: it is seen small
    ns = {"bpy": bpy, "C": C, "math": math}
    exec(compile(cut, "husk_mats", "exec"), ns)
    BW, BH, BT = 0.6, 1.72, 0.03
    board = D.box("board", (BW * 1000, BT * 1000, BH * 1000), (0, 0, 0), ns["nfc_board"]("nfc"), "z", 1.5)
    board.location = (0, OBJ_Y + 0.12, 0)
    board.rotation_euler = (0, 0, math.radians(-16))
    key(board)
    R, HT = 0.6, 0.36
    cx, cy = 0.0, OBJ_Y + 0.02

    def heap(x, y):
        r = math.hypot(x - cx, (y - cy) * 1.12)
        base = HT * (1.0 - math.sqrt((r / R) ** 2 + 0.03) + 0.05)
        lump = noise.noise(Vector((x * 4, y * 4, 0.2))) * 0.022 + noise.noise(Vector((x * 14, y * 14, 3.1))) * 0.006
        return max(base + lump * min(1.0, max(base, 0) / 0.05), -0.01) if base > -0.02 else -0.01

    n = 150
    bm = bmesh.new()
    vs = [[bm.verts.new((cx - 0.7 + 1.4 * i / n, cy - 0.7 + 1.4 * j / n, heap(cx - 0.7 + 1.4 * i / n, cy - 0.7 + 1.4 * j / n) - 0.004))
           for i in range(n + 1)] for j in range(n + 1)]
    for j in range(n):
        for i in range(n):
            bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i])).smooth = True
    me = bpy.data.meshes.new("heap")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("heap", me)
    scene.collection.objects.link(ob)
    me.materials.append(ns["husk_mat"]())

    # the grains: little boats, laid on the heap and scattered round its foot, one mesh of them all
    shape = np.array([(-1, 0, 0), (-.45, .5, .1), (.45, .5, .1), (1, 0, 0), (.45, -.5, .1), (-.45, -.5, .1), (0, 0, .5)], dtype=np.float32)
    tris = [(0, 5, 6), (5, 4, 6), (4, 3, 6), (3, 2, 6), (2, 1, 6), (1, 0, 6)]
    count = 15000 if C.args.test else 60000
    rs = np.random.RandomState(4)
    verts, faces, tone = [], [], []
    for g in range(count):
        a = rs.uniform(0, 2 * math.pi)
        stray = g > count * 0.965
        r = R * (math.sqrt(rs.uniform(0, 1)) * 1.03 if not stray else rs.uniform(1.0, 1.75))
        x, y = cx + r * math.cos(a), cy + r * math.sin(a) / 1.12
        z = heap(x, y)
        if z <= 0.0:
            z = 0.001
        e = 0.01
        nrm = Vector((heap(x - e, y) - heap(x + e, y), heap(x, y - e) - heap(x, y + e), 2 * e)).normalized() if z > 0.002 else Vector((0, 0, 1))
        s = rs.uniform(0.0038, 0.0056)
        q = nrm.to_track_quat("Z", "Y").to_matrix() @ Matrix.Rotation(rs.uniform(0, 6.28), 3, "Z") @ Matrix.Rotation(rs.normal(0, 0.45), 3, "Y")
        p = (shape * np.array([s, s * 0.62, s * 0.62], dtype=np.float32)) @ np.array(q, dtype=np.float32).T + np.array((x, y, z), dtype=np.float32)
        k = len(verts) * 7
        verts.append(p)
        faces += [(k + a_, k + b_, k + c_) for a_, b_, c_ in tris]
        tone.append(rs.uniform())
    gm = bpy.data.meshes.new("grains")
    gm.from_pydata(np.concatenate(verts).tolist(), [], faces)
    at = gm.attributes.new("tone", "FLOAT", "POINT")
    at.data.foreach_set("value", np.repeat(np.array(tone, dtype=np.float32), 7))
    go = bpy.data.objects.new("grains", gm)
    scene.collection.objects.link(go)
    mt = bpy.data.materials.new("grain")
    mt.use_nodes = True
    nd, lk = mt.node_tree.nodes, mt.node_tree.links
    b = nd["Principled BSDF"]
    a = nd.new("ShaderNodeAttribute")
    a.attribute_name = "tone"
    rp = ns["_ramp"](nd, [(0.0, "#9A7442"), (0.4, "#C39C5E"), (0.8, "#DDBB7C"), (1.0, "#EBD3A0")])
    lk.new(a.outputs["Fac"], rp.inputs["Fac"])
    lk.new(rp.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.6
    gm.materials.append(mt)

    def place(t):
        board.location.z = -BH / 2 + 0.09 + (BH - 0.03) * span(t, 0.0, 0.97)
    return place


place = {"timbers": timbers, "doors": doors, "ply": ply, "wpc": wpc, "nfc": nfc}[opt.room]()
loops = getattr(place, "loops", False)
scene.frame_start, scene.frame_end = 0, N
for f in range(-1, N + 1):
    place(f / N if loops else min(max(f, 0), N - 1) / (N - 1))
    for owner, path in anim:
        owner.keyframe_insert(path, frame=f)
for owner, path in anim:                              # straight lines between frames: the easing is ours
    act = owner.animation_data.action
    curves = act.fcurves if hasattr(act, "fcurves") else [c for ly in act.layers for s in ly.strips for bag in s.channelbags for c in bag.fcurves]
    for c in curves:
        for k in c.keyframe_points:
            k.interpolation = "LINEAR"
scene.render.use_motion_blur = False      # slow moves, and with it on a thing that comes to rest kept its old shadow
for f in C.frame_list(N):
    scene.frame_set(f)
    if hasattr(place, "surface"):
        place.surface(f / FPS)
    C.render_to(os.path.join(C.args.out, f"{f:03d}.webp"))

"""PROTOTYPE round 6 · the home page's second film: how a door gets made, in one shot (26 Dec 2026).

An empty doorway in a pale wall. In front of it a teak log lies on two blocks, its end to the camera. It opens into slabs
with laths between them, the way timber is stacked to season, while a day of sun goes over it; what is not the door falls
away, and the five boards stand up, close into one leaf and take their polish; the leaf goes back into the doorway and
shuts. The camera hardly moves: the doorway stays where it is and things happen in front of it.

Only things the owner has confirmed (decisions.md, round 1 Q9): logs bought whole, sawn in Patidar's own yard, seasoned,
leaves pressed and finished in its own factory, everything made to measure. The log, the boards and the door are
representative, not a product. The set is the home page's own studio: same pale ground, same slant of sun as rooms.py.

  blender -b --factory-startup --python tools/render/r6/making.py -- --out <dir> --size 900x1200 --shot phone
      [--frames 0-359] [--test]            (computers: --size 1600x900 --shot desk)

The five steps the page names, in seconds: STEPS below (src/reboot/r6/Making.tsx has the same numbers).
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "r3"))
import common as C  # noqa: E402

ap = C.argparse.ArgumentParser()
ap.add_argument("--shot", default="phone", choices=["phone", "desk"])
opt, _ = ap.parse_known_args(C.argv)
FPS = 30
STEPS = (0.0, 1.5, 4.0, 6.1, 9.3)       # bought whole · sawn · seasoned · made · hung
END = 12.0
N = int(END * FPS)
C.setup_cycles(exposure=0.36, bounces=8)
import bmesh  # noqa: E402
import bpy  # noqa: E402
import numpy as np  # noqa: E402
import doorkit as D  # noqa: E402
import kit3 as K  # noqa: E402
from mathutils import Matrix, Vector, noise  # noqa: E402

scene = C.scene
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 0, N - 1
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.45


def span(t, a, b):
    return C.ease_in_out(min(max((t - a) / (b - a), 0.0), 1.0))


def soft(t, a, b):
    return C.ease(min(max((t - a) / (b - a), 0.0), 1.0))


def out(t, a, b):
    x = min(max((t - a) / (b - a), 0.0), 1.0)
    return 1 - (1 - x) ** 3


# ------------------------------------------------------------------ sizes, m
L = 2.10                                # the log, and so the boards and the door
R0 = 0.17                               # its mean radius
TH, BW, NB = 0.040, 0.19, 5             # a slab's thickness, a board's width, how many: 5 x 190 = a 950 mm leaf
GAP = 0.055                             # the laths
YN = -3.0                               # the log's near end; the wall's face is y = 0
BLOCK = 0.49
ZC = BLOCK + R0 * 0.985                 # its axis
OPEN_W, OPEN_H = NB * BW + 0.006, L + 0.009
Z0 = -NB * TH / 2                       # the lowest cut, from the axis

# ------------------------------------------------------------------ the set
WALL = "#EFEEEC"
wall_m = K.white_wall("wall", WALL, bump=0.16)
floor_m = D.plaster("floor", "#EAE9E7", rough=0.62, bump=0.012)
frame_m = D.plaster("frame", "#F1EFEB", rough=0.5, bump=0.01)


def slab(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0):
    return D.box(name, ((x1 - x0) * 1000, (y1 - y0) * 1000, (z1 - z0) * 1000),
                 ((x0 + x1) * 500, (y0 + y1) * 500, (z0 + z1) * 500), mat, "z", bevel)


W2 = OPEN_W / 2
slab("floor", -9, 9, -9, 4, -0.06, 0, floor_m)
slab("wall_l", -9, -W2, 0, 0.14, 0, 4.4, wall_m)
slab("wall_r", W2, 9, 0, 0.14, 0, 4.4, wall_m)
slab("wall_t", -W2, W2, 0, 0.14, OPEN_H, 4.4, wall_m)
F = 0.062                               # the frame round the opening, a little proud of the wall
slab("jamb_l", -W2 - F, -W2, -0.016, 0.15, 0, OPEN_H + F, frame_m, 1.5)
slab("jamb_r", W2, W2 + F, -0.016, 0.15, 0, OPEN_H + F, frame_m, 1.5)
slab("head", -W2, W2, -0.016, 0.15, OPEN_H, OPEN_H + F, frame_m, 1.5)
# the stop the leaf shuts against
for nm, a, b, z0, z1 in (("st_l", -W2, -W2 + 0.012, 0, OPEN_H), ("st_r", W2 - 0.012, W2, 0, OPEN_H)):
    slab(nm, a, b, 0.029, 0.09, z0, z1, frame_m)
slab("st_t", -W2, W2, 0.029, 0.09, OPEN_H - 0.012, OPEN_H, frame_m)
# the room beyond: the same plaster, out of the sun
back_m = K.white_wall("back", "#D6D4D0", bump=0.1)
slab("back", -3, 3, 2.6, 2.7, 0, 3, back_m)
slab("back_l", -2.2, -2.1, 0.14, 2.7, 0, 3, back_m)
slab("back_r", 2.1, 2.2, 0.14, 2.7, 0, 3, back_m)
slab("back_c", -3, 3, 0.14, 2.7, 2.9, 3, back_m)

# ------------------------------------------------------------------ materials
TE = os.path.join(C.TEXTURES, "TreeEnd003", "TreeEnd003_2K-JPG_")
op = bpy.data.images.load(TE + "Opacity.jpg", check_existing=True)
IW, IH = op.size
mask = np.array(op.pixels[:], dtype=np.float32).reshape(IH, IW, 4)[..., 0] > 0.5
ys, xs = np.nonzero(mask)
CX, CY = xs.mean(), ys.mean()
NA = 720
r_px = []
for a in np.linspace(0, 2 * math.pi, NA, endpoint=False):
    ca, sa, r = math.cos(a), math.sin(a), 0
    while 0 <= int(CX + r * ca) < IW and 0 <= int(CY + r * sa) < IH and mask[int(CY + r * sa), int(CX + r * ca)]:
        r += 1
    r_px.append(r - 2)
r_px = np.convolve(np.r_[r_px[-10:], r_px, r_px[:10]], np.ones(21) / 21, mode="same")[10:-10]
R_PX = float(np.mean(r_px))


def radius(th, y):
    k = (th % (2 * math.pi)) / (2 * math.pi) * NA
    i = int(k)
    o = (r_px[i % NA] * (1 - (k - i)) + r_px[(i + 1) % NA] * (k - i)) / R_PX
    lump = noise.noise(Vector((math.cos(th) * 1.2, math.sin(th) * 1.2, y * 1.3))) * 0.03
    return R0 * (0.45 + 0.55 * o) * (1.0 - 0.03 * y / L + lump * min(1.0, y / 0.25))


def node(m, kind):
    return m.node_tree.nodes.new(kind)


def rewire(m, socket):
    """The Principled BSDF and what feeds one of its sockets, to put something in between."""
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    lk = next((k for k in l if k.to_node == b and k.to_socket.name == socket), None)
    return b, (lk.from_socket if lk else None)


def mixer(m, a, b, fac, blend="MIX"):
    """A colour mix; a and b are sockets or hex colours, fac a socket or a number."""
    l = m.node_tree.links
    mx = node(m, "ShaderNodeMix")
    mx.data_type, mx.blend_type = "RGBA", blend
    for side, v in (("A", a), ("B", b)):
        s = D._sock(mx, side, "RGBA")
        if isinstance(v, str):
            s.default_value = (*C.srgb(v), 1)
        else:
            l.new(v, s)
    if isinstance(fac, (int, float)):
        mx.inputs["Factor"].default_value = fac
    else:
        l.new(fac, mx.inputs["Factor"])
    return D._out(mx, "RGBA")


def ramp(m, src, a, b, lo=0.0, hi=1.0):
    mr = node(m, "ShaderNodeMapRange")
    mr.interpolation_type = "SMOOTHSTEP"
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = a, b
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = lo, hi
    m.node_tree.links.new(src, mr.inputs["Value"])
    return mr.outputs[0]


def attr(m, name):
    at = node(m, "ShaderNodeAttribute")
    at.attribute_name = name
    return at.outputs["Fac"]


def end_grain(name):
    """The photographed log end (its rings, a check, its bark rim), tinted toward teak."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    uv = n.new("ShaderNodeUVMap")

    def img(kind, cs):
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(TE + kind + ".jpg", check_existing=True)
        t.image.colorspace_settings.name = cs
        t.interpolation = "Cubic"
        l.new(uv.outputs["UV"], t.inputs["Vector"])
        return t

    col, rg, nr = img("Color", "sRGB"), img("Roughness", "Non-Color"), img("NormalGL", "Non-Color")
    hs = n.new("ShaderNodeHueSaturation")
    hs.inputs["Hue"].default_value, hs.inputs["Saturation"].default_value, hs.inputs["Value"].default_value = 0.508, 0.72, 0.92
    l.new(col.outputs["Color"], hs.inputs["Color"])
    l.new(mixer(m, hs.outputs["Color"], "#D9BB93", 1.0, "MULTIPLY"), b.inputs["Base Color"])
    l.new(ramp(m, rg.outputs["Color"], 0, 1, 0.6, 0.9), b.inputs["Roughness"])
    nm = n.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = 1.0
    l.new(nr.outputs["Color"], nm.inputs["Color"])
    l.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m


def raw_teak(name, sapwood=0.55):
    """Fresh-sawn teak: golden, with the paler sapwood toward the bark (the vertex attribute `edge`: 1 at the bark)."""
    m = D.teak(name, "raw", hue=0.514, val=0.80, sat=0.98, per_object=False, var=0.0, tile_m=1.7)
    b, src = rewire(m, "Base Color")
    bc = node(m, "ShaderNodeBrightContrast")               # the figure, a little stronger than the scan
    bc.inputs["Contrast"].default_value = 0.12
    m.node_tree.links.new(src, bc.inputs["Color"])
    src = bc.outputs["Color"]
    sap = ramp(m, attr(m, "edge"), 0.80, 0.90, 0.0, sapwood)
    m.node_tree.links.new(mixer(m, src, "#E6D3AE", sap), b.inputs["Base Color"])
    return m


def fading(m):
    """Lets a material dissolve; returns the Value node to keyframe (1 = there, 0 = gone)."""
    n, l = m.node_tree.nodes, m.node_tree.links
    o = next(x for x in n if x.type == "OUTPUT_MATERIAL")
    src = next(k for k in l if k.to_node == o and k.to_socket.name == "Surface").from_socket
    v = n.new("ShaderNodeValue")
    v.outputs[0].default_value = 1.0
    tr, mx = n.new("ShaderNodeBsdfTransparent"), n.new("ShaderNodeMixShader")
    l.new(v.outputs[0], mx.inputs["Fac"])
    l.new(tr.outputs[0], mx.inputs[1])
    l.new(src, mx.inputs[2])
    l.new(mx.outputs[0], o.inputs["Surface"])
    return v


bark_m = D.wood("bark", "Bark014", tile_m=0.7, sat=0.72, val=0.66, rough=(0.75, 0.95), normal=1.7, var=0.0, per_object=False)
end_m = end_grain("end")
off_m = raw_teak("offcut")
lath_m = D.wood("lath", "Wood092", hue=0.52, sat=0.34, val=1.25, rough=(0.6, 0.8), tint="#F4EBD8")
block_m = D.plaster("block", "#E9E7E3", rough=0.7, bump=0.02)
gone = [fading(m) for m in (bark_m, end_m, off_m, lath_m)]

# the boards keep their own materials: they stay, and take the polish as a line that runs down the leaf
bend_m = end_grain("board_end")
board_m = raw_teak("board", 0.0)      # heartwood only: a pale corner reads as a gap in the finished leaf
wipe = node(board_m, "ShaderNodeValue")
wipe.outputs[0].default_value = -1.0
tc = node(board_m, "ShaderNodeTexCoord")
sp = node(board_m, "ShaderNodeSeparateXYZ")
bl = board_m.node_tree.links
bl.new(tc.outputs["Object"], sp.inputs[0])
sub = node(board_m, "ShaderNodeMath")
sub.operation = "SUBTRACT"
bl.new(wipe.outputs[0], sub.inputs[0])
bl.new(sp.outputs["Y"], sub.inputs[1])
done = ramp(board_m, sub.outputs[0], 0.0, 0.10)
bb, src = rewire(board_m, "Base Color")
hs = node(board_m, "ShaderNodeHueSaturation")
hs.inputs["Hue"].default_value, hs.inputs["Saturation"].default_value, hs.inputs["Value"].default_value = 0.487, 0.96, 0.262
bl.new(src, hs.inputs["Color"])
bl.new(mixer(board_m, src, hs.outputs["Color"], done), bb.inputs["Base Color"])
_, rsrc = rewire(board_m, "Roughness")
rmx = node(board_m, "ShaderNodeMix")
rmx.data_type = "FLOAT"
bl.new(done, rmx.inputs["Factor"])
bl.new(rsrc, D._sock(rmx, "A", "VALUE"))
D._sock(rmx, "B", "VALUE").default_value = 0.4
bl.new(D._out(rmx, "VALUE"), bb.inputs["Roughness"])
bl.new(ramp(board_m, done, 0, 1, 0, 0.3), bb.inputs["Coat Weight"])
bb.inputs["Coat Roughness"].default_value = 0.2

# ------------------------------------------------------------------ the log, whole and in its parts
NY = 48
YS = [L * j / NY for j in range(NY + 1)]
SIDE_PTS = 6                                       # points down a slab's bark edge


def edge_x(z, y, side):
    """Where the outline is at height z, on the right (side 1) or the left (-1)."""
    lo, hi = -math.pi / 2, math.pi / 2
    for _ in range(26):
        mid = (lo + hi) / 2
        th = mid if side > 0 else math.pi - mid
        if radius(th, y) * math.sin(th) < z:
            lo = mid
        else:
            hi = mid
    th = lo if side > 0 else math.pi - lo
    return radius(th, y) * math.cos(th), th


def build(name, rings, mats, seed=0.0):
    """A bar along Y from cross-sections: rings[j] = [(x, z, kind)], kind = what the face from this point to the next is
    made of ('bark' or 'wood'). UVs in metres; the wood's grain and the bark's fissures run along the bar."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.verify()
    ed = bm.verts.layers.float.new("edge")
    vs = []
    for j, ring in enumerate(rings):
        row = []
        for x, z, _k in ring:
            v = bm.verts.new((x, YS[j], z))
            v[ed] = min(math.hypot(x, z) / radius(math.atan2(z, x), YS[j]), 1.0)
            row.append(v)
        vs.append(row)
    m = len(rings[0])
    for j in range(len(rings) - 1):
        for i in range(m):
            k = (i + 1) % m
            f = bm.faces.new((vs[j][i], vs[j][k], vs[j + 1][k], vs[j + 1][i]))
            kind = rings[j][i][2]
            f.material_index = 0 if kind == "bark" else 2
            f.smooth = kind == "bark"
            flat = abs(rings[j][i][1] - rings[j][k][1]) < 1e-7          # a sawn face, or a board's side
            for lp in f.loops:
                c = lp.vert.co
                if kind == "bark":
                    a = math.atan2(c.z, c.x)
                    base = math.atan2(rings[j][i][1], rings[j][i][0])
                    if a - base > math.pi:
                        a -= 2 * math.pi
                    elif base - a > math.pi:
                        a += 2 * math.pi
                    lp[uv].uv = (c.y, a * R0)
                else:
                    lp[uv].uv = ((c.x if flat else c.z + 0.3) + seed * 0.37, c.y + seed * 0.61)
    for row, y, flip in ((vs[0], 0.0, False), (vs[-1], L, True)):
        f = bm.faces.new(row if not flip else row[::-1])
        f.material_index = 1
        s = R0 / R_PX
        for lp in f.loops:
            c = lp.vert.co
            lp[uv].uv = ((CX + c.x / s) / IW, (CY + c.z / s) / IH)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for mt in mats:
        me.materials.append(mt)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


OFF = (bark_m, end_m, off_m)
KEEP = (bark_m, bend_m, board_m)
whole = build("log", [[(radius(a, y) * math.cos(a), radius(a, y) * math.sin(a), "bark")
                       for a in np.linspace(0, 2 * math.pi, 180, endpoint=False)] for y in YS], OFF)


def cap(name, z, up):
    """The half-moon above the highest cut or below the lowest."""
    rings = []
    for y in YS:
        _, r = edge_x(z, y, 1)
        _, l = edge_x(z, y, -1)
        a, b = (r, l) if up else (l, r + 2 * math.pi)
        ths = np.linspace(a, b, 60)
        ring = [(radius(t, y) * math.cos(t), radius(t, y) * math.sin(t), "bark") for t in ths]
        ring[0], ring[-1] = (ring[0][0], z, "bark"), (ring[-1][0], z, "wood")
        rings.append(ring)
    return build(name, rings, OFF, seed=7.0 if up else 8.0)


def offcut(name, za, zb, side, seed):
    rings = []
    for y in YS:
        pts = [(edge_x(zb + (za - zb) * k / SIDE_PTS, y, side)[0], zb + (za - zb) * k / SIDE_PTS) for k in range(SIDE_PTS + 1)]
        ring = [(side * BW / 2, zb, "wood")]
        ring += [(x, z, "bark") for x, z in pts[:-1]]
        ring += [(pts[-1][0], za, "wood"), (side * BW / 2, za, "wood")]
        rings.append(ring if side > 0 else ring[::-1])
        if side < 0:                                  # reversed, each point names the face to its new neighbour
            r = rings[-1]
            kinds = ["wood"] + ["bark"] * SIDE_PTS + ["wood", "wood"]
            rings[-1] = [(x, z, k) for (x, z, _), k in zip(r, kinds)]
    return build(name, rings, OFF, seed=seed)


def board(name, za, zb, seed):
    xs_ = np.linspace(-BW / 2, BW / 2, 9)
    ring = [(x, za, "wood") for x in xs_] + [(x, zb, "wood") for x in xs_[::-1]]
    ob = build(name, [ring for _ in YS], KEEP, seed=seed)
    # its own origin: the board's middle, so it can turn about it
    ob.data.transform(Matrix.Translation((0, 0, -(za + zb) / 2)))
    return ob


layers = []                                        # bottom to top: [(object, z it is built at)]
bottom, top = cap("cap_b", Z0, False), cap("cap_t", -Z0, True)
boards, offs = [], []
for i in range(NB):
    za = Z0 + i * TH
    boards.append(board(f"board_{i}", za, za + TH, i))
    offs.append([offcut(f"off_{i}_{s}", za, za + TH, s, i) for s in (-1, 1)])

# a hair of bevel, shown only once the boards have come out of the log: in the whole log it would draw every cut
for ob in boards:
    bv = ob.modifiers.new("bevel", "BEVEL")
    bv.width, bv.segments, bv.limit_method = 0.003, 2, "ANGLE"
    bv.angle_limit = math.radians(60)

laths = []
for g in range(NB + 1):
    z = Z0 + g * TH
    for k, y in enumerate((0.42, L / 2 + 0.1, L - 0.3)):
        w = 2 * min(edge_x(z, y, 1)[0], -edge_x(z, y, -1)[0]) - 0.012
        laths.append((g, k, D.box(f"lath_{g}_{k}", (w * 1000, 45, GAP * 1000), (0, 0, 0), lath_m, "x", 1.0), z, y))
blocks = [D.box(f"block_{k}", (300, 170, BLOCK * 1000), (0, (YN + y) * 1000, BLOCK * 500), block_m, "z", 3) for k, y in enumerate((0.3, L - 0.3))]

# the cuts, drawn across the log's end from left to right before anything moves
saw_m = D.flat("kerf", "#2A1B10", 0.9)
kerfs = []
for g in range(NB + 1):
    z = Z0 + g * TH
    a, b = edge_x(z, 0, -1)[0], edge_x(z, 0, 1)[0]
    k = D.box(f"kerf_{g}", (1000, 0.8, 1.5), (0, 0, 0), saw_m, "x", 0)
    kerfs.append((g, k, a, b, z))

# the pull: a black bar on two posts
pull = D.empty("pull")
steel = D.dark_metal("pull_m", 0.32)
D.box("bar", (20, 12, 720), (0, -46, 0), steel, "z", 2.5, pull)
for z in (-270, 270):
    D.cylinder(f"post{z}", 7, 44, (0, -22, z), steel, "y", pull)

# ------------------------------------------------------------------ light: one sun through a wide opening, and the day it goes over
C.world_color("#F4F3F1", 0.74)
fill = C.area("fill", (1.6, -5.2, 2.6), 3.2, 46, "#F6F8FF", (0, -1.5, 0.8))
inner = C.area("inner", (-1.2, 1.5, 2.7), 1.4, 24, "#FFF8EE", (0.2, 2.2, 0.6))
for a in (fill, inner):
    a.visible_camera = a.visible_glossy = False
sun = C.sun("sun", 4.3, "#FFF0DC", 1.1)
flag_m = D.flat("flag", "#000000")
flags = []
for side in (-1, 1):
    bpy.ops.mesh.primitive_plane_add(size=1)
    p = bpy.context.active_object
    p.scale = (9, 14, 1)
    p.visible_camera = p.visible_glossy = p.visible_diffuse = False
    p.data.materials.append(flag_m)
    flags.append((side, p))
SUN = (43.0, 52.0)                                # elevation, and round from the left (common.aim_sun)


def day(t):
    """The sun's place, strength and colour. It rests where it starts, except while the timber seasons: then it goes over
    once and comes up again."""
    a, b = STEPS[2] + 0.1, STEPS[3] - 0.05
    if not a < t < b:
        return (*SUN, 1.0, 0.0)
    x = (t - a) / (b - a)
    if x < 0.5:                                   # over and down on the right
        k = C.ease(x / 0.5)
        el, az = SUN[0] - 30 * k * k, SUN[1] + 76 * k
        return el, az, 1.0 - C.ease((x - 0.36) / 0.14), k
    k = C.ease((x - 0.5) / 0.5)                   # and up again on the left
    return SUN[0] - 30 * (1 - k) ** 2, SUN[1] - 50 * (1 - k), C.ease((x - 0.5) / 0.16), 1 - k


def place_sun(t):
    el, az, on, low = day(t)
    C.aim_sun(sun, el, az)
    sun.data.energy = 4.3 * on
    warm, base = C.srgb("#FFC98A"), C.srgb("#FFF0DC")
    sun.data.color = tuple(b + (w - b) * low * 0.8 for w, b in zip(warm, base))
    to_sun = -(sun.rotation_euler.to_matrix() @ Vector((0, 0, -1)))
    right = Vector((-to_sun.y, to_sun.x, 0)).normalized()
    up = to_sun.cross(right)
    rot = Matrix((right, up, to_sun)).transposed().to_euler()
    for side, p in flags:
        # what lets the sun in: from a little left of the doorway to past the log
        edge = 1.42 if side > 0 else -0.98
        p.rotation_euler = rot
        p.location = Vector((0.1, -1.0, 1.0)) + to_sun * 6.0 + right * (edge + side * 4.5)
        for ob in (p,):
            ob.keyframe_insert("location")
            ob.keyframe_insert("rotation_euler")
    sun.keyframe_insert("rotation_euler")
    sun.data.keyframe_insert("energy")
    sun.data.keyframe_insert("color")


# ------------------------------------------------------------------ the camera: always level, so the doorway stands straight
cam = C.camera(50)
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 24.0
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 3.2
SX = 0.0 if opt.shot == "phone" else -0.34        # computers: the doorway stands right of the middle, the words left of it


def view(t):
    """Where it stands, how far down it is shifted, its lens and where it is sharp."""
    a = soft(t, 0.0, STEPS[3])                    # a slow drift back while the log is there
    b = span(t, STEPS[3] + 0.4, STEPS[4] - 0.6)   # up to the doorway while the boards rise
    c = soft(t, STEPS[4] - 0.2, END)              # and a last step in
    x = -0.05 * (1 - b)
    y = -4.22 - 0.16 * a * (1 - b) + 0.1 * b + 0.22 * c
    z = 0.94 + 0.05 * a + 0.16 * b
    shift = -0.055 + 0.02 * a + 0.045 * b - 0.012 * c
    lens = 34.3
    near = (YN - y) + 0.02
    far = -0.5 - y
    door = -y
    focus = near + (far - near) * b + (door - far) * c
    return x, y, z, shift, lens, focus


def place(f):
    t = f / FPS
    scene.frame_set(f)
    s1, s2, s3, s4 = STEPS[1:]
    # ---- 1 whole, 2 sawn: the cuts run across, then the layers part from the top down
    cut = s1 + 0.45
    for g, k, a, b, z in kerfs:
        e = out(t, s1 - 0.25 + (NB - g) * 0.07, s1 + 0.12 + (NB - g) * 0.07)
        w = max((b - a) * e, 1e-4)
        k.location = (a + w / 2, YN - 0.0006, ZC + z)
        k.scale = (w, 1, 1)
        k.hide_render = not (0 < e and t < cut)
        for pth in ("location", "scale", "hide_render"):
            k.keyframe_insert(pth)
    opened = [0.0] + [GAP * span(t, cut + (NB + 1 - g) * 0.13, cut + (NB + 1 - g) * 0.13 + 1.25) for g in range(1, NB + 2)]
    lift = np.cumsum(opened)
    apart = t >= cut
    whole.hide_render = apart
    whole.location = (0, YN, ZC)
    whole.keyframe_insert("hide_render")
    whole.keyframe_insert("location")
    # ---- 4 made: what is not the door goes
    g0 = s3 + 0.05
    fade = 1 - soft(t, g0, g0 + 0.55)
    away = 0.05 * soft(t, g0, g0 + 0.55)
    for v in gone:
        v.outputs[0].default_value = fade
        v.outputs[0].keyframe_insert("default_value")
    hidden = (not apart) or fade <= 0.001
    for ob, z, dx, dz in [(bottom, 0.0, 0, -0.4), (top, lift[-1], 0, 1)] + [
            (offs[i][k], lift[i + 1], (-1, 1)[k], 0) for i in range(NB) for k in (0, 1)]:
        ob.location = (dx * away, YN, ZC + z + dz * away)
        ob.hide_render = hidden
        ob.keyframe_insert("location")
        ob.keyframe_insert("hide_render")
    for g, k, ob, z, y in laths:
        i0 = cut + (NB + 1 - g) * 0.13 - 0.13 + 0.85
        e = out(t, i0 + 0.05 * k, i0 + 0.6 + 0.05 * k)
        under = lift[g]
        ob.location = (0.5 * (1 - e), YN + y, ZC + z + under + GAP / 2)
        ob.hide_render = e <= 0 or fade <= 0.001
        ob.keyframe_insert("location")
        ob.keyframe_insert("hide_render")
    down = span(t, g0 + 0.15, g0 + 1.0)
    for b in blocks:
        b.location.z = BLOCK / 2 - (BLOCK + 0.02) * down
        b.keyframe_insert("location")
    # ---- the boards stand up, spread, close, and are hung as one leaf
    press = span(t, s4 - 1.35, s4 - 0.85)
    h0, h1 = s4 - 0.05, s4 + 1.55
    e = min(max((t - h0) / (h1 - h0), 0.0), 1.0)
    back = C.ease(min(e / 0.62, 1.0))
    turn = -math.radians(40) * (C.ease(min(e / 0.45, 1.0)) if e < 0.45 else 1 - out(e, 0.45, 1.0))
    hinge = Vector((-NB * BW / 2, -0.5 + (0.5 + 0.007) * back, 0))
    rz = Matrix.Rotation(turn, 3, "Z")
    for i, ob in enumerate(boards):
        r0 = g0 + 0.32 + (NB - 1 - i) * 0.09
        up = span(t, r0, r0 + 1.25)
        fan = span(t, r0 + 0.62, r0 + 1.5)
        lie = Vector((0, YN + L / 2, ZC + Z0 + (i + 0.5) * TH + lift[i + 1]))
        x = (i - (NB - 1) / 2) * (BW + 0.045 * (1 - press))
        tall = L / 2 + 0.006
        stand = hinge + rz @ Vector((x * fan + NB * BW / 2, (i - (NB - 1) / 2) * 0.085 * (1 - fan), tall))
        p = lie.lerp(stand, up)
        p.z += 0.22 * math.sin(math.pi * up) * (1 - up)      # its foot swings clear of the floor
        ob.rotation_euler = (-math.pi / 2 * up, 0, turn)
        # the mesh is built from its near end: turn it about its middle
        m = Matrix.Rotation(turn, 3, "Z") @ Matrix.Rotation(-math.pi / 2 * up, 3, "X")
        ob.location = p - m @ Vector((0, L / 2, 0))
        ob.hide_render = not apart
        ob.modifiers["bevel"].show_render = fade < 0.5
        ob.modifiers["bevel"].width = 0.003 - 0.0024 * press    # five boards with edges, then one leaf with hairlines
        for pth in ("location", "rotation_euler", "hide_render"):
            ob.keyframe_insert(pth)
        ob.keyframe_insert('modifiers["bevel"].show_render')
        ob.keyframe_insert('modifiers["bevel"].width')
    wipe.outputs[0].default_value = -0.12 + (L + 0.24) * soft(t, s4 - 0.95, s4 + 0.1)
    wipe.outputs[0].keyframe_insert("default_value")
    on = out(t, s4 - 0.55, s4 + 0.05)
    pull.location = hinge + rz @ Vector((NB * BW - 0.085, -TH / 2 - 0.9 * (1 - on), 1.06))
    pull.rotation_euler = (0, 0, turn)
    pull.keyframe_insert("location")
    pull.keyframe_insert("rotation_euler")
    for ob in pull.children:
        ob.hide_render = on <= 0
        ob.keyframe_insert("hide_render")
    # ---- the light and the eye
    place_sun(t)
    x, y, z, shift, lens, focus = view(t)
    cam.location, cam.rotation_euler = (x, y, z), (math.pi / 2, 0, 0)
    cam.data.shift_y, cam.data.shift_x, cam.data.lens = shift, SX, lens
    cam.data.dof.focus_distance = focus
    cam.keyframe_insert("location")
    for pth in ("shift_y", "lens"):
        cam.data.keyframe_insert(pth)
    cam.data.dof.keyframe_insert("focus_distance")


want = C.frame_list(N)
need = sorted({g for f in want for g in (f - 1, f, f + 1) if 0 <= g < N})   # the neighbours too, for the motion blur
for f in need:
    place(f)
for f in want:
    scene.frame_set(f)
    C.render_to(os.path.join(C.args.out, f"{f:03d}.webp"))

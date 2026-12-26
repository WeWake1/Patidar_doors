"""PROTOTYPE round 6 · the NFC page's opening (the owner's brief: NFC "is made from a very unique process and it must
require something unique too, something like the M").

M was round 4's "Arrival II": the tall white court with deep fins striping it with shadow, the camera craning down
from the court's mouth and gliding in to a tall pivot door. NFC (natural fibre composite) is made from rice husk, so
here the court's floor is two beds of golden rice husk, raked into long furrows that run toward the door either side
of the stone path, the fins' shadows lying across them. At the end of the path, a door of the material itself: a
flush slab of unfinished NFC board, flecked the way the boards are (representative: no NFC product has been
photographed), with M's brass pull. Everything else is M's court, unchanged (r5/court.py).

  blender -b --factory-startup --python tools/render/r6/husk.py -- --out <dir> --size 1600x900 [--phone]
      [--count 144] [--frames 0-143] [--test]
"""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "r3"))
sys.path.insert(0, os.path.join(ROOT, "r5"))
import common as C  # noqa: E402

ap = C.argparse.ArgumentParser()
ap.add_argument("--phone", action="store_true")
ap.add_argument("--count", type=int, default=144)
ap.add_argument("--exposure", type=float, default=0.25)
opt, _ = ap.parse_known_args(C.argv)
N = opt.count
os.environ["R5_LEAF"] = "architect-teak-door"     # only its proportions are used: the face is replaced below
C.setup_cycles(exposure=opt.exposure, bounces=10)
import court as S  # noqa: E402  (builds M's court)
import doorkit as D  # noqa: E402
import kit3 as K  # noqa: E402
import kit5 as F  # noqa: E402
import bmesh  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector, noise  # noqa: E402

scene = C.scene
rng = random.Random(11)


def hide(ob):
    ob.hide_render = True
    ob.hide_viewport = True
    for ch in ob.children:
        hide(ch)


# the rill and the planter go: the husk beds take the floor
for name in ("rill_water", "rill_basin", "planter_r"):
    hide(bpy.data.objects[name])
CW = S.cw2 / 1000
for ob in list(bpy.data.objects):
    if ob.type == "EMPTY" and ob.parent is None and ob.location.x > CW - 1.0 and ob.location.y < -1.0:
        hide(ob)                                   # the planter's plants


# ------------------------------------------------------------------ materials
def _ramp(n, stops):
    r = n.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for el, (pos, hexcol) in zip(els, stops):
        el.position = pos
        el.color = (*C.srgb(hexcol), 1)
    return r


def nfc_board(name):
    """Unfinished NFC board: a warm khaki ground, softly mottled, flecked dark and pale by the husk in it."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 5.0
    nz.inputs["Detail"].default_value = 6.0
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    ground = _ramp(n, [(0.35, "#B49870"), (0.65, "#C7AE86")])
    l.new(nz.outputs["Fac"], ground.inputs["Fac"])
    col = ground.outputs["Color"]
    height = None
    for scale, thresh, keep, hexcol in ((380.0, 0.22, 0.6, "#6B5236"), (260.0, 0.2, 0.7, "#E4D3AE")):
        vo = n.new("ShaderNodeTexVoronoi")
        vo.inputs["Scale"].default_value = scale
        l.new(tc.outputs["Object"], vo.inputs["Vector"])
        dot = n.new("ShaderNodeMath")
        dot.operation = "LESS_THAN"
        dot.inputs[1].default_value = thresh
        l.new(vo.outputs["Distance"], dot.inputs[0])
        sep = n.new("ShaderNodeSeparateColor")
        l.new(vo.outputs["Color"], sep.inputs[0])
        pick = n.new("ShaderNodeMath")
        pick.operation = "GREATER_THAN"
        pick.inputs[1].default_value = keep
        l.new(sep.outputs[0], pick.inputs[0])
        mask = n.new("ShaderNodeMath")
        mask.operation = "MULTIPLY"
        l.new(dot.outputs[0], mask.inputs[0])
        l.new(pick.outputs[0], mask.inputs[1])
        mx = n.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        l.new(mask.outputs[0], mx.inputs["Factor"])
        l.new(col, mx.inputs[6])
        mx.inputs[7].default_value = (*C.srgb(hexcol), 1)
        col = mx.outputs[2]
        height = mask
    l.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.52
    b.inputs["Coat Weight"].default_value = 0.12
    b.inputs["Coat Roughness"].default_value = 0.3
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.12
    bp.inputs["Distance"].default_value = 0.0005
    l.new(height.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def husk_mat():
    """Rice husk in bulk: small boat-shaped grains, straw gold to brown, dark in the gaps between them."""
    m = bpy.data.materials.new("husk")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    tc = n.new("ShaderNodeTexCoord")
    cols, heights = [], []
    for stretch, scale in (((2.6, 1.0, 1.0), 120.0), ((1.0, 2.6, 1.0), 135.0)):
        mp = n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        l.new(tc.outputs["Object"], mp.inputs["Vector"])
        vo = n.new("ShaderNodeTexVoronoi")
        vo.inputs["Scale"].default_value = scale
        l.new(mp.outputs[0], vo.inputs["Vector"])
        sep = n.new("ShaderNodeSeparateColor")
        l.new(vo.outputs["Color"], sep.inputs[0])
        tone = _ramp(n, [(0.0, "#86663F"), (0.45, "#AE8B5B"), (0.8, "#C6A675"), (1.0, "#D9C195")])
        l.new(sep.outputs[0], tone.inputs["Fac"])
        edge = n.new("ShaderNodeTexVoronoi")
        edge.feature = "DISTANCE_TO_EDGE"
        edge.inputs["Scale"].default_value = scale
        l.new(mp.outputs[0], edge.inputs["Vector"])
        gap = n.new("ShaderNodeMapRange")
        gap.inputs["From Min"].default_value = 0.0
        gap.inputs["From Max"].default_value = 0.12
        l.new(edge.outputs["Distance"], gap.inputs["Value"])
        lin = n.new("ShaderNodeMix")                 # dark in the gaps, the grain's own tone across it
        lin.data_type = "RGBA"
        l.new(gap.outputs[0], lin.inputs["Factor"])
        lin.inputs[6].default_value = (*C.srgb("#4A321A"), 1)
        l.new(tone.outputs["Color"], lin.inputs[7])
        cols.append(lin.outputs[2])
        heights.append(gap.outputs[0])
    sel = n.new("ShaderNodeTexNoise")
    sel.inputs["Scale"].default_value = 9.0
    l.new(tc.outputs["Object"], sel.inputs["Vector"])
    pick = n.new("ShaderNodeMapRange")
    pick.inputs["From Min"].default_value = 0.45
    pick.inputs["From Max"].default_value = 0.55
    l.new(sel.outputs["Fac"], pick.inputs["Value"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(pick.outputs[0], mix.inputs["Factor"])
    l.new(cols[0], mix.inputs[6])
    l.new(cols[1], mix.inputs[7])
    l.new(mix.outputs[2], b.inputs["Base Color"])
    hmix = n.new("ShaderNodeMix")
    hmix.data_type = "FLOAT"
    l.new(pick.outputs[0], hmix.inputs["Factor"])
    l.new(heights[0], hmix.inputs[2])
    l.new(heights[1], hmix.inputs[3])
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.7
    bp.inputs["Distance"].default_value = 0.0012
    l.new(hmix.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs["Normal"], b.inputs["Normal"])
    b.inputs["Roughness"].default_value = 0.72
    b.inputs["Sheen Weight"].default_value = 0.35
    b.inputs["Sheen Tint"].default_value = (*C.srgb("#F3DDA8"), 1)
    return m


nfc = nfc_board("nfc")
for i in range(len(S.door.data.materials)):
    S.door.data.materials[i] = nfc
husk = husk_mat()
kerb = S.dark_stone

# ------------------------------------------------------------------ the husk beds: heaps, raked round like a dry garden
PATH_W = 1.2
px = S.dx / 1000                                     # the path leads to the door
BED_Y0, BED_Y1 = -S.COURT_D / 1000 + 0.55, -1.05
BED_Z = 0.075                                        # the husk's level, inside a stone kerb
WAVE = 0.12                                          # one furrow and ridge
AMP = 0.03
BORDER = 0.1                                         # a flat raked band along the kerb
RING = 0.42                                          # how far the raked rings reach round a heap
STEP = 0.011


def smax(a, b, k=0.035):
    """A smooth maximum: the heap's foot flares into the bed instead of meeting it in a crease."""
    m = max(a, b)
    return m + k * math.log(math.exp((a - m) / k) + math.exp((b - m) / k))


def husk_bed(name, x0, x1, heaps):
    """heaps: [(x, y, radius, height)]. Straight furrows run toward the door; round each heap they turn into rings."""
    nx = int((x1 - x0) / STEP)
    ny = int((BED_Y1 - BED_Y0) / STEP)
    bm = bmesh.new()
    verts = []
    for j in range(ny + 1):
        y = BED_Y0 + (BED_Y1 - BED_Y0) * j / ny
        row = []
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            edge = min(x - x0, x1 - x, y - BED_Y0, BED_Y1 - y)
            k = min(max((edge - BORDER) / 0.05, 0.0), 1.0)          # the furrows fade into the flat border
            near, hz = None, 0.0
            for hx, hy, hr, hh in heaps:
                d = math.hypot(x - hx, y - hy)
                u = d / hr
                hz = max(hz, hh * (1.0 - math.sqrt(u * u + 0.012) + 0.11))   # a cone, its tip rounded
                if near is None or d - hr < near[0] - near[1]:
                    near = (d, hr)
            d, hr = near
            ring = 0.5 + 0.5 * math.cos(2 * math.pi * (d - hr) / WAVE)
            line = 0.5 + 0.5 * math.cos(2 * math.pi * (x - x0) / WAVE)
            w = min(max((d - hr - RING + 0.12) / 0.12, 0.0), 1.0)
            ridge = ring * (1 - w) + line * w
            k *= min(max((d - hr - 0.06) / 0.08, 0.0), 1.0)         # no furrows up the heap's flanks
            lump = noise.noise(Vector((x * 2.2, y * 2.2, 0.3))) * 0.007 + noise.noise(Vector((x * 11, y * 11, 1.7))) * 0.003
            bed = BED_Z + k * AMP * (ridge - 0.5)
            z = smax(bed, BED_Z + hz) + lump * (1 + 1.5 * min(hz / 0.3, 1))
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
            f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(husk)
    # the stone kerb round it
    KW, KH = 0.06, 0.09
    for kn, size, loc in ((f"{name}_kl", (KW, BED_Y1 - BED_Y0 + 2 * KW, KH), (x0 - KW / 2, (BED_Y0 + BED_Y1) / 2, KH / 2)),
                          (f"{name}_kr", (KW, BED_Y1 - BED_Y0 + 2 * KW, KH), (x1 + KW / 2, (BED_Y0 + BED_Y1) / 2, KH / 2)),
                          (f"{name}_kf", (x1 - x0, KW, KH), ((x0 + x1) / 2, BED_Y0 - KW / 2, KH / 2)),
                          (f"{name}_kb", (x1 - x0, KW, KH), ((x0 + x1) / 2, BED_Y1 + KW / 2, KH / 2))):
        D.box(kn, tuple(v * 1000 for v in size), tuple(v * 1000 for v in loc), kerb, "y" if size[1] > size[0] else "x",
              4.0)
    return ob


LX0, LX1 = -CW + 0.3, px - PATH_W / 2 - 0.06
RX0, RX1 = px + PATH_W / 2 + 0.06, CW - 0.3
lc, rc = (LX0 + LX1) / 2, (RX0 + RX1) / 2
HEAPS_L = [(lc, -5.4, 0.85, 0.8), (lc, -2.7, 0.72, 0.66)]
HEAPS_R = [(rc, -5.95, 0.98, 0.92), (rc, -3.85, 0.82, 0.76), (rc, -2.0, 0.6, 0.5)]
husk_bed("husk_l", LX0, LX1, HEAPS_L)
husk_bed("husk_r", RX0, RX1, HEAPS_R)

# ------------------------------------------------------------------ light: M's bright morning through the fins
K.daylight(58, 48, sky_strength=0.25, ambient=0.55, sun_power=5.2)

# ------------------------------------------------------------------ the camera: M's crane, down into an avenue of heaps
# It opens looking down on the beds from under the court's beams (from up there the raked rings round the heaps read
# as a pattern, striped by the fins), cranes down to eye level and drifts forward, ending low between the first two
# heaps with the door at the end of the path: the husk in the foreground, close enough to see its grains.
cam = C.camera(24 if opt.phone else 30)
if opt.phone:
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 4.0
START = Vector((px + 0.3, -7.4, 5.0))
END = Vector((px - 0.05, -6.9, 1.2)) if not opt.phone else Vector((px + 0.3, -7.3, 0.95))
LOOK0 = Vector((px + 0.3, -3.4, 0.0))
LOOK1 = Vector((px, S.DEPTH / 1000, 1.4)) if not opt.phone else Vector((px - 0.15, S.DEPTH / 1000, 1.25))


def place(t):
    e = C.ease_in_out(t)
    k = C.ease_in_out(min(t * 1.25, 1.0))                   # the crane settles before the drift ends
    p = START.lerp(END, e)
    p.z = START.z + (END.z - START.z) * k
    cam.location = p
    aim = LOOK0.lerp(LOOK1, C.ease_in_out(min(t * 1.15, 1.0)))
    C.look_at(cam, aim)
    cam.data.dof.focus_distance = (aim - cam.location).length


F.film(cam, place, N, C.args.out)

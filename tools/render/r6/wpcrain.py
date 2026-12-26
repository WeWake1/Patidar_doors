"""PROTOTYPE round 6 · the WPC page's opening (the owner's brief: "combination of O and S where we can show multiple
wpc doors along with rain, as wpc doors are especially designed to be waterproof").

O was a calm hall with four catalogue doors along one wall and a camera tracking past them; S was the courtyard house
in the monsoon, the camera tracking behind verandah columns. Here: a long exterior wall across a narrow open court,
four WPC doors set into it (the catalogue's two WPC photographs, alternated), and the monsoon on them. The rain is
blown a little toward the wall so it strikes the doors; water runs down their faces and beads on them; the court's
stone is mirror-wet and stirred by the drops; a warm lamp burns over each door. The camera tracks along the covered
verandah on the near side, its columns passing out of focus, past a curtain of drips off the eave, and settles
squared up on one door. (The page says what is true of the product, as the owner put it: made to take water.)

  blender -b --factory-startup --python tools/render/r6/wpcrain.py -- --out <dir> --size 1600x900 [--phone]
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
ap.add_argument("--exposure", type=float, default=0.9)
opt, _ = ap.parse_known_args(C.argv)
N = opt.count
FPS = 24
C.setup_cycles(exposure=opt.exposure, bounces=10)
import doorkit as D  # noqa: E402
import kit3 as K  # noqa: E402
import kit5 as F  # noqa: E402
import bmesh  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

scene = C.scene


# ------------------------------------------------------------------ wet: darker, glazed, stirred by the drops
def wet(mat, darken=0.55, coat=1.0, coat_rough=0.04, ripple=0.0):
    """Darken the base colour and lay a clear coat over it. ripple > 0: the coat's surface is stirred by a 4D noise
    whose W advances with the film (returned, to keyframe)."""
    n, l = mat.node_tree.nodes, mat.node_tree.links
    b = n["Principled BSDF"]
    src = b.inputs["Base Color"].links[0].from_socket if b.inputs["Base Color"].links else None
    mul = n.new("ShaderNodeMix")
    mul.data_type = "RGBA"
    mul.blend_type = "MULTIPLY"
    mul.inputs["Factor"].default_value = 1.0
    if src is not None:
        l.new(src, mul.inputs[6])
    else:
        mul.inputs[6].default_value = b.inputs["Base Color"].default_value
    mul.inputs[7].default_value = (darken, darken, darken, 1)
    l.new(mul.outputs[2], b.inputs["Base Color"])
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = coat_rough
    b.inputs["Coat IOR"].default_value = 1.33
    if not ripple:
        return None
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.noise_dimensions = "4D"
    nz.inputs["Scale"].default_value = 24.0
    nz.inputs["Detail"].default_value = 2.0
    l.new(tc.outputs["Object"], nz.inputs["Vector"])
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = ripple
    bp.inputs["Distance"].default_value = 0.004
    l.new(nz.outputs["Fac"], bp.inputs["Height"])
    l.new(bp.outputs["Normal"], b.inputs["Coat Normal"])
    return nz.inputs["W"]


def wet_face(mat):
    """A door face in the rain: a little darker, a water film over it, rivulets that run down it with the film and
    beads scattered over it. Returns the rivulets' mapping location (its z slides the pattern down)."""
    n, l = mat.node_tree.nodes, mat.node_tree.links
    b = n["Principled BSDF"]
    wet(mat, darken=0.86, coat=1.0, coat_rough=0.03)
    tc = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (60.0, 60.0, 2.6)          # narrow across, long down the door
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.0
    nz.inputs["Detail"].default_value = 3.0
    nz.inputs["Roughness"].default_value = 0.55
    l.new(mp.outputs[0], nz.inputs["Vector"])
    st = n.new("ShaderNodeMapRange")
    st.inputs["From Min"].default_value = 0.56
    st.inputs["From Max"].default_value = 0.72
    l.new(nz.outputs["Fac"], st.inputs["Value"])
    vo = n.new("ShaderNodeTexVoronoi")
    vo.inputs["Scale"].default_value = 130.0
    l.new(tc.outputs["Object"], vo.inputs["Vector"])
    bd = n.new("ShaderNodeMapRange")
    bd.inputs["From Min"].default_value = 0.0
    bd.inputs["From Max"].default_value = 0.34
    bd.inputs["To Min"].default_value = 1.0
    bd.inputs["To Max"].default_value = 0.0
    l.new(vo.outputs["Distance"], bd.inputs["Value"])
    mx = n.new("ShaderNodeMath")
    mx.operation = "MAXIMUM"
    l.new(st.outputs[0], mx.inputs[0])
    l.new(bd.outputs[0], mx.inputs[1])
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.8
    bp.inputs["Distance"].default_value = 0.003
    l.new(mx.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs["Normal"], b.inputs["Coat Normal"])
    return mp.inputs["Location"]


# ------------------------------------------------------------------ materials
wall_m = K.pbr("wall", "concrete_wall_008", size_m=2.4, val=0.78, sat=0.2, rough=(0.7, 0.9), bump=0.4)
wet(wall_m, darken=0.72, coat=0.4, coat_rough=0.25)
court = D.stone("court", base="#68716E", alt="#5E6764", tile_mm=900, rough=0.18)
court_w = wet(court, darken=0.55, coat=1.0, coat_rough=0.02, ripple=0.06)
stone = D.stone("plinth", base="#7F8A86", alt="#76817C", tile_mm=600)
plinth_w = wet(stone, darken=0.7, coat=1.0, coat_rough=0.03, ripple=0.04)
coping = D.flat("coping", "#5E6461", 0.5)
wet(coping, darken=0.8, coat=0.8, coat_rough=0.1)
frame_m = D.flat("wpc_frame", "#B9B1A4", 0.45)
wet(frame_m, darken=0.85, coat=1.0, coat_rough=0.05)
red_oxide = D.flat("red_oxide", "#6E2A20", 0.22)                   # the verandah's floor: dry, in the shade
red_oxide.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 0.5
red_oxide.node_tree.nodes["Principled BSDF"].inputs["Coat Roughness"].default_value = 0.12
teak = D.teak("columns", "oiled", val=0.42, sat=1.0)
ceiling = K.white_wall("ceiling", "#E2DCD2", bump=0.1)
lamp_body = D.dark_metal("lamp_body", 0.4)
lamp_glass = bpy.data.materials.new("lamp_glass")
lamp_glass.use_nodes = True
lg = lamp_glass.node_tree.nodes["Principled BSDF"]
lg.inputs["Base Color"].default_value = (*C.srgb("#FFE2B8"), 1)
lg.inputs["Emission Color"].default_value = (*C.srgb("#FFC889"), 1)
lg.inputs["Emission Strength"].default_value = 9.0

# ------------------------------------------------------------------ the court (m; the door wall's face at y = 0)
WALL_H, WALL_T = 3.3, 0.25
PL_H, PL_D = 0.15, 0.6                     # the stone plinth the doors stand on, in front of the wall
COURT_Y0 = -3.4                            # the verandah's edge
VER_Z = 0.3                                # the verandah stands a step above the court
EAVE_Y, EAVE_Z = -3.25, 3.0
COL_Y = -3.62
X0, X1 = -9.0, 9.0
DOOR_H = 2.1
LEAVES = ["wpc-cnc-door", "wpc-digital-veneer-door", "wpc-cnc-door", "wpc-digital-veneer-door"]
XS = [-4.8, -1.6, 1.6, 4.8]
HOLD = 1.6                                  # the camera settles on the door here


def mm(v):
    return v * 1000


def box(name, x0, x1, y0, y1, z0, z1, mat, grain="z", bevel=1.2):
    D.box(name, (mm(x1 - x0), mm(y1 - y0), mm(z1 - z0)), (mm((x0 + x1) / 2), mm((y0 + y1) / 2), mm((z0 + z1) / 2)),
          mat, grain, bevel)


box("court", X0 - 4, X1 + 4, COURT_Y0, 0.0, -0.1, 0.0, court, "x", 0)
box("plinth", X0, X1, -PL_D, 0.0, 0.0, PL_H, stone, "x", 4)
flows = []
openings = []
for i, (leaf, x) in enumerate(zip(LEAVES, XS)):
    d, w = K.photo_door(leaf, DOOR_H, 0.035, lip=D.flat(f"lip_{i}", "#8D8478", 0.4), gloss=0.0)
    d.location = (x, 0.05, PL_H)
    flows.append(wet_face(d.data.materials[0]))
    fw = 0.065
    ox0, ox1 = x - w / 2 - fw, x + w / 2 + fw
    openings.append((ox0, ox1))
    top = PL_H + DOOR_H
    box(f"jamb_l{i}", ox0, x - w / 2, 0.0, 0.14, PL_H, top + fw, frame_m)
    box(f"jamb_r{i}", x + w / 2, ox1, 0.0, 0.14, PL_H, top + fw, frame_m)
    box(f"head_{i}", ox0, ox1, 0.0, 0.14, top, top + fw, frame_m, "x")
    box(f"lintel_{i}", ox0, ox1, 0.0, WALL_T, top + fw, WALL_H, wall_m, "x", 0)
    box(f"sill_{i}", ox0, ox1, 0.0, WALL_T, 0.0, PL_H, stone, "x", 2)
    # a lamp over the door: a dark box with a warm glass face, and the light it throws down the wet leaf
    lz = top + fw + 0.32
    box(f"lamp_{i}", x - 0.07, x + 0.07, -0.13, 0.0, lz - 0.12, lz + 0.12, lamp_body, "z", 3)
    box(f"lamp_glass_{i}", x - 0.055, x + 0.055, -0.135, -0.125, lz - 0.1, lz + 0.1, lamp_glass, "z", 0)
    K.spot(f"lamp_spot_{i}", (x, -0.22, lz - 0.05), (x, 0.0, PL_H + 0.9), 90, "#FFBE7A", 80, 0.9, 0.03)
    K.point(f"lamp_glow_{i}", (x, -0.2, lz), 6, "#FFC889", 0.05)
edges = [X0] + [e for o in openings for e in o] + [X1]
for k in range(0, len(edges), 2):
    box(f"wall_{k}", edges[k], edges[k + 1], 0.0, WALL_T, 0.0, WALL_H, wall_m, "z", 0)
box("coping", X0, X1, -0.04, WALL_T + 0.04, WALL_H, WALL_H + 0.08, coping, "x", 2)
# between the doors: plants in clay pots on the plinth, wet
K.model("potted_plant_02", (-3.2, -0.3, PL_H), rot_deg=40, height=1.15)
K.model("potted_plant_04", (0.0, -0.3, PL_H), rot_deg=160, height=0.95)
K.model("potted_plant_02", (3.2, -0.3, PL_H), rot_deg=250, height=1.05)

# the verandah the camera walks along: a red-oxide floor a step up, teak columns, a roof slab with a teak eave
box("verandah", X0 - 4, X1 + 4, COURT_Y0 - 5.0, COURT_Y0, -0.1, VER_Z, red_oxide, "x", 0)
box("step", X0 - 4, X1 + 4, COURT_Y0 - 0.02, COURT_Y0 + 0.3, -0.1, VER_Z * 0.5, stone, "x", 3)
box("roof", X0 - 4, X1 + 4, COURT_Y0 - 5.0, EAVE_Y, EAVE_Z, EAVE_Z + 0.18, ceiling, "x", 0)
box("eave", X0 - 4, X1 + 4, EAVE_Y - 0.16, EAVE_Y, EAVE_Z - 0.22, EAVE_Z + 0.2, teak, "x", 3)
for k in range(-3, 4):
    cx = k * 3.2
    D.cylinder(f"col_{k}", 90, mm(EAVE_Z - VER_Z - 0.25), (mm(cx), mm(COL_Y), mm((VER_Z + 0.2 + EAVE_Z - 0.05) / 2)),
               teak)
    box(f"col_base_{k}", cx - 0.16, cx + 0.16, COL_Y - 0.16, COL_Y + 0.16, VER_Z, VER_Z + 0.2, stone, "z", 3)
    box(f"col_cap_{k}", cx - 0.15, cx + 0.15, COL_Y - 0.15, COL_Y + 0.15, EAVE_Z - 0.12, EAVE_Z, teak, "z", 3)

# ------------------------------------------------------------------ light: an overcast monsoon sky (S's), the lamps
w = bpy.data.worlds.new("overcast")
scene.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*C.srgb("#AEB7C2"), 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

# ------------------------------------------------------------------ rain: one mesh of streaks, blown toward the wall
VEL = Vector((0.45, 0.9, -8.0))            # m/s: a little wind from behind the camera, so the drops strike the doors
DIR = VEL.normalized()
TOP = 4.6
FALL = -VEL.z * N / FPS                    # how far the mesh falls over the film
rng = random.Random(6)


def streaks(name, n_drops, xr, yr, zr, r, ln, vel, slant=True):
    """n_drops thin triangular prisms, each the motion-blurred length of a drop, laid along vel. Positions are
    chosen on the ground (xr, yr) and lifted to a height in zr; with slant, a drop higher up starts upwind, so at
    every moment of the fall the column of rain lands inside (xr, yr)."""
    d = vel.normalized()
    bm = bmesh.new()
    for _ in range(n_drops):
        x, y, z = rng.uniform(*xr), rng.uniform(*yr), rng.uniform(*zr)
        if slant:
            x -= vel.x / -vel.z * z
            y -= vel.y / -vel.z * z
        length = rng.uniform(*ln)
        u = d.orthogonal().normalized()
        v = d.cross(u)
        ring = [bm.verts.new(Vector((x, y, z)) + (u * math.cos(a) + v * math.sin(a)) * r) for a in (0, 2.1, 4.2)]
        tip = [bm.verts.new(p.co - d * length) for p in ring]
        for k in range(3):
            bm.faces.new((ring[k], ring[(k + 1) % 3], tip[(k + 1) % 3], tip[k]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.visible_shadow = False
    ob.visible_diffuse = False
    return ob


def rain_material():
    rm = bpy.data.materials.new("rain")
    rm.use_nodes = True
    n, l = rm.node_tree.nodes, rm.node_tree.links
    n.remove(n["Principled BSDF"])
    gl = n.new("ShaderNodeBsdfGlossy")
    gl.inputs["Roughness"].default_value = 0.1
    em = n.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*C.srgb("#DDE4EC"), 1)
    em.inputs["Strength"].default_value = 0.16
    ad = n.new("ShaderNodeAddShader")
    l.new(gl.outputs[0], ad.inputs[0])
    l.new(em.outputs[0], ad.inputs[1])
    tr = n.new("ShaderNodeBsdfTransparent")
    mx = n.new("ShaderNodeMixShader")
    mx.inputs["Fac"].default_value = 0.32                # mostly clear: rain is seen where it catches light
    l.new(tr.outputs[0], mx.inputs[1])
    l.new(ad.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], n["Material Output"].inputs["Surface"])
    return rm


rm = rain_material()
area = (X1 - X0) * (-0.02 - COURT_Y0 - 0.05)
count = int(area * (TOP + FALL) * 32) // (3 if C.args.test else 1)
rain = streaks("rain", count, (X0, X1), (COURT_Y0 + 0.05, -0.02), (0.0, TOP + FALL), 0.001, (0.06, 0.1), VEL)
rain.data.materials.append(rm)
# off the eave: a curtain of fat drips falling straight, close to the lens (the roof hides them above the eave)
EVEL = Vector((0.0, 0.0, -7.0))
drips = streaks("drips", int((X1 - X0) * 20 * (EAVE_Z + -EVEL.z * N / FPS) / EAVE_Z) // (3 if C.args.test else 1),
                (X0, X1), (EAVE_Y + 0.02, EAVE_Y + 0.06), (0.0, EAVE_Z + -EVEL.z * N / FPS), 0.0022, (0.07, 0.12),
                EVEL, slant=False)
drips.data.materials.append(rm)

# ------------------------------------------------------------------ the camera: along the verandah, behind the columns
cam = C.camera(26 if opt.phone else 28)
if opt.phone:
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 2.8
EYE = VER_Z + 1.25
START = Vector((-4.3, -4.9, EYE + 0.05))
END = Vector((HOLD, -4.5, EYE))


def place(t):
    e = C.ease_in_out(min(t / 0.86, 1.0))            # the last beat holds on the door while the rain goes on
    cam.location = START.lerp(END, e)
    aim = Vector((cam.location.x + 2.3 * (1 - e), 0.0, PL_H + 1.05))
    C.look_at(cam, aim)
    cam.data.dof.focus_distance = (aim - cam.location).length
    rain.location = VEL * (t * N / FPS)
    drips.location = EVEL * (t * N / FPS)
    for s in flows:
        s.default_value[2] = t * 5.0                 # the rivulets run down the doors
    court_w.default_value = t * 9.0
    plinth_w.default_value = t * 9.0


F.film(cam, place, N, C.args.out,
       extra=[(rain, "location"), (drips, "location"), (court_w, "default_value"), (plinth_w, "default_value")]
       + [(s, "default_value") for s in flows])

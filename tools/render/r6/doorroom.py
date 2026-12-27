"""PROTOTYPE round 6 · the home page's room (26 Dec 2026): one doorway in a pale, sunlit wall, and any door in the
catalogue can stand in it. The door here is blank and white; the page lays the chosen photograph into the opening and
multiplies it by this light (src/reboot/r6/Room.tsx), so changing the door is a swipe, not a render.

The camera is level and square to the wall, so the opening is a plain rectangle in the picture: rect.json says where, in
shares of the picture. Same plaster and the same slant of sun as making.py, the film before it on the page.

  blender -b --factory-startup --python tools/render/r6/doorroom.py -- --out <dir> --shot phone|desk --size 1080x1496 [--test]
      (computers: --shot desk --size 2400x1350)
"""
import json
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
C.setup_cycles(exposure=0.30, bounces=10)
import bpy  # noqa: E402
import doorkit as D  # noqa: E402
import kit3 as K  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

scene = C.scene
PHONE = opt.shot == "phone"
H = 2.12                                # the leaf, m; its shape is the middle of the catalogue's (1.93 to 2.45 tall to 1)
W = H / 2.12
F = 0.062                               # the frame's face

wall_m = K.white_wall("wall", "#EFEEEC", bump=0.16)
frame_m = D.plaster("frame", "#F4F2EE", rough=0.42, bump=0.008)
floor_m = D.stone("floor", base="#DAD7D1", alt="#D0CDC6", tile_mm=600, rough=0.34, joint="#A9A69F")
skirt_m = D.plaster("skirt", "#E3E1DC", rough=0.45, bump=0.01)


def slab(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0):
    return D.box(name, ((x1 - x0) * 1000, (y1 - y0) * 1000, (z1 - z0) * 1000),
                 ((x0 + x1) * 500, (y0 + y1) * 500, (z0 + z1) * 500), mat, "z", bevel)


W2 = W / 2 + 0.003
slab("floor", -9, 9, -9, 0.2, -0.05, 0, floor_m)         # its tiles start at the door's middle
slab("wall_l", -9, -W2, 0, 0.14, 0, 4.4, wall_m)
slab("wall_r", W2, 9, 0, 0.14, 0, 4.4, wall_m)
slab("wall_t", -W2, W2, 0, 0.14, H + 0.008, 4.4, wall_m)
slab("jamb_l", -W2 - F, -W2, -0.018, 0.14, 0, H + 0.008 + F, frame_m, 1.5)
slab("jamb_r", W2, W2 + F, -0.018, 0.14, 0, H + 0.008 + F, frame_m, 1.5)
slab("head", -W2, W2, -0.018, 0.14, H + 0.008, H + 0.008 + F, frame_m, 1.5)
for nm, a, b in (("sk_l", -9, -W2 - F), ("sk_r", W2 + F, 9)):
    slab(nm, a, b, -0.012, 0, 0, 0.09, skirt_m, 1.0)
blank = D.plaster("blank", "#E9E9E9", rough=0.5, bump=0.0)
slab("leaf", -W / 2, W / 2, 0.012, 0.052, 0.006, H, blank, 1.0)

# beside it, where a home keeps a stool: brass, and something green
sx, sy = (W2 + F + 0.37, -0.30) if PHONE else (W2 + F + 0.62, -0.42)
sh = 0.41 if PHONE else 0.46
stool = K.model("wooden_stool_01", (sx, sy, 0), rot_deg=18, height=sh)
for ob in stool.children_recursive:                 # the scan is greyed driftwood: oiled wood instead
    for sl in ob.material_slots:
        nt = sl.material.node_tree
        bs = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED")
        lk = next(k for k in nt.links if k.to_node == bs and k.to_socket.name == "Base Color")
        hs = nt.nodes.new("ShaderNodeHueSaturation")
        hs.inputs["Hue"].default_value, hs.inputs["Saturation"].default_value, hs.inputs["Value"].default_value = 0.512, 1.5, 0.62
        nt.links.new(lk.from_socket, hs.inputs["Color"])
        nt.links.new(hs.outputs["Color"], bs.inputs["Base Color"])
K.model("brass_vase_01", (sx, sy, sh), rot_deg=0, height=0.30)
# phones have no room for the plant: it stands just out of the picture, and only its shadow comes in
K.model("potted_plant_02", (-W2 - F - (0.80 if PHONE else 0.55), -0.55, 0), rot_deg=30, height=1.2)

# ------------------------------------------------------------------ light: one sun, low from the left, through a wide opening
C.world_color("#F4F3F1", 0.66)
fill = C.area("fill", (1.6, -5.2, 2.6), 3.2, 40, "#F6F8FF", (0, -1.0, 0.8))
fill.visible_camera = fill.visible_glossy = False
sun = C.sun("sun", 4.6, "#FFEFD9", 1.0)
C.aim_sun(sun, 38, 50)
to_sun = -(sun.rotation_euler.to_matrix() @ Vector((0, 0, -1)))
right = Vector((-to_sun.y, to_sun.x, 0)).normalized()
up = to_sun.cross(right)
rot = Matrix((right, up, to_sun)).transposed().to_euler()
for side in (-1, 1):
    bpy.ops.mesh.primitive_plane_add(size=1)
    p = bpy.context.active_object
    p.scale = (9, 14, 1)
    p.visible_camera = p.visible_glossy = p.visible_diffuse = False
    p.data.materials.append(D.flat(f"flag{side}", "#000000"))
    edge = (1.9 if PHONE else 3.6) if side > 0 else (-0.62 if PHONE else -0.80)
    p.rotation_euler = rot
    p.location = Vector((0.1, -0.2, 1.0)) + to_sun * 6.0 + right * (edge + side * 4.5)
# the opening's head: the top of the wall stays in the shade, and the light comes down the door
bpy.ops.mesh.primitive_plane_add(size=1)
p = bpy.context.active_object
p.scale = (18, 9, 1)
p.visible_camera = p.visible_glossy = p.visible_diffuse = False
p.data.materials.append(D.flat("flag_top", "#000000"))
p.rotation_euler = rot
p.location = Vector((0, 0, 2.62)) + to_sun * 6.0 + up * 4.5

# ------------------------------------------------------------------ the camera: level, square on
cam = C.camera(50)
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 24.0
TALL = 2.92 if PHONE else 3.02          # what it sees of the wall, top to bottom, m
BELOW = 0.42 if PHONE else 0.46         # and how much of that is under the door's foot
DIST = 5.6
EYE = 1.35
CX = 0.329 if PHONE else 1.42            # the door stands left of the middle
cam.location = (CX, -DIST, EYE)
cam.rotation_euler = (math.pi / 2, 0, 0)
cam.data.lens = 24.0 * DIST / TALL
cam.data.shift_y = (TALL / 2 - BELOW - EYE) / TALL
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 5.6
cam.data.dof.focus_distance = DIST
bpy.context.view_layer.update()
a = world_to_camera_view(scene, cam, Vector((-W / 2, 0.012, H)))
b = world_to_camera_view(scene, cam, Vector((W / 2, 0.012, 0.006)))
rect = {"left": round(a.x, 5), "top": round(1 - a.y, 5), "width": round(b.x - a.x, 5), "height": round(a.y - b.y, 5)}
os.makedirs(C.args.out, exist_ok=True)
with open(os.path.join(C.args.out, f"rect-{opt.shot}.json"), "w") as fh:
    json.dump(rect, fh)
print("RECT", opt.shot, rect, flush=True)
C.render_to(os.path.join(C.args.out, f"room-{opt.shot}.webp"))

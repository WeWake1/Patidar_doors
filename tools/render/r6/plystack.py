"""PROTOTYPE round 6 · the Ply page's opening (the owner's brief: "something like the B hero page but more creative ...
stack different types and thickness of ply's ... 18mm, 16mm, 25mm, 12mm, 9mm, 6mm").

Round 1's B was a still life of four offcuts that turned under the cursor, with labels riding the render. Here the
still life is plywood alone: six offcuts, 25, 18, 16, 12, 9 and 6 mm, each built ply by ply (face veneers, the
cross-banded core, the glue lines between them; the 25 mm is a blockboard, a core of solid battens whose ends show
on its cut edge). They start as one neat stack and fan open about a corner like a swatch deck, so every cut edge
shows its layers. Two sequences from the same camera rig:
  fan/NNN.webp     the stack fanning open (the camera at the middle of the orbit)
  orbit/NNN.webp   the open fan, the camera turning round it (frame (N-1)/2 is the fan's last frame)
  hotspots.json    each sheet's label anchor (the middle of its front edge) in every frame of both, 0..1 of the frame

The thicknesses are the owner's; the plies are representative (no product is named on the render).

  blender -b --factory-startup --python tools/render/r6/plystack.py -- --out reboot/frames/r6/ply/desk
  blender ... -- --out reboot/frames/r6/ply/phone --phone
      [--fan 36] [--orbit 49] [--only fan|orbit] [--frames 0,18,35] [--test]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import common as C  # noqa: E402
import doorkit as D  # noqa: E402
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

ap = C.argparse.ArgumentParser()
ap.add_argument("--phone", action="store_true")
ap.add_argument("--fan", type=int, default=36)
ap.add_argument("--orbit", type=int, default=49)
ap.add_argument("--only", default="")
opt, _ = ap.parse_known_args(C.argv)
BG, BG_STRENGTH = "#F2F2F0", 1.6

C.setup_cycles(look="AgX - Medium High Contrast", exposure=-0.5, bounces=10)
scene = C.scene
if opt.phone:
    scene.render.resolution_x, scene.render.resolution_y = 800, 1000

# ------------------------------------------------------------------ materials: a face veneer, long and cross core plies
def ply_mats(key, face_tint, core_val=1.0, cross_val=0.62, face_val=0.95):
    face = D.wood(f"face_{key}", "teak_veneer", sat=0.72, val=face_val, hue=0.515, rough=(0.5, 0.7), tint=face_tint)
    long_ = D.wood(f"long_{key}", "Wood087", tile_m=0.08, sat=0.7, val=core_val, hue=0.51, rough=(0.6, 0.8),
                   normal=0.7, tint="#F3E2C6")
    cross = D.wood(f"cross_{key}", "Wood087", tile_m=0.05, sat=1.2, val=cross_val, hue=0.495, rough=(0.65, 0.85),
                   normal=0.9, tint="#D9B48E")
    return face, long_, cross


batten = D.wood("batten", "Wood092", sat=0.75, val=1.02, rough=(0.6, 0.8))
glue = D.flat("glue", "#3B2A1E", 0.7)

# (thickness mm, plies, face tint, plan offset): bottom to top
SHEETS = [
    (25, "block", "#E6CBA2"),
    (18, 9, "#C3906A"),        # a deeper, redder face: the marine sheets read this way
    (16, 9, "#E4C9A0"),
    (12, 7, "#EAD4B0"),
    (9, 5, "#DDBB92"),
    (6, 3, "#E8CFA8"),
]
L, Wd = 640.0, 380.0          # every offcut's plan, mm
PIVOT = (-L / 2 + 30, -Wd / 2 + 30)  # the front-left corner: the sheets fan away from the camera about it
FAN = [0, 10, 20, 30, 40, 50]        # each sheet's final turn about the pivot, degrees (anticlockwise from above)

root = D.empty("stack")
sheets, anchors, side_anchors = [], [], []
z = 0.0
for i, (T, plies, tint) in enumerate(SHEETS):
    face, long_, cross = ply_mats(str(i), tint, core_val=0.95 - 0.02 * i, cross_val=0.72 + 0.015 * i)
    pv = D.empty(f"pivot_{i}", (PIVOT[0], PIVOT[1], z), root)          # the sheet turns about its pivot corner
    sh = D.empty(f"sheet_{i}", (-PIVOT[0], -PIVOT[1], 0), pv)          # the sheet's centre, in pivot space
    if plies == "block":
        layers = [(1.2, "face"), (2.0, "cross"), (18.6, "core"), (2.0, "cross"), (1.2, "face")]
    else:
        face_t = 0.9
        inner = (T - 2 * face_t) / (plies - 2)
        layers = [(face_t, "face")] + [(inner, "cross" if k % 2 == 0 else "long") for k in range(plies - 2)] + [
            (face_t, "face")]
    zz = 0.0
    for k, (t, kind) in enumerate(layers):
        zc = zz + t / 2
        if kind == "core":                                              # blockboard: solid battens, edge-glued
            nb = 15
            bw = Wd / nb
            for b in range(nb):
                D.box(f"batten_{i}_{b}", (L, bw - 0.4, t), (0, -Wd / 2 + bw * (b + 0.5), zc), batten, "x", 0.25, sh)
        else:
            mat = {"face": face, "long": long_, "cross": cross}[kind]
            D.box(f"ply_{i}_{k}", (L, Wd, t), (0, 0, zc), mat, "x" if kind != "cross" else "y", 0.18, sh, segments=1)
        zz += t
        if k < len(layers) - 1:                                          # a glue line, a hair proud of the edges
            D.box(f"glue_{i}_{k}", (L + 0.08, Wd + 0.08, 0.32), (0, 0, zz), glue, "x", 0, sh)
    anchors.append(D.empty(f"a_{i}", (0, -Wd / 2, T / 2), sh))         # the middle of its front edge
    side_anchors.append(D.empty(f"s_{i}", (L / 2, 0, T / 2), sh))      # the middle of its right (cut) edge
    sheets.append(pv)
    z += T

D.floor("floor", (40000, 40000), D.cyc("cyc", "#F0F0EE", BG, (5.0, 13.0), bg_strength=BG_STRENGTH))

# ------------------------------------------------------------------ light (B's studio)
C.world_hdri("studio_small_09_2k.hdr", strength=0.45, rotate_deg=150, camera_color=BG, camera_strength=BG_STRENGTH)
C.area("key", (-2.0, -1.9, 2.4), 2.4, 480, "#FFF4E8", (0, 0, 0.05))
C.area("rim", (1.5, 2.4, 1.6), 2.0, 340, "#FFFFFF", (0, 0, 0.05))
C.area("kick", (2.4, -1.8, 0.45), 1.4, 150, "#EAF0FF", (0, 0, 0.05))     # rakes the cut edges, so the plies read


def fan(t):
    """t 0..1: the stack fans open, the top sheet leading."""
    n = len(sheets)
    for i, pv in enumerate(sheets):
        lag = (n - 1 - i) * 0.07
        k = C.ease_in_out(min(max((t - lag) / (1 - 0.07 * (n - 1)), 0.0), 1.0))
        pv.rotation_euler.z = math.radians(FAN[i] * k)


# ------------------------------------------------------------------ the camera: low and close, the cut edges in view
cam = C.camera(50 if not opt.phone else 40)
if opt.phone:
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
else:
    cam.data.shift_x = -0.13                 # the stack sits right of centre, clear of the words
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 6.3
T0 = Vector((0.0, 0.0, 0.04))                # the closed stack's centre
T1 = Vector((-0.10, 0.08, 0.04))             # the open fan's centre: the orbit turns about it
RADIUS = 1.85 if not opt.phone else 1.62
ELEV = math.radians(18 if not opt.phone else 26)
AZ_MID = math.radians(26)
AZ_SPAN = math.radians(20)


def place(az, target):
    cam.location = target + Vector((math.sin(az) * math.cos(ELEV), -math.cos(az) * math.cos(ELEV), math.sin(ELEV))) * RADIUS
    C.look_at(cam, target)
    cam.data.dof.focus_distance = RADIUS


def spots(store):
    bpy.context.view_layer.update()
    for i, (a, s) in enumerate(zip(anchors, side_anchors)):
        p = world_to_camera_view(scene, cam, a.matrix_world.translation)
        q = world_to_camera_view(scene, cam, s.matrix_world.translation)
        store[str(i)].append([round(p.x, 4), round(1 - p.y, 4), round(q.x, 4), round(1 - q.y, 4)])


out = C.args.out
hot = {"fan": {str(i): [] for i in range(len(sheets))}, "orbit": {str(i): [] for i in range(len(sheets))}}
NF, NO = opt.fan, opt.orbit
if opt.only != "orbit":
    os.makedirs(os.path.join(out, "fan"), exist_ok=True)
    for f in range(NF):
        t = f / (NF - 1)
        place(AZ_MID, T0.lerp(T1, C.ease_in_out(t)))   # the camera drifts with the opening fan
        fan(t)
        spots(hot["fan"])
        if f in C.frame_list(NF):
            C.render_to(os.path.join(out, "fan", f"{f:03d}.webp"))
if opt.only != "fan":
    os.makedirs(os.path.join(out, "orbit"), exist_ok=True)
    fan(1.0)
    for f in range(NO):
        az = AZ_MID + AZ_SPAN * (f / (NO - 1) - 0.5) * 2
        place(az, T1)
        spots(hot["orbit"])
        if f in C.frame_list(NO):
            C.render_to(os.path.join(out, "orbit", f"{f:03d}.webp"))
if not C.args.frames:
    with open(os.path.join(out, "hotspots.json"), "w") as fh:
        json.dump({"fan": NF, "orbit": NO, "mm": [s[0] for s in SHEETS], "spots": hot}, fh)
    print("HOTSPOTS written")

"""PROTOTYPE round 6 · the nameplate for every door page ("H" on each door's own page, the owner's round-6 brief).

Round 2's H engraved a name into a plate on one rendered door. Round 6 puts it on every door in the catalogue, so the
plate is rendered alone: brushed brass on two stand-offs, square on to an orthographic camera (the leaf photographs
are square-on cut-outs, so a flat plate composites onto them without perspective), on a transparent background,
with its own soft shadow caught on an invisible door surface behind it. Rendered twice from the same camera, as H
was: the plain plate, and the plate's face as black enamel, which is what shows where the letters are cut. Writes:
  base.webp    the plate and its shadow, RGBA
  enamel.webp  the same, the face as black enamel
  plate.json   the face's corners in pixels, its size in mm, the whole picture's size in mm, the light's direction

  blender -b --factory-startup --python tools/render/r6/plate.py -- --out reboot/frames/r6/plate --size 1200x480
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import common as C  # noqa: E402
import doorkit as D  # noqa: E402
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Vector  # noqa: E402

scene = C.scene
C.setup_cycles(exposure=-0.35, bounces=10, samples=256)
scene.render.film_transparent = True

# ------------------------------------------------------------------ the plate: brushed brass on stand-offs (H's plate)
PW, PH, PT = 300.0, 92.0, 4.0
STAND = 9.0                                   # how far the plate stands off the door
root = D.empty("plate", (0, -STAND - PT / 2, 0))
brushed = D.metal("brushed_brass", "#D9B46A", rough=0.26, rough_var=0.05, aniso=0.6)
D.box("plate_body", (PW, PT, PH), (0, 0, 0), brushed, "x", 1.4, root, segments=3)
face_mat = D.metal("plate_face", "#D9B46A", rough=0.24, rough_var=0.05, aniso=0.6)
face = D.box("plate_face", (PW - 6, 0.2, PH - 6), (0, -PT / 2 - 0.1, 0), face_mat, "x", 0, root)
for sx in (-1, 1):
    for sz in (-1, 1):
        D.cylinder(f"cap_{sx}_{sz}", 4.2, 3.0, (sx * (PW / 2 - 13), -PT / 2 - 1.5, sz * (PH / 2 - 13)),
                   D.brass("cap", 0.18), "y", root, 32, 1.2)
for sx in (-1, 1):
    D.cylinder(f"standoff_{sx}", 6, STAND, (sx * (PW / 2 - 13), PT / 2 + STAND / 2, 0), D.brass("standoff", 0.3), "y",
               root, 24, 0.5)

# the door's surface: catches the plate's shadow and nothing else (it renders as alpha)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0), rotation=(1.5707963, 0, 0))
door = bpy.context.active_object
door.scale = (1.2, 1.2, 1.0)
door.is_shadow_catcher = True
door.data.materials.append(D.flat("door_surface", "#8A6A4A", 0.5))

# ------------------------------------------------------------------ light: a soft key from the upper left, a fill
C.world_hdri("photo_studio_loft_hall_2k.hdr", strength=0.35, rotate_deg=70)
KEY = Vector((-1.6, -1.5, 1.2))
C.area("key", tuple(KEY), 1.2, 260, "#FFF2E2", (0.0, 0.0, 0.0))
C.area("fill", (1.4, -1.6, -0.3), 1.6, 45, "#EEF2FF", (0.0, 0.0, 0.0))
C.area("top", (0.2, -0.6, 1.6), 0.6, 35, "#FFE7C6", (0.0, 0.0, 0.0))

# ------------------------------------------------------------------ an orthographic camera, square on
cam = C.camera(50)
cam.data.type = "ORTHO"
W_MM = 360.0                                  # the picture's width in mm (the plate and room for its shadow)
cam.data.ortho_scale = W_MM / 1000
cam.location = (0, -1.0, 0)
C.look_at(cam, Vector((0, 0, 0)))
RW = int(scene.render.resolution_x * scene.render.resolution_percentage / 100)
RH = int(scene.render.resolution_y * scene.render.resolution_percentage / 100)
H_MM = W_MM * RH / RW


def render_rgba(path):
    s = scene.render.image_settings
    s.file_format = "WEBP"
    s.color_mode = "RGBA"
    s.quality = 92
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("WROTE", path, flush=True)


out = C.args.out
render_rgba(os.path.join(out, "base.webp"))
enamel = bpy.data.materials.new("enamel")
enamel.use_nodes = True
eb = enamel.node_tree.nodes["Principled BSDF"]
eb.inputs["Base Color"].default_value = (*C.srgb("#141210"), 1)
eb.inputs["Roughness"].default_value = 0.22
eb.inputs["Coat Weight"].default_value = 0.4
face.material_slots[0].material = enamel
render_rgba(os.path.join(out, "enamel.webp"))

bpy.context.view_layer.update()
mw = face.matrix_world
quad = []
for lx, lz in ((-(PW - 6) / 2, (PH - 6) / 2), ((PW - 6) / 2, (PH - 6) / 2), ((PW - 6) / 2, -(PH - 6) / 2),
               (-(PW - 6) / 2, -(PH - 6) / 2)):
    c = world_to_camera_view(scene, cam, mw @ Vector((lx * D.MM, -0.1 * D.MM, lz * D.MM)))
    quad.append([round(c.x * RW, 2), round((1 - c.y) * RH, 2)])
light = KEY.normalized()
with open(os.path.join(out, "plate.json"), "w") as fh:
    json.dump({"size": [RW, RH], "quad": quad, "plate_mm": [PW - 6, PH - 6], "picture_mm": [W_MM, round(H_MM, 2)],
               "plate_outer_mm": [PW, PH], "light": [round(light.x, 3), round(-light.z, 3)]}, fh)
print("PLATE", quad)

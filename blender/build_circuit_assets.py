"""
Shubh Sananse - Isometric Circuit Portfolio
Blender 4.x Procedural 3D Monument & Animation Generator (.blend + .glb)

Usage (from project root):
    blender --background --python blender/build_circuit_assets.py

Outputs:
    - blender/isometric_circuit_portfolio.blend  (full editable master scene)
    - public/models/cpu_core.glb                 (animated central quantum CPU)
    - public/models/works.glb                    (animated server & holo-cube)
    - public/models/contact.glb                  (animated parabolic dish & pulse rings)
    - public/models/resume.glb                   (animated vault door & holo-CV scanner)
    - public/models/about.glb                    (animated dual-screen command desk)
    - public/models/skills.glb                   (animated articulated robotic arm & core)
    - public/models/experience.glb               (animated holographic war-table & EQ)
    - public/models/credentials.glb              (animated trophy pedestal & orbital halos)
    - public/models/backstage.glb                (animated stargate portal & iris vortex)

Once exported to `public/models/*.glb`, the React/Three.js app can load them
automatically via GLTFLoader with embedded keyframe animations.
"""

import math
import os
import bpy


FRAME_START = 1
FRAME_END = 120
FPS = 30

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
MODELS_OUT_DIR = os.path.join(PROJECT_ROOT, "public", "models")
BLEND_OUT_PATH = os.path.join(SCRIPT_DIR, "isometric_circuit_portfolio.blend")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = FRAME_START
    scene.frame_end = FRAME_END
    scene.render.fps = FPS
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items else "BLENDER_EEVEE"


def make_material(name, base_color, metallic=0.8, roughness=0.3, emission_color=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if emission_color and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission_color, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif emission_color and "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (*emission_color, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0 and hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    return mat


def create_materials():
    return {
        "chassis": make_material("Mat_AnodizedChassis", (0.04, 0.055, 0.085), metallic=0.88, roughness=0.28),
        "titanium": make_material("Mat_BrushedTitanium", (0.20, 0.25, 0.32), metallic=0.82, roughness=0.34),
        "chrome": make_material("Mat_ChromeTrim", (0.72, 0.78, 0.86), metallic=0.96, roughness=0.14),
        "cyan": make_material(
            "Mat_CyanEmissive",
            (0.25, 0.90, 1.0),
            metallic=0.1,
            roughness=0.2,
            emission_color=(0.35, 0.92, 1.0),
            emission_strength=5.5,
        ),
        "core": make_material(
            "Mat_CyanCore",
            (0.85, 0.99, 1.0),
            metallic=0.0,
            roughness=0.1,
            emission_color=(0.75, 0.98, 1.0),
            emission_strength=9.0,
        ),
        "holo": make_material(
            "Mat_GlassHolo",
            (0.32, 0.92, 1.0),
            metallic=0.05,
            roughness=0.08,
            emission_color=(0.30, 0.90, 1.0),
            emission_strength=2.5,
            alpha=0.38,
        ),
    }


def add_bevel(obj, width=0.025, segments=3):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    return obj


def assign_mat(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return obj


def ensure_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def add_box(col, name, size, location, mat, bevel=0.02, rotation=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_cylinder(col, name, radius, depth, location, mat, vertices=32, bevel=0.012, rotation=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_torus(col, name, major_radius, minor_radius, location, mat, rotation=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=48,
        minor_segments=16,
        major_radius=major_radius,
        minor_radius=minor_radius,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.active_object
    obj.name = name
    assign_mat(obj, mat)
    link_to_collection(obj, col)
    if parent:
        obj.parent = parent
    return obj


def keyframe_loop_rotation(obj, axis_index=2, turns=1.0):
    obj.rotation_mode = "XYZ"
    start_rot = list(obj.rotation_euler)
    end_rot = list(start_rot)
    end_rot[axis_index] += math.tau * turns

    obj.rotation_euler = start_rot
    obj.keyframe_insert(data_path="rotation_euler", frame=FRAME_START)
    obj.rotation_euler = end_rot
    obj.keyframe_insert(data_path="rotation_euler", frame=FRAME_END)

    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


def keyframe_bob(obj, axis_index=2, amplitude=0.14):
    base = list(obj.location)
    mid = list(base)
    mid[axis_index] += amplitude

    obj.location = base
    obj.keyframe_insert(data_path="location", frame=FRAME_START)
    obj.location = mid
    obj.keyframe_insert(data_path="location", frame=(FRAME_START + FRAME_END) // 2)
    obj.location = base
    obj.keyframe_insert(data_path="location", frame=FRAME_END)


def keyframe_oscillate_rotation(obj, axis_index=2, amplitude=0.55):
    obj.rotation_mode = "XYZ"
    base = list(obj.rotation_euler)
    pos = list(base)
    neg = list(base)
    pos[axis_index] += amplitude
    neg[axis_index] -= amplitude

    obj.rotation_euler = base
    obj.keyframe_insert(data_path="rotation_euler", frame=FRAME_START)
    obj.rotation_euler = pos
    obj.keyframe_insert(data_path="rotation_euler", frame=30)
    obj.rotation_euler = neg
    obj.keyframe_insert(data_path="rotation_euler", frame=90)
    obj.rotation_euler = base
    obj.keyframe_insert(data_path="rotation_euler", frame=FRAME_END)


def build_cpu_core(mats):
    col = ensure_collection("cpu_core")
    add_box(col, "CPU_Base", (2.4, 2.4, 0.22), (0, 0, 0.11), mats["chassis"], bevel=0.04)
    add_box(col, "CPU_GlowRim", (2.12, 2.12, 0.08), (0, 0, 0.24), mats["cyan"], bevel=0.01)
    add_box(col, "CPU_Die", (1.58, 1.58, 0.16), (0, 0, 0.34), mats["titanium"], bevel=0.03)
    add_box(col, "CPU_CorePad", (1.06, 1.06, 0.10), (0, 0, 0.44), mats["core"], bevel=0.015)

    # Counter-rotating gyroscopic energy rings
    ring_outer = add_torus(col, "CPU_GyroOuter", 1.05, 0.032, (0, 0, 1.25), mats["cyan"], rotation=(0.45, 0.2, 0))
    ring_inner = add_torus(col, "CPU_GyroInner", 0.72, 0.026, (0, 0, 1.25), mats["core"], rotation=(-0.55, 0.35, 0))
    keyframe_loop_rotation(ring_outer, axis_index=2, turns=1.0)
    keyframe_loop_rotation(ring_inner, axis_index=2, turns=-2.0)

    # Levitating Quantum Octahedron Crystal
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.34, location=(0, 0, 1.25))
    crystal = bpy.context.active_object
    crystal.name = "CPU_QuantumCrystal"
    assign_mat(crystal, mats["core"])
    link_to_collection(crystal, col)
    keyframe_loop_rotation(crystal, axis_index=2, turns=2.0)
    keyframe_bob(crystal, axis_index=2, amplitude=0.18)
    return col


def build_works(mats):
    col = ensure_collection("works")
    add_box(col, "Works_Plinth", (2.4, 2.4, 0.12), (0, 0, 0.06), mats["titanium"], bevel=0.03)
    racks = [
        (-0.72, -0.68, 1.65),
        (0.0, -0.76, 1.98),
        (0.72, -0.68, 1.58),
        (-0.76, 0.12, 1.48),
        (0.72, 0.12, 1.46),
    ]
    for i, (rx, ry, h) in enumerate(racks):
        add_box(col, f"Works_Rack_{i}", (0.48, 0.48, h), (rx, ry, h * 0.5 + 0.12), mats["chassis"], bevel=0.025)
        add_box(col, f"Works_LED_{i}", (0.06, 0.04, h * 0.72), (rx + 0.14, ry + 0.24, h * 0.52 + 0.12), mats["cyan"], bevel=0.005)

    # Animated holographic project cube floating at center
    holo_cube = add_box(col, "Works_HoloCube", (0.52, 0.52, 0.52), (0, 0.25, 1.38), mats["holo"], bevel=0.04)
    keyframe_loop_rotation(holo_cube, axis_index=2, turns=1.0)
    keyframe_bob(holo_cube, axis_index=2, amplitude=0.16)

    orbit_ring = add_torus(col, "Works_OrbitRing", 0.58, 0.022, (0, 0.25, 1.38), mats["cyan"], rotation=(0.35, 0, 0))
    keyframe_loop_rotation(orbit_ring, axis_index=2, turns=-1.0)
    return col


def build_contact(mats):
    col = ensure_collection("contact")
    add_cylinder(col, "Contact_Pedestal", 0.68, 0.64, (0, 0, 0.32), mats["chassis"])
    add_torus(col, "Contact_BaseGlow", 0.72, 0.03, (0, 0, 0.08), mats["cyan"])

    # Rotating dish turret
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0.88))
    turret = bpy.context.active_object
    turret.name = "Contact_Turret"
    link_to_collection(turret, col)
    keyframe_oscillate_rotation(turret, axis_index=2, amplitude=0.72)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.92, location=(0, 0, 0.1))
    dish = bpy.context.active_object
    dish.name = "Contact_Dish"
    dish.scale = (1.0, 1.0, 0.34)
    dish.rotation_euler = (0.52, 0, 0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign_mat(dish, mats["chassis"])
    link_to_collection(dish, col)
    dish.parent = turret

    add_torus(col, "Contact_DishRim", 0.90, 0.035, (0, 0.05, 0.16), mats["core"], rotation=(0.52, 0, 0), parent=turret)
    add_cylinder(col, "Contact_FeedHorn", 0.05, 0.72, (0, -0.24, 0.52), mats["chrome"], rotation=(0.52, 0, 0), parent=turret)

    # Pulsing signal ring rising from dish
    pulse = add_torus(col, "Contact_SignalPulse", 0.32, 0.022, (0, -0.35, 0.95), mats["core"], rotation=(0.52, 0, 0), parent=turret)
    pulse.scale = (0.5, 0.5, 0.5)
    pulse.keyframe_insert(data_path="scale", frame=FRAME_START)
    pulse.scale = (2.1, 2.1, 2.1)
    pulse.keyframe_insert(data_path="scale", frame=FRAME_END)
    return col


def build_resume(mats):
    col = ensure_collection("resume")
    add_box(col, "Resume_Base", (1.7, 1.35, 0.14), (0, 0, 0.07), mats["titanium"], bevel=0.03)
    add_box(col, "Resume_Vault", (0.92, 0.82, 1.76), (0.18, -0.05, 0.95), mats["chassis"], bevel=0.03)

    # Hinged animated door
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0.62, 0.37, 0.95))
    door_hinge = bpy.context.active_object
    door_hinge.name = "Resume_DoorHinge"
    link_to_collection(door_hinge, col)
    door_hinge.rotation_euler = (0, 0, -0.15)
    door_hinge.keyframe_insert(data_path="rotation_euler", frame=FRAME_START)
    door_hinge.rotation_euler = (0, 0, -1.45)
    door_hinge.keyframe_insert(data_path="rotation_euler", frame=60)
    door_hinge.rotation_euler = (0, 0, -0.15)
    door_hinge.keyframe_insert(data_path="rotation_euler", frame=FRAME_END)

    add_box(col, "Resume_Door", (0.78, 0.07, 1.48), (-0.39, 0, 0), mats["titanium"], bevel=0.015, parent=door_hinge)
    add_box(col, "Resume_Handle", (0.04, 0.05, 0.34), (-0.68, 0.04, 0), mats["core"], bevel=0.008, parent=door_hinge)

    # Holographic CV Tablet & Scanner Bar
    cv_sheet = add_box(col, "Resume_HoloSheet", (0.58, 0.03, 0.78), (0.18, 0.56, 1.12), mats["holo"], bevel=0.006)
    keyframe_bob(cv_sheet, axis_index=2, amplitude=0.14)
    scanner = add_box(col, "Resume_ScanBeam", (0.64, 0.05, 0.03), (0.18, 0.58, 0.82), mats["core"], bevel=0.004)
    keyframe_bob(scanner, axis_index=2, amplitude=0.62)
    return col


def build_about(mats):
    col = ensure_collection("about")
    add_box(col, "About_DeskTop", (1.72, 0.98, 0.10), (0, 0, 0.66), mats["titanium"], bevel=0.025)
    add_box(col, "About_LegL", (0.12, 0.86, 0.64), (-0.74, 0, 0.32), mats["chassis"], bevel=0.02)
    add_box(col, "About_LegR", (0.12, 0.86, 0.64), (0.74, 0, 0.32), mats["chassis"], bevel=0.02)
    add_box(col, "About_MonitorL", (0.72, 0.05, 0.48), (-0.38, -0.16, 1.02), mats["cyan"], bevel=0.01, rotation=(0, 0, 0.22))
    add_box(col, "About_MonitorR", (0.72, 0.05, 0.48), (0.38, -0.14, 1.02), mats["core"], bevel=0.01, rotation=(0, 0, -0.22))

    # Spinning holographic globe above desk
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.22, location=(0, 0.18, 1.38))
    globe = bpy.context.active_object
    globe.name = "About_HoloGlobe"
    assign_mat(globe, mats["holo"])
    link_to_collection(globe, col)
    keyframe_loop_rotation(globe, axis_index=2, turns=1.0)
    keyframe_bob(globe, axis_index=2, amplitude=0.10)
    return col


def build_skills(mats):
    col = ensure_collection("skills")
    add_cylinder(col, "Skills_OuterRing", 1.22, 0.14, (0, 0, 0.07), mats["chassis"], vertices=40)
    add_cylinder(col, "Skills_Turntable", 0.98, 0.06, (0, 0, 0.16), mats["chrome"], vertices=40)

    # Articulated Robotic Foundry Arm
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(-0.22, -0.14, 0.26))
    shoulder = bpy.context.active_object
    shoulder.name = "Skills_ShoulderPivot"
    link_to_collection(shoulder, col)
    keyframe_oscillate_rotation(shoulder, axis_index=2, amplitude=0.35)

    add_box(col, "Skills_LowerArm", (0.18, 0.18, 0.92), (0, 0, 0.46), mats["chassis"], bevel=0.025, parent=shoulder)
    add_box(col, "Skills_UpperArm", (0.68, 0.14, 0.14), (0.30, 0.14, 0.92), mats["titanium"], bevel=0.02, parent=shoulder)

    # Levitating Spinning Polyhedron Core
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.34, location=(0.36, 0.22, 0.72))
    core = bpy.context.active_object
    core.name = "Skills_HoloCore"
    assign_mat(core, mats["core"])
    link_to_collection(core, col)
    keyframe_loop_rotation(core, axis_index=2, turns=2.0)
    keyframe_bob(core, axis_index=2, amplitude=0.14)

    cage = add_torus(col, "Skills_OrbitCage", 0.52, 0.022, (0.36, 0.22, 0.72), mats["cyan"], rotation=(0.6, 0.4, 0))
    keyframe_loop_rotation(cage, axis_index=2, turns=-1.0)
    return col


def build_experience(mats):
    col = ensure_collection("experience")
    add_box(col, "Exp_Pedestal", (0.82, 0.62, 0.78), (0, 0, 0.39), mats["chassis"], bevel=0.03)
    add_box(col, "Exp_ConsoleTop", (1.76, 1.02, 0.08), (0, 0, 0.86), mats["titanium"], bevel=0.02, rotation=(0.32, 0, 0))
    add_box(col, "Exp_HoloMap", (1.56, 0.84, 0.03), (0, 0.02, 0.91), mats["holo"], bevel=0.005, rotation=(0.32, 0, 0))

    # 7 Animated Kinetic Growth Columns
    for idx in range(7):
        bx = -0.60 + idx * 0.20
        bar = add_box(col, f"Exp_Bar_{idx}", (0.08, 0.08, 0.34), (bx, -0.05, 1.12), mats["core"], bevel=0.008)
        bar.scale = (1.0, 1.0, 0.45 + (idx % 3) * 0.25)
        bar.keyframe_insert(data_path="scale", frame=FRAME_START)
        bar.scale = (1.0, 1.0, 1.55 - (idx % 2) * 0.35)
        bar.keyframe_insert(data_path="scale", frame=60)
        bar.scale = (1.0, 1.0, 0.45 + (idx % 3) * 0.25)
        bar.keyframe_insert(data_path="scale", frame=FRAME_END)
    return col


def build_credentials(mats):
    col = ensure_collection("credentials")
    add_cylinder(col, "Cred_Plinth", 0.92, 0.22, (0, 0, 0.11), mats["chassis"], vertices=36)
    add_torus(col, "Cred_BaseHalo", 0.86, 0.03, (0, 0, 0.24), mats["cyan"])

    # Rotating Holographic Trophy Prism
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.28, radius2=0.02, depth=0.68, location=(0, 0, 1.05))
    trophy = bpy.context.active_object
    trophy.name = "Cred_TrophyPrism"
    assign_mat(trophy, mats["core"])
    link_to_collection(trophy, col)
    keyframe_loop_rotation(trophy, axis_index=2, turns=1.0)
    keyframe_bob(trophy, axis_index=2, amplitude=0.14)

    halo_a = add_torus(col, "Cred_HaloA", 0.62, 0.024, (0, 0, 1.08), mats["cyan"], rotation=(0.45, 0, 0))
    halo_b = add_torus(col, "Cred_HaloB", 0.50, 0.020, (0, 0, 1.08), mats["core"], rotation=(-0.45, 0.3, 0))
    keyframe_loop_rotation(halo_a, axis_index=2, turns=1.0)
    keyframe_loop_rotation(halo_b, axis_index=2, turns=-2.0)
    return col


def build_backstage(mats):
    col = ensure_collection("backstage")
    add_box(col, "Gate_PillarL", (0.42, 0.54, 1.98), (-0.78, 0, 0.99), mats["chassis"], bevel=0.03)
    add_box(col, "Gate_PillarR", (0.42, 0.54, 1.98), (0.78, 0, 0.99), mats["chassis"], bevel=0.03)
    add_box(col, "Gate_Lintel", (2.02, 0.58, 0.34), (0, 0, 2.02), mats["chassis"], bevel=0.035)
    add_box(col, "Gate_Crown", (1.24, 0.48, 0.20), (0, 0, 2.28), mats["titanium"], bevel=0.03)

    # Animated Sliding Blast Doors
    door_l = add_box(col, "Gate_DoorL", (0.56, 0.16, 1.66), (-0.28, 0, 0.90), mats["titanium"], bevel=0.015)
    door_r = add_box(col, "Gate_DoorR", (0.56, 0.16, 1.66), (0.28, 0, 0.90), mats["titanium"], bevel=0.015)

    for door, start_x, open_x in [(door_l, -0.28, -0.74), (door_r, 0.28, 0.74)]:
        door.location.x = start_x
        door.keyframe_insert(data_path="location", frame=FRAME_START)
        door.location.x = open_x
        door.keyframe_insert(data_path="location", frame=60)
        door.location.x = start_x
        door.keyframe_insert(data_path="location", frame=FRAME_END)

    # Spinning Stargate Vortex Iris
    iris = add_torus(col, "Gate_PortalIris", 0.48, 0.032, (0, 0.02, 1.02), mats["core"], rotation=(math.pi / 2, 0, 0))
    keyframe_loop_rotation(iris, axis_index=1, turns=2.0)
    return col


def export_collection_glb(col, out_path):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in col.objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_apply=True,
        export_materials="EXPORT",
    )


def main():
    os.makedirs(MODELS_OUT_DIR, exist_ok=True)
    clear_scene()
    mats = create_materials()

    builders = [
        ("cpu_core", build_cpu_core),
        ("works", build_works),
        ("contact", build_contact),
        ("resume", build_resume),
        ("about", build_about),
        ("skills", build_skills),
        ("experience", build_experience),
        ("credentials", build_credentials),
        ("backstage", build_backstage),
    ]

    for name, fn in builders:
        col = fn(mats)
        glb_path = os.path.join(MODELS_OUT_DIR, f"{name}.glb")
        export_collection_glb(col, glb_path)
        print(f"[OK] Exported {glb_path}")

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT_PATH)
    print(f"[OK] Saved master Blender file: {BLEND_OUT_PATH}")


if __name__ == "__main__":
    main()

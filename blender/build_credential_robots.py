"""
Shubh Sananse - Credentials 3D Robot Exhibition Generator (Blender 4.x)

Usage (from project root):
    blender --background --python blender/build_credential_robots.py

Generates 8 distinct beveled PBR articulated 3D robots with 120-frame
looping keyframe animations arranged in a 4x2 exhibition gallery:
  1. robot_mtech-edu.glb        (NEXUS-AI: Hovering Neural Android + Halo)
  2. robot_btech-edu.glb        (SCHOLAR-IT: Graduate Humanoid Bot + Waving Arm)
  3. robot_ucmas.glb            (CALC-BOT: Wheeled Abacus Arithmetic Droid)
  4. robot_jee-main.glb         (QUANTUM-BOT: Orbital Science Mech)
  5. robot_xenesis.glb          (VOLT-MECH: Tesla Coil Champion Robot)
  6. robot_nptel-iot.glb        (IOT-DRONE: 4-Legged Articulated Cyber-Spider)
  7. robot_nptel-cn.glb         (ROUTER-BOT: 4-Antenna Packet-Relay Bot)
  8. robot_appliance-repair.glb (FIX-BOT: Mechanic Wrench & Gear Bot)

Also saves master editable scene: blender/credential_robots.blend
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
BLEND_OUT_PATH = os.path.join(SCRIPT_DIR, "credential_robots.blend")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start = FRAME_START
    scene.frame_end = FRAME_END
    scene.render.fps = FPS


def make_mat(name, color, metallic=0.82, roughness=0.3, emission=None, strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def create_materials():
    return {
        "chassis": make_mat("Robot_Obsidian", (0.06, 0.08, 0.11), 0.85, 0.32),
        "trim": make_mat("Robot_Titanium", (0.34, 0.40, 0.48), 0.82, 0.30),
        "chrome": make_mat("Robot_Chrome", (0.78, 0.84, 0.90), 0.95, 0.16),
        "gold": make_mat("Robot_Gold", (0.95, 0.72, 0.16), 0.92, 0.24),
        "cyan": make_mat("Robot_CyanGlow", (0.35, 0.94, 1.0), 0.05, 0.15, (0.35, 0.94, 1.0), 6.0),
    }


def ensure_col(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def add_box(col, name, size, loc, mat, bevel=0.02, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    obj.data.materials.append(mat)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_cyl(col, name, r, depth, loc, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(col, name, r, loc, mat, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_torus(col, name, major_r, minor_r, loc, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=36,
        minor_segments=12,
        major_radius=major_r,
        minor_radius=minor_r,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    link_obj(obj, col)
    if parent:
        obj.parent = parent
    return obj


def anim_oscillate_rot(obj, axis=2, amp=0.45):
    obj.rotation_mode = "XYZ"
    base = list(obj.rotation_euler)
    hi = list(base)
    lo = list(base)
    hi[axis] += amp
    lo[axis] -= amp
    obj.rotation_euler = base
    obj.keyframe_insert("rotation_euler", frame=FRAME_START)
    obj.rotation_euler = hi
    obj.keyframe_insert("rotation_euler", frame=30)
    obj.rotation_euler = lo
    obj.keyframe_insert("rotation_euler", frame=90)
    obj.rotation_euler = base
    obj.keyframe_insert("rotation_euler", frame=FRAME_END)


def anim_spin(obj, axis=2, turns=1.0):
    obj.rotation_mode = "XYZ"
    start = list(obj.rotation_euler)
    end = list(start)
    end[axis] += math.tau * turns
    obj.rotation_euler = start
    obj.keyframe_insert("rotation_euler", frame=FRAME_START)
    obj.rotation_euler = end
    obj.keyframe_insert("rotation_euler", frame=FRAME_END)


def anim_bob_z(obj, amp=0.09):
    base = list(obj.location)
    mid = list(base)
    mid[2] += amp
    obj.location = base
    obj.keyframe_insert("location", frame=FRAME_START)
    obj.location = mid
    obj.keyframe_insert("location", frame=60)
    obj.location = base
    obj.keyframe_insert("location", frame=FRAME_END)


def build_robot(col, robot_id, mats, origin=(0, 0, 0)):
    ox, oy, oz = origin
    # Exhibition Pedestal
    add_cyl(col, f"{robot_id}_Pedestal", 0.58, 0.22, (ox, oy, oz + 0.11), mats["chassis"])
    add_torus(col, f"{robot_id}_PedRing", 0.58, 0.022, (ox, oy, oz + 0.23), mats["cyan"])

    # Robot Root Pivot
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(ox, oy, oz + 0.72))
    root = bpy.context.active_object
    root.name = f"{robot_id}_Root"
    link_obj(root, col)

    # Torso + Head
    torso_mat = mats["trim"] if robot_id in ("jee-main", "appliance-repair") else mats["chassis"]
    add_box(col, f"{robot_id}_Torso", (0.42, 0.26, 0.44), (0, 0, 0.14), torso_mat, bevel=0.05, parent=root)

    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0.48))
    head = bpy.context.active_object
    head.name = f"{robot_id}_Head"
    link_obj(head, col)
    head.parent = root
    anim_oscillate_rot(head, axis=2, amp=0.32)

    add_box(col, f"{robot_id}_Helmet", (0.30, 0.25, 0.24), (0, 0, 0), mats["chrome"], bevel=0.05, parent=head)
    add_box(col, f"{robot_id}_Visor", (0.22, 0.04, 0.07), (0, -0.13, 0.01), mats["cyan"], bevel=0.01, parent=head)

    # Articulated Arms
    for side, sname in [(-1, "L"), (1, "R")]:
        bpy.ops.object.empty_add(type="PLAIN_AXES", location=(side * 0.30, 0, 0.26))
        arm = bpy.context.active_object
        arm.name = f"{robot_id}_Arm{sname}"
        link_obj(arm, col)
        arm.parent = root
        add_box(col, f"{robot_id}_ArmMesh{sname}", (0.10, 0.10, 0.34), (0, 0, -0.14), mats["chrome"], bevel=0.02, parent=arm)
        anim_oscillate_rot(arm, axis=0, amp=0.35 * side)

    # Unique Specialty Module per Robot!
    if robot_id == "mtech-edu":
        halo = add_torus(col, "NexusAI_Halo", 0.28, 0.018, (0, 0, 0.18), mats["cyan"], rot=(0.25, 0, 0), parent=head)
        anim_spin(halo, axis=2, turns=2.0)
        anim_bob_z(root, amp=0.10)
    elif robot_id == "btech-edu":
        add_box(col, "ScholarIT_GradCap", (0.50, 0.50, 0.045), (0, 0, 0.16), mats["chassis"], bevel=0.01, rot=(0, 0, math.pi / 4), parent=head)
        add_cyl(col, "ScholarIT_Tassel", 0.014, 0.24, (0.22, 0, 0.04), mats["gold"], parent=head)
        for lx in (-0.11, 0.11):
            add_box(col, f"ScholarIT_Leg_{lx}", (0.11, 0.12, 0.38), (lx, 0, -0.25), mats["trim"], parent=root)
    elif robot_id == "ucmas":
        for wx in (-0.18, 0.18):
            add_cyl(col, f"CalcBot_Wheel_{wx}", 0.13, 0.08, (wx, 0, -0.34), mats["gold"], rot=(0, math.pi / 2, 0), parent=root)
        for by in (-0.04, 0.08, 0.20):
            add_sphere(col, f"CalcBot_Bead_{by}", 0.042, (0, -0.15, by), mats["cyan"], parent=root)
        anim_bob_z(root, amp=0.05)
    elif robot_id == "jee-main":
        ring_a = add_torus(col, "QuantumBot_OrbitA", 0.46, 0.016, (0, 0, 0.22), mats["cyan"], rot=(0.8, 0.2, 0.4), parent=root)
        ring_b = add_torus(col, "QuantumBot_OrbitB", 0.46, 0.016, (0, 0, 0.22), mats["gold"], rot=(-0.8, -0.2, -0.4), parent=root)
        anim_spin(ring_a, axis=2, turns=2.0)
        anim_spin(ring_b, axis=2, turns=-2.0)
    elif robot_id == "xenesis":
        add_cyl(col, "VoltMech_Spire", 0.05, 0.20, (0, 0, 0.20), mats["gold"], parent=head)
        crown = add_torus(col, "VoltMech_Crown", 0.16, 0.04, (0, 0, 0.30), mats["chrome"], parent=head)
        anim_spin(crown, axis=2, turns=2.0)
    elif robot_id == "nptel-iot":
        for i in range(4):
            ang = i * (math.pi / 2) + math.pi / 4
            add_box(col, f"IoTDrone_Leg_{i}", (0.28, 0.07, 0.07), (math.cos(ang) * 0.28, math.sin(ang) * 0.28, -0.22), mats["trim"], rot=(0, 0.4, ang), parent=root)
        anim_bob_z(root, amp=0.06)
    elif robot_id == "nptel-cn":
        for ax in (-0.16, -0.05, 0.05, 0.16):
            add_cyl(col, f"RouterBot_Ant_{ax}", 0.015, 0.40, (ax, 0.16, 0.44), mats["chrome"], parent=root)
        ring = add_torus(col, "RouterBot_PacketRing", 0.42, 0.016, (0, 0, 0.02), mats["cyan"], parent=root)
        anim_spin(ring, axis=2, turns=2.0)
    else:
        gear_a = add_torus(col, "FixBot_GearA", 0.14, 0.035, (-0.14, 0.18, 0.30), mats["gold"], rot=(math.pi / 2, 0, 0), parent=root)
        gear_b = add_torus(col, "FixBot_GearB", 0.10, 0.030, (0.08, 0.18, 0.38), mats["chrome"], rot=(math.pi / 2, 0, 0), parent=root)
        anim_spin(gear_a, axis=1, turns=2.0)
        anim_spin(gear_b, axis=1, turns=-3.0)


def export_col_glb(col, out_path):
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

    robots = [
        ("mtech-edu", (0.6, 1.75, 0.28)),
        ("btech-edu", (2.55, 1.75, 0.28)),
        ("ucmas", (4.5, 1.75, 0.28)),
        ("jee-main", (6.45, 1.75, 0.28)),
        ("xenesis", (0.6, -1.45, 0.0)),
        ("nptel-iot", (2.55, -1.45, 0.0)),
        ("nptel-cn", (4.5, -1.45, 0.0)),
        ("appliance-repair", (6.45, -1.45, 0.0)),
    ]

    for rid, pos in robots:
        col = ensure_col(f"robot_{rid}")
        build_robot(col, rid, mats, origin=pos)
        glb_path = os.path.join(MODELS_OUT_DIR, f"robot_{rid}.glb")
        export_col_glb(col, glb_path)
        print(f"[OK] Exported {glb_path}")

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT_PATH)
    print(f"[OK] Saved master Blender robot gallery: {BLEND_OUT_PATH}")


if __name__ == "__main__":
    main()

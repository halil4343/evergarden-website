#!/usr/bin/env python3
# =============================================================================
#  3dfier.py  -  Minecraft schematic  ->  lightweight Three.js box-array .js
# =============================================================================
#
#  INSTALL THE DEPENDENCIES (once):
#
#      pip install litemapy nbtlib
#
#  (tkinter ships with Python. On Debian/Ubuntu you may need:
#   sudo apt install python3-tk)
#
#  RUN:
#
#      python 3dfier.py
#
#  WHAT IT DOES
#  ------------
#  Reads .litematic (litemapy), .schem (Sponge v1/v2/v3) and .nbt (vanilla
#  structure files) via nbtlib, maps every block to a hex colour, runs a 3D
#  greedy mesh (merge along X, then Z, then Y) and writes one .js file per
#  schematic in this format:
#
#      window.BUILD_MODELS = window.BUILD_MODELS || [];
#      window.BUILD_MODELS.push([
#        [x, y, z, w, h, d, '#rrggbb'],
#        ...
#      ]);
#
#  COORDINATE SYSTEM (matches the engine's  box(g, x, y, z, w, h, d, c) )
#  ----------------------------------------------------------------------
#    * x, z  = horizontal CENTRE of the box, build centred on (0, 0)
#    * y     = BOTTOM of the box (engine adds h/2), lowest block at y = 0
#    * w,h,d = size along X, Y, Z
#    * Minecraft +X / +Y / +Z map straight onto Three.js +X / +Y / +Z.
#
#  The pipeline per file:
#      read blocks -> trim bottom layers -> rotate about Y -> normalise to
#      origin -> greedy mesh on the integer grid -> scale (auto-fit) ->
#      centre / write .js
# =============================================================================

import os
import queue
import re
import sys
import threading
import traceback
from collections import Counter
from functools import lru_cache
from pathlib import Path

import tkinter as tk
from tkinter import filedialog, messagebox, ttk

# --------------------------------------------------------------------------- #
#  Constants
# --------------------------------------------------------------------------- #

APP_TITLE = "3dfier  -  Minecraft schematic to Three.js boxes"
FIT_SIZE = 30.0                      # max horizontal size when Auto-Fit is on
SUPPORTED_EXT = (".litematic", ".schem", ".nbt")
DEFAULT_OUT = Path(__file__).resolve().parent / "builds"
DEFAULT_COLOR = "#9a9a9a"            # used when a block name matches nothing

# Blocks that never become geometry.
IGNORED_BLOCKS = {
    "air", "cave_air", "void_air", "barrier", "structure_void", "light",
}

# --------------------------------------------------------------------------- #
#  Block -> hex colour tables
# --------------------------------------------------------------------------- #

DYES = ["white", "orange", "magenta", "light_blue", "yellow", "lime", "pink",
        "gray", "light_gray", "cyan", "purple", "blue", "brown", "green",
        "red", "black"]


def _table(*hexes):
    """Zip 16 hex colours onto the 16 dye names."""
    return dict(zip(DYES, hexes))


WOOL = _table("#e9ecec", "#f07613", "#bd44b3", "#3aafd9", "#f8c527", "#70b919",
              "#ed8dac", "#3e4447", "#8e8e86", "#158991", "#792aac", "#35399d",
              "#724728", "#546d1b", "#a12722", "#141519")
CONCRETE = _table("#cfd5d6", "#e06101", "#a9309f", "#2389c6", "#f1af15",
                  "#5ea918", "#d5658e", "#36393d", "#7d7d73", "#157788",
                  "#64209c", "#2c2e8f", "#60331a", "#495b24", "#8e2121",
                  "#080a0f")
CONCRETE_POWDER = _table("#e2e4e4", "#e38420", "#c854c0", "#4ab5d5", "#e8c736",
                         "#7dbd2a", "#e48cb1", "#4d5155", "#9b9b94", "#25949d",
                         "#8437b2", "#4649a6", "#7e5538", "#61772e", "#a8332e",
                         "#191b20")
TERRACOTTA = _table("#d1b2a1", "#a25426", "#95586c", "#716c89", "#ba8523",
                    "#677535", "#a14e4e", "#392a23", "#876b62", "#575b5b",
                    "#764656", "#4a3b5b", "#4d3323", "#4c532a", "#8f3d2e",
                    "#251610")

# Material keyword -> dye table (used by the keyword fallback, most specific first)
DYE_MATERIALS = [
    ("concrete_powder", CONCRETE_POWDER), ("concrete", CONCRETE),
    ("glazed_terracotta", WOOL), ("terracotta", TERRACOTTA),
    ("wool", WOOL), ("carpet", WOOL), ("bed", WOOL), ("banner", WOOL),
    ("candle", WOOL), ("shulker_box", WOOL), ("glass", WOOL),
]

COLORS = {
    # ---- stone family ------------------------------------------------------
    "stone": "#7d7d7d", "cobblestone": "#7a7a7a", "mossy_cobblestone": "#707f64",
    "smooth_stone": "#9d9d9d", "stone_bricks": "#777777",
    "mossy_stone_bricks": "#6f7d68", "cracked_stone_bricks": "#747474",
    "chiseled_stone_bricks": "#797979", "infested_stone": "#7d7d7d",
    "granite": "#9a6b58", "polished_granite": "#9f6b58",
    "diorite": "#bdbdbd", "polished_diorite": "#c1c1c3",
    "andesite": "#868686", "polished_andesite": "#848786",
    "tuff": "#6d6e65", "polished_tuff": "#6a6c64", "tuff_bricks": "#6b6c63",
    "chiseled_tuff": "#6c6d65", "chiseled_tuff_bricks": "#6b6c63",
    "calcite": "#e0e0dc", "dripstone_block": "#866b5a",
    "pointed_dripstone": "#866b5a", "basalt": "#4b4b50",
    "polished_basalt": "#5a5a5f", "smooth_basalt": "#48484d",
    "bedrock": "#555555", "obsidian": "#14111f", "crying_obsidian": "#2a0b4d",
    "blackstone": "#2a252c", "polished_blackstone": "#353139",
    "polished_blackstone_bricks": "#302c33",
    "cracked_polished_blackstone_bricks": "#2f2b32",
    "chiseled_polished_blackstone": "#352f38", "gilded_blackstone": "#3a2f2c",
    "deepslate": "#4d4d50", "cobbled_deepslate": "#4b4b4e",
    "polished_deepslate": "#474749", "deepslate_bricks": "#464648",
    "cracked_deepslate_bricks": "#454547", "deepslate_tiles": "#363638",
    "cracked_deepslate_tiles": "#353537", "chiseled_deepslate": "#3f3f41",
    "reinforced_deepslate": "#40454a",
    # ---- bricks / clay / mud ----------------------------------------------
    "bricks": "#966255", "mud_bricks": "#89694f", "packed_mud": "#8d6b50",
    "mud": "#3c3a3f", "clay": "#a4a9b8", "resin_block": "#e97a2e",
    "resin_bricks": "#d96a28", "chiseled_resin_bricks": "#d96a28",
    "terracotta": "#985d43",
    # ---- sand / gravel / dirt ---------------------------------------------
    "sand": "#dbd0a0", "red_sand": "#a95821", "gravel": "#837f7e",
    "sandstone": "#d8cb9b", "cut_sandstone": "#d9cc9d",
    "smooth_sandstone": "#dfd2a2", "chiseled_sandstone": "#d6c995",
    "red_sandstone": "#b5602b", "cut_red_sandstone": "#b7632d",
    "smooth_red_sandstone": "#b9662f", "chiseled_red_sandstone": "#b4602b",
    "suspicious_sand": "#dbd0a0", "suspicious_gravel": "#837f7e",
    "dirt": "#866043", "coarse_dirt": "#77553a", "rooted_dirt": "#8a6a4b",
    "grass_block": "#5f9e45", "podzol": "#5b4020", "mycelium": "#6f6265",
    "farmland": "#6b4a2a", "dirt_path": "#947c48", "snow": "#f6fafa",
    "snow_block": "#f8fefe", "powder_snow": "#f8fefe", "ice": "#91b8fe",
    "packed_ice": "#8db4fa", "blue_ice": "#74a9f5", "frosted_ice": "#91b8fe",
    # ---- ores & mineral blocks --------------------------------------------
    "coal_ore": "#6e6e6e", "iron_ore": "#8b7e76", "copper_ore": "#7d7d6e",
    "gold_ore": "#8f8a69", "redstone_ore": "#8f6e6e", "lapis_ore": "#6e7a8f",
    "diamond_ore": "#78898a", "emerald_ore": "#6d8a77",
    "deepslate_coal_ore": "#4f4f52", "deepslate_iron_ore": "#5e5651",
    "deepslate_copper_ore": "#566055", "deepslate_gold_ore": "#675f4a",
    "deepslate_redstone_ore": "#654a4c", "deepslate_lapis_ore": "#4a5568",
    "deepslate_diamond_ore": "#4f6568", "deepslate_emerald_ore": "#4a6455",
    "nether_gold_ore": "#733a3a", "nether_quartz_ore": "#7a4a4a",
    "ancient_debris": "#5e453f",
    "coal_block": "#101010", "iron_block": "#dcdcdc", "gold_block": "#f6d03d",
    "diamond_block": "#62ede4", "emerald_block": "#2ccf5c",
    "lapis_block": "#1f43a2", "redstone_block": "#aa1b0a",
    "netherite_block": "#403c40", "raw_iron_block": "#a98a6a",
    "raw_copper_block": "#9a6a50", "raw_gold_block": "#dea92f",
    "amethyst_block": "#8561bf", "budding_amethyst": "#8561bf",
    "amethyst_cluster": "#a57fd8", "bone_block": "#e4e0c9",
    "quartz_block": "#ebe5de", "quartz_bricks": "#eae3da",
    "quartz_pillar": "#ece6df", "chiseled_quartz_block": "#e8e2da",
    "smooth_quartz": "#ebe6df", "purpur_block": "#aa7eaa",
    "purpur_pillar": "#ab80ab",
    # ---- prismarine / ocean -----------------------------------------------
    "prismarine": "#639c91", "prismarine_bricks": "#63ab9e",
    "dark_prismarine": "#345c4c", "sea_lantern": "#ddeee6",
    "sponge": "#c3b94b", "wet_sponge": "#a9ba46",
    "dead_tube_coral_block": "#7f7a77", "tube_coral_block": "#3158d0",
    "brain_coral_block": "#cf5aa0", "bubble_coral_block": "#a118a1",
    "fire_coral_block": "#a4232f", "horn_coral_block": "#d1ba33",
    # ---- nether / end ------------------------------------------------------
    "netherrack": "#6f3636", "nether_bricks": "#2c161a",
    "red_nether_bricks": "#450709", "cracked_nether_bricks": "#2a1519",
    "chiseled_nether_bricks": "#2f181c", "nether_wart_block": "#730202",
    "warped_wart_block": "#167e86", "crimson_nylium": "#832b2f",
    "warped_nylium": "#2b7068", "soul_sand": "#51402f", "soul_soil": "#4b3829",
    "magma_block": "#8f3f16", "glowstone": "#e5b560", "shroomlight": "#f08a3c",
    "end_stone": "#dbdea0", "end_stone_bricks": "#dae0a2",
    "end_portal_frame": "#3f6b5a", "end_rod": "#f3e8f8",
    # ---- glass -------------------------------------------------------------
    "glass": "#c8e6ee", "tinted_glass": "#2c2b30",
    # ---- light sources & misc functional ----------------------------------
    "lantern": "#d69a4a", "soul_lantern": "#51c6d6", "torch": "#f0c060",
    "wall_torch": "#f0c060", "soul_torch": "#4dd0e0",
    "soul_wall_torch": "#4dd0e0", "redstone_torch": "#c0261a",
    "redstone_wall_torch": "#c0261a", "campfire": "#d6812b",
    "soul_campfire": "#4dc0d0", "jack_o_lantern": "#d6842a",
    "carved_pumpkin": "#c6761a", "pumpkin": "#c47a1e", "melon": "#8fa31e",
    "hay_block": "#b8a21a", "redstone_lamp": "#7a4f2a",
    "ochre_froglight": "#f3e19a", "verdant_froglight": "#d4f0c8",
    "pearlescent_froglight": "#e8d4e8", "fire": "#e86a1a",
    "soul_fire": "#4dc0d0", "candle": "#e8d9b8", "beacon": "#6ad8d8",
    "conduit": "#a08c6a", "lightning_rod": "#c06b4f",
    "crafting_table": "#9c6c3a", "bookshelf": "#7b5a33",
    "chiseled_bookshelf": "#7b5a33", "lectern": "#a07a46",
    "barrel": "#8b6a3b", "chest": "#9a6a2a", "trapped_chest": "#9a6a2a",
    "ender_chest": "#2a3a40", "loom": "#9e7a50", "smithing_table": "#3d3342",
    "fletching_table": "#b89a62", "cartography_table": "#7a5a3a",
    "grindstone": "#8d8d8d", "stonecutter": "#7c7c7c", "anvil": "#3c3c3c",
    "chipped_anvil": "#3c3c3c", "damaged_anvil": "#3c3c3c",
    "cauldron": "#3a3a3a", "composter": "#7a5a2a", "hopper": "#4a4a4a",
    "jukebox": "#5a3b2a", "note_block": "#6a4a2e", "tnt": "#db4a2e",
    "target": "#e0c0a8", "furnace": "#7a7a7a", "blast_furnace": "#6e6e70",
    "smoker": "#757168", "dispenser": "#7a7a7a", "dropper": "#7a7a7a",
    "observer": "#6f6f6f", "piston": "#a5855a", "sticky_piston": "#a5855a",
    "crafter": "#7e7e7e", "lodestone": "#8a8a90", "respawn_anchor": "#2a1a3a",
    "dragon_egg": "#1a0e22", "beehive": "#c49a50", "bee_nest": "#c8a040",
    "honeycomb_block": "#e4a233", "honey_block": "#f0a828",
    "slime_block": "#6fbf5f", "sculk": "#0d2a33", "sculk_catalyst": "#0f3a40",
    "sculk_shrieker": "#c8c8a0", "sculk_sensor": "#0f4a60",
    "dried_kelp_block": "#2f3d25", "scaffolding": "#c4a45a", "ladder": "#8a6a3a",
    "iron_bars": "#898b8b", "chain": "#4a4f5a", "cobweb": "#e6e6e6",
    "rail": "#8a7a6a", "powered_rail": "#a08a50", "detector_rail": "#8a7a6a",
    "activator_rail": "#8a6a5a", "redstone_wire": "#a01010",
    "repeater": "#9a9a9a", "comparator": "#9a9a9a", "lever": "#7a7a7a",
    "tripwire_hook": "#8a7a5a", "item_frame": "#9a6a3a", "painting": "#8a6a4a",
    "flower_pot": "#8a4a3a", "shulker_box": "#8b618b", "bell": "#e6c43a",
    "light_weighted_pressure_plate": "#f6d03d",
    "heavy_weighted_pressure_plate": "#dcdcdc",
    "skeleton_skull": "#d8d8d0", "wither_skeleton_skull": "#2a2a2a",
    "zombie_head": "#5a8a4a", "creeper_head": "#4a9a3a",
    "player_head": "#b08a6a", "dragon_head": "#1a1a1a",
    # ---- foliage & plants --------------------------------------------------
    "oak_leaves": "#5a8f32", "spruce_leaves": "#3f6b3f",
    "birch_leaves": "#7fa54a", "jungle_leaves": "#3f8f2a",
    "acacia_leaves": "#5f9c33", "dark_oak_leaves": "#3d7a26",
    "mangrove_leaves": "#52902f", "cherry_leaves": "#f0b0cf",
    "pale_oak_leaves": "#8ea58a", "azalea_leaves": "#5f8f35",
    "flowering_azalea_leaves": "#7a8f5f",
    "short_grass": "#5ea03a", "grass": "#5ea03a", "tall_grass": "#5ea03a",
    "fern": "#4f8a3a", "large_fern": "#4f8a3a", "vine": "#4a7d2e",
    "lily_pad": "#2e7d32", "moss_block": "#596d2d", "moss_carpet": "#596d2d",
    "azalea": "#6b8f3a", "flowering_azalea": "#8a8f4a", "cactus": "#2c7a2f",
    "sugar_cane": "#8fc060", "bamboo": "#7a9a2c", "kelp": "#3f7a45",
    "seagrass": "#3a7a3c", "dead_bush": "#8a6a3c", "big_dripleaf": "#5a9a35",
    "small_dripleaf": "#5a9a35", "glow_lichen": "#7a9a7a",
    "mushroom_stem": "#d4cfc2", "red_mushroom_block": "#c8302a",
    "brown_mushroom_block": "#957251", "red_mushroom": "#d03a30",
    "brown_mushroom": "#957251", "crimson_fungus": "#9a2a3a",
    "warped_fungus": "#2a8a8a", "crimson_roots": "#8a2a3a",
    "warped_roots": "#2a8a7a", "nether_sprouts": "#2a8a7a",
    "weeping_vines": "#8a2020", "twisting_vines": "#2a8a7a",
    "dandelion": "#f2d82c", "poppy": "#c8261e", "blue_orchid": "#2fb5e0",
    "allium": "#b469d6", "azure_bluet": "#e9e9e9", "red_tulip": "#d6301f",
    "orange_tulip": "#e87b1e", "white_tulip": "#e6e6e6",
    "pink_tulip": "#e6a3c2", "oxeye_daisy": "#e8e8e8", "cornflower": "#4f6fd6",
    "lily_of_the_valley": "#f0f0f0", "sunflower": "#f5d321",
    "lilac": "#b88bd0", "rose_bush": "#b01e1e", "peony": "#e6a0c8",
    "wither_rose": "#2a2a2a", "torchflower": "#d97a2a",
    "pitcher_plant": "#6fa8c8", "spore_blossom": "#e07ab0",
    "pink_petals": "#ec9fc0", "wildflowers": "#e8c0d0",
    # ---- fluids ------------------------------------------------------------
    "water": "#3f76e4", "bubble_column": "#3f76e4", "lava": "#df6a12",
    # ---- wood-ish specials -------------------------------------------------
    "petrified_oak_slab": "#a2814e", "bamboo_mosaic": "#c4a74f",
    "bamboo_block": "#8a9c3a", "stripped_bamboo_block": "#c6ae56",
}

# ---- wood types: (planks, log/bark, stripped) -------------------------------
_WOODS = {
    "oak":      ("#a2814e", "#6d5530", "#b29056"),
    "spruce":   ("#735532", "#4a3820", "#7c5e38"),
    "birch":    ("#c4b077", "#d7d3c9", "#c5b17a"),
    "jungle":   ("#a07250", "#564419", "#ab7f4f"),
    "acacia":   ("#a95a32", "#6b6358", "#af5d3b"),
    "dark_oak": ("#4a3018", "#3c2d17", "#4a3519"),
    "mangrove": ("#773934", "#5b3a2e", "#7d3b3a"),
    "cherry":   ("#e2b3ac", "#36202b", "#d9a5a0"),
    "pale_oak": ("#e3dcd3", "#6f6963", "#e2dbd0"),
}
for _w, (_pl, _lg, _st) in _WOODS.items():
    COLORS[f"{_w}_planks"] = _pl
    COLORS[f"{_w}_log"] = COLORS[f"{_w}_wood"] = _lg
    COLORS[f"stripped_{_w}_log"] = COLORS[f"stripped_{_w}_wood"] = _st
COLORS["bamboo_planks"] = "#c8ad4f"
for _w, (_pl, _lg, _st) in {
    "crimson": ("#6b3344", "#7a2f4f", "#8a3f5a"),
    "warped":  ("#2a7774", "#2f7177", "#3a8f8d"),
}.items():
    COLORS[f"{_w}_planks"] = _pl
    COLORS[f"{_w}_stem"] = COLORS[f"{_w}_hyphae"] = _lg
    COLORS[f"stripped_{_w}_stem"] = COLORS[f"stripped_{_w}_hyphae"] = _st

# ---- copper (all oxidation stages) -----------------------------------------
COLORS["copper_block"] = "#c06b4f"
for _p, _c in (("", "#c06b4f"), ("exposed_", "#a1806a"),
               ("weathered_", "#6c9a73"), ("oxidized_", "#52a386")):
    if _p:
        COLORS[f"{_p}copper"] = _c
    for _k in ("cut_copper", "chiseled_copper", "copper_grate", "copper_bulb"):
        COLORS[f"{_p}{_k}"] = _c

# ---- dyed blocks ------------------------------------------------------------
for _d in DYES:
    COLORS[f"{_d}_wool"] = WOOL[_d]
    COLORS[f"{_d}_concrete"] = CONCRETE[_d]
    COLORS[f"{_d}_concrete_powder"] = CONCRETE_POWDER[_d]
    COLORS[f"{_d}_terracotta"] = TERRACOTTA[_d]
    COLORS[f"{_d}_glazed_terracotta"] = WOOL[_d]
    COLORS[f"{_d}_stained_glass"] = WOOL[_d]
    COLORS[f"{_d}_shulker_box"] = WOOL[_d]
    COLORS[f"{_d}_candle"] = WOOL[_d]

# --------------------------------------------------------------------------- #
#  Keyword fallbacks (first match wins - order matters!)
#  Entries containing '_' are substring matches; others match whole name tokens
#  (so "redstone" never matches "red").
# --------------------------------------------------------------------------- #
KEYWORD_COLORS = [
    ("sapling", "#4f8a2e"), ("leaves", "#4f8a2e"), ("vine", "#4a7d2e"),
    ("grass", "#5ea03a"), ("fern", "#4f8a3a"), ("moss", "#596d2d"),
    ("glass", "#c8e6ee"), ("ice", "#91b8fe"), ("snow", "#f6fafa"),
    ("water", "#3f76e4"), ("lava", "#df6a12"),
    # wood
    ("dark_oak", "#4a3018"), ("pale_oak", "#e3dcd3"), ("oak", "#9e6d40"),
    ("spruce", "#735532"), ("birch", "#c4b077"), ("jungle", "#a07250"),
    ("acacia", "#a95a32"), ("mangrove", "#773934"), ("cherry", "#e2b3ac"),
    ("bamboo", "#c8ad4f"), ("crimson", "#6b3344"), ("warped", "#2a7774"),
    # metals / copper
    ("oxidized", "#52a386"), ("weathered", "#6c9a73"), ("exposed", "#a1806a"),
    ("copper", "#c06b4f"),
    # dark / exotic stones
    ("deepslate", "#4d4d51"), ("blackstone", "#2a252c"), ("basalt", "#4b4b50"),
    ("obsidian", "#14111f"), ("prismarine", "#639c91"),
    ("nether_brick", "#2c161a"), ("netherrack", "#6f3636"),
    ("nether", "#6f3636"), ("soul", "#51402f"), ("end_stone", "#dbdea0"),
    ("purpur", "#aa7eaa"), ("quartz", "#ebe5de"), ("redstone", "#aa1b0a"),
    # earth
    ("sandstone", "#d8cb9b"), ("sand", "#dbd0a0"), ("gravel", "#837f7e"),
    ("clay", "#a4a9b8"), ("mud", "#3c3a3f"), ("dirt", "#866043"),
    ("terracotta", "#985d43"), ("bricks", "#966255"), ("brick", "#966255"),
    ("granite", "#9a6b58"), ("diorite", "#bdbdbd"), ("andesite", "#868686"),
    ("tuff", "#6d6e65"), ("calcite", "#e0e0dc"), ("cobblestone", "#7a7a7a"),
    ("stone", "#888c8d"),
    # metals & gems
    ("gold", "#f6d03d"), ("iron", "#dcdcdc"), ("diamond", "#62ede4"),
    ("emerald", "#2ccf5c"), ("lapis", "#1f43a2"), ("coal", "#101010"),
    ("netherite", "#403c40"), ("amethyst", "#8561bf"),
    # lights
    ("glowstone", "#e5b560"), ("lantern", "#d69a4a"), ("torch", "#f0c060"),
    ("lamp", "#f9a85a"), ("froglight", "#f3e19a"),
    # generic colour words
    ("light_blue", "#3aafd9"), ("light_gray", "#9d9d97"), ("red", "#a13d32"),
    ("orange", "#d97a2a"), ("yellow", "#e8c43a"), ("lime", "#70b919"),
    ("green", "#5a7a2a"), ("cyan", "#158991"), ("blue", "#35399d"),
    ("purple", "#792aac"), ("magenta", "#bd44b3"), ("pink", "#ed8dac"),
    ("brown", "#724728"), ("gray", "#5c6063"), ("white", "#e9ecec"),
    ("black", "#141519"),
    # last-ditch wood words
    ("planks", "#9e6d40"), ("wood", "#9e6d40"), ("log", "#6d5530"),
    ("stem", "#6d5530"), ("hyphae", "#6d5530"),
]

# Shape / variant suffixes that borrow the colour of their base material.
# Longest first so "_wall_sign" wins over "_sign" or "_wall".
SHAPE_SUFFIXES = sorted([
    "_stairs", "_slab", "_wall", "_fence_gate", "_fence", "_button",
    "_pressure_plate", "_trapdoor", "_door", "_wall_sign", "_hanging_sign",
    "_wall_hanging_sign", "_sign", "_carpet", "_pane", "_bed", "_banner",
    "_wall_banner", "_candle_cake",
], key=len, reverse=True)


def normalize_block_name(raw):
    """'minecraft:Oak_Stairs[facing=north]' -> 'oak_stairs'."""
    name = str(raw).split("[", 1)[0].strip().lower()
    if ":" in name:
        name = name.split(":", 1)[1]
    return name


@lru_cache(maxsize=None)
def lookup_color(name):
    """Return a '#rrggbb' for a normalised block name, or None if unknown."""
    n = name
    if n.startswith("potted_"):
        n = n[len("potted_"):]
    if n in COLORS:
        return COLORS[n]
    if n.startswith("waxed_"):
        hit = lookup_color(n[len("waxed_"):])
        if hit:
            return hit
    # oak_stairs -> oak_planks, stone_brick_wall -> stone_bricks, ...
    for suf in SHAPE_SUFFIXES:
        if n.endswith(suf) and len(n) > len(suf):
            base = n[:-len(suf)]
            for cand in (base, base + "_planks", base + "_block",
                         base + "_wool", base + "s", base + "_bricks"):
                if cand in COLORS:
                    return COLORS[cand]
            break
    return _keyword_color(n)


def _find_dye(name, tokens):
    for d in ("light_blue", "light_gray"):
        if d in name:
            return d
    for d in DYES:
        if d in tokens:
            return d
    return None


def _keyword_color(name):
    tokens = set(name.split("_"))
    dye = _find_dye(name, tokens)
    if dye:
        for mat, table in DYE_MATERIALS:
            if mat in name:
                return table[dye]
    for key, col in KEYWORD_COLORS:
        if ("_" in key and key in name) or key in tokens:
            return col
    return None


class BlockColorizer:
    """Caches name -> colour and remembers which names matched nothing."""

    def __init__(self):
        self._cache = {}
        self.unknown = Counter()

    def color(self, raw_name):
        """Hex colour for a block, or None if the block must be ignored."""
        hit = self._cache.get(raw_name, 0)
        if hit != 0:
            return hit
        name = normalize_block_name(raw_name)
        if name in IGNORED_BLOCKS:
            col = None
        else:
            col = lookup_color(name)
            if col is None:
                col = DEFAULT_COLOR
                self.unknown[name] += 1
        self._cache[raw_name] = col
        return col


# --------------------------------------------------------------------------- #
#  Schematic readers  ->  ({(x, y, z): '#rrggbb'}, info)
# --------------------------------------------------------------------------- #

def _get(prop):
    """litemapy exposes some values as properties, some as methods."""
    return prop() if callable(prop) else prop


def read_litematic(path, colorizer):
    try:
        from litemapy import Schematic
    except ImportError:
        raise RuntimeError("Missing dependency 'litemapy'.  Run:  pip install litemapy nbtlib")

    schem = Schematic.load(str(path))
    voxels = {}
    regions = schem.regions
    for rname, reg in regions.items():
        # Region-local coordinate ranges (handle negative sizes) + the region's
        # offset inside the schematic -> absolute coordinates, so multi-region
        # files line up exactly the way they do in-game.
        rx = getattr(reg, "range_x", None) or reg.xrange
        ry = getattr(reg, "range_y", None) or reg.yrange
        rz = getattr(reg, "range_z", None) or reg.zrange
        ox, oy, oz = int(_get(reg.x)), int(_get(reg.y)), int(_get(reg.z))
        local_cache = {}
        for lx in rx():
            for ly in ry():
                for lz in rz():
                    b = reg[lx, ly, lz]
                    bid = getattr(b, "id", None) or getattr(b, "blockid", "")
                    col = local_cache.get(bid, 0)
                    if col == 0:
                        col = colorizer.color(bid)
                        local_cache[bid] = col
                    if col is not None:
                        voxels[(ox + lx, oy + ly, oz + lz)] = col
    return voxels, {"regions": len(regions)}


def _unwrap_root(nbt):
    """nbtlib may hand back the file wrapper or the root compound itself;
    Sponge v3 also nests everything one level deeper under 'Schematic'."""
    root = nbt
    if "Schematic" in root:
        root = root["Schematic"]
    return root


def _bytes_from_nbt_array(arr):
    try:
        import numpy as np
        return (np.asarray(arr).astype(np.int16) & 0xFF).astype(np.uint8).tobytes()
    except Exception:
        return bytes((int(b) & 0xFF) for b in arr)


def _decode_varints(data):
    """Sponge schematics store palette indices as unsigned varints."""
    if not data or max(data) < 0x80:          # fast path: every id < 128
        return list(data)
    out, i, n = [], 0, len(data)
    while i < n:
        value = shift = 0
        while True:
            b = data[i]
            i += 1
            value |= (b & 0x7F) << shift
            if not b & 0x80:
                break
            shift += 7
        out.append(value)
    return out


def read_sponge_schem(path, colorizer):
    try:
        import nbtlib
    except ImportError:
        raise RuntimeError("Missing dependency 'nbtlib'.  Run:  pip install litemapy nbtlib")

    root = _unwrap_root(nbtlib.load(str(path)))
    w, h, l = int(root["Width"]), int(root["Height"]), int(root["Length"])
    if "Blocks" in root and "Palette" in root["Blocks"]:       # Sponge v3
        palette, data = root["Blocks"]["Palette"], root["Blocks"]["Data"]
    elif "Palette" in root and "BlockData" in root:            # Sponge v1 / v2
        palette, data = root["Palette"], root["BlockData"]
    else:
        raise RuntimeError("Unrecognised .schem layout (no Palette / BlockData). "
                           "Legacy MCEdit .schematic files are not supported.")

    values = _decode_varints(_bytes_from_nbt_array(data))
    id_to_name = {int(idx): str(name) for name, idx in palette.items()}
    # resolve colours only for palette entries that actually occur in the data
    pid_color = {pid: colorizer.color(id_to_name[pid])
                 for pid in set(values) if pid in id_to_name}
    voxels = {}
    wl = w * l
    for i, pid in enumerate(values):
        col = pid_color.get(pid)
        if col is not None:
            voxels[(i % w, i // wl, (i // w) % l)] = col
    return voxels, {"regions": 1, "size": (w, h, l)}


def read_structure_nbt(path, colorizer):
    try:
        import nbtlib
    except ImportError:
        raise RuntimeError("Missing dependency 'nbtlib'.  Run:  pip install litemapy nbtlib")

    root = nbtlib.load(str(path))
    if "blocks" not in root and "Schematic" in root:
        root = root["Schematic"]
    if "blocks" not in root:
        raise RuntimeError("Not a vanilla structure .nbt (no 'blocks' list).")

    palette = root["palette"] if "palette" in root else root["palettes"][0]
    pal_color = {}                                   # filled lazily per used state
    voxels = {}
    for blk in root["blocks"]:
        state = int(blk["state"])
        if state not in pal_color:
            pal_color[state] = colorizer.color(str(palette[state]["Name"]))
        col = pal_color[state]
        if col is not None:
            x, y, z = (int(v) for v in blk["pos"])
            voxels[(x, y, z)] = col
    size = tuple(int(v) for v in root["size"]) if "size" in root else None
    return voxels, {"regions": 1, "size": size}


def read_schematic(path, colorizer):
    ext = Path(path).suffix.lower()
    if ext == ".litematic":
        return read_litematic(path, colorizer)
    if ext == ".schem":
        return read_sponge_schem(path, colorizer)
    if ext == ".nbt":
        return read_structure_nbt(path, colorizer)
    raise RuntimeError(f"Unsupported file type '{ext}' (use .litematic, .schem or .nbt).")


# --------------------------------------------------------------------------- #
#  Voxel transforms
# --------------------------------------------------------------------------- #

def trim_bottom(voxels, layers):
    """Drop the lowest `layers` Y-layers, counted from the lowest block."""
    if layers <= 0 or not voxels:
        return voxels
    cutoff = min(y for _, y, _ in voxels) + layers
    return {p: c for p, c in voxels.items() if p[1] >= cutoff}


def rotate_y(voxels, steps):
    """Rotate by steps*90 deg about Y, same sense as Three.js rotation.y = +90deg
    (x' = z, z' = -x)."""
    for _ in range(steps % 4):
        voxels = {(z, y, -x): c for (x, y, z), c in voxels.items()}
    return voxels


def normalize(voxels):
    """Shift so the minimum corner is (0,0,0). Returns (voxels, (W, H, D))."""
    minx = min(p[0] for p in voxels)
    miny = min(p[1] for p in voxels)
    minz = min(p[2] for p in voxels)
    out = {(x - minx, y - miny, z - minz): c for (x, y, z), c in voxels.items()}
    return out, (max(p[0] for p in out) + 1,
                 max(p[1] for p in out) + 1,
                 max(p[2] for p in out) + 1)


# --------------------------------------------------------------------------- #
#  3D greedy meshing
# --------------------------------------------------------------------------- #

def greedy_mesh(voxels):
    """Merge same-colour voxels into boxes: grow along X, then Z, then Y.
    Returns [(x, y, z, w, h, d, '#hex'), ...] in integer voxel units where
    (x, y, z) is the MIN corner of the box."""
    remaining = dict(voxels)
    boxes = []
    for (x, y, z) in sorted(voxels, key=lambda p: (p[1], p[2], p[0])):
        c = remaining.get((x, y, z))
        if c is None:                      # already swallowed by a bigger box
            continue
        w = 1
        while remaining.get((x + w, y, z)) == c:
            w += 1
        d = 1
        while all(remaining.get((x + i, y, z + d)) == c for i in range(w)):
            d += 1
        h = 1
        while all(remaining.get((x + i, y + h, z + j)) == c
                  for i in range(w) for j in range(d)):
            h += 1
        for yy in range(y, y + h):
            for zz in range(z, z + d):
                for xx in range(x, x + w):
                    del remaining[(xx, yy, zz)]
        boxes.append((x, y, z, w, h, d, c))
    return boxes


# --------------------------------------------------------------------------- #
#  Export
# --------------------------------------------------------------------------- #

def fmt(v):
    """Round to 2 decimals; whole numbers become clean integers."""
    r = round(float(v), 2)
    if r == 0:
        return "0"
    if r == int(r):
        return str(int(r))
    return f"{r:.2f}".rstrip("0").rstrip(".")


def to_engine_boxes(boxes, dims, scale):
    """Convert integer-grid boxes to the engine's convention:
    x/z = box CENTRE relative to the build centre, y = box BOTTOM."""
    W, _, D = dims
    out = []
    for (x, y, z, w, h, d, c) in boxes:
        out.append(((x + w / 2.0 - W / 2.0) * scale,
                    y * scale,
                    (z + d / 2.0 - D / 2.0) * scale,
                    w * scale, h * scale, d * scale, c))
    return out


def make_js(src_name, orig_blocks, engine_boxes, note=""):
    lines = [f"// Generated by 3dfier from {src_name} "
             f"(Original blocks: {orig_blocks} -> Merged boxes: {len(engine_boxes)})"]
    if note:
        lines.append(f"// {note}")
    lines.append("window.BUILD_MODELS = window.BUILD_MODELS || [];")
    lines.append("window.BUILD_MODELS.push([")
    rows = [f"  [{', '.join(fmt(v) for v in b[:6])}, '{b[6]}']" for b in engine_boxes]
    lines.append(",\n".join(rows))
    lines.append("]);")
    return "\n".join(lines) + "\n"


def safe_js_name(src_path):
    """'rgb_magaza.litematic' -> 'rgb-magaza.js'"""
    stem = re.sub(r"[^a-z0-9]+", "-", Path(src_path).stem.lower()).strip("-")
    return (stem or "build") + ".js"


class Options:
    def __init__(self, trim=0, autofit=True, only_shrink=False, rotate_steps=0):
        self.trim = trim
        self.autofit = autofit
        self.only_shrink = only_shrink
        self.rotate_steps = rotate_steps


def convert_file(src, out_dir, opts, log, used_names=None):
    """Full pipeline for one schematic. Returns the saved Path, or None."""
    src = Path(src)
    log(f"-> {src.name}", "head")

    colorizer = BlockColorizer()
    voxels, info = read_schematic(src, colorizer)
    n_read = len(voxels)
    extra = f" across {info['regions']} regions" if info.get("regions", 1) > 1 else ""
    log(f"   Blocks read: {n_read}{extra} (air / barrier / structure_void / light ignored)")
    if colorizer.unknown:
        names = sorted(colorizer.unknown)
        shown = ", ".join(names[:6]) + (f" (+{len(names) - 6} more)" if len(names) > 6 else "")
        log(f"   No colour match for {len(names)} block type(s) - used "
            f"{DEFAULT_COLOR}: {shown}", "warn")
    if not voxels:
        log("   Nothing to export - the schematic has no solid blocks.", "err")
        return None

    if opts.trim > 0:
        before = len(voxels)
        voxels = trim_bottom(voxels, opts.trim)
        log(f"   Trimmed {opts.trim} bottom layer(s): {before - len(voxels)} blocks removed")
        if not voxels:
            log("   Trim removed everything - lower the value.", "err")
            return None

    if opts.rotate_steps:
        voxels = rotate_y(voxels, opts.rotate_steps)
        log(f"   Rotated {opts.rotate_steps * 90} deg around Y")

    voxels, dims = normalize(voxels)
    W, H, D = dims
    log(f"   Build size: {W} x {H} x {D} blocks (X x Y x Z)")

    scale = 1.0
    if opts.autofit:
        scale = FIT_SIZE / max(W, D)
        if opts.only_shrink:
            scale = min(1.0, scale)
        log(f"   Auto-fit scale: {scale:.4f} -> footprint "
            f"{fmt(W * scale)} x {fmt(D * scale)}, height {fmt(H * scale)}")

    boxes = greedy_mesh(voxels)
    reduction = 100.0 * (1 - len(boxes) / len(voxels))
    log(f"   Merged boxes: {len(boxes)}  ({reduction:.1f}% fewer than {len(voxels)} blocks)")

    engine_boxes = to_engine_boxes(boxes, dims, scale)
    note = (f"Footprint {fmt(W * scale)} x {fmt(D * scale)}, height {fmt(H * scale)} "
            f"(scale {scale:.4f}, trim {opts.trim}, rotate {opts.rotate_steps * 90} deg)")
    js = make_js(src.name, n_read, engine_boxes, note)

    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    name = safe_js_name(src)
    if used_names is not None:                 # two inputs, same output name
        base, k = name[:-3], 2
        while name in used_names:
            name = f"{base}-{k}.js"
            k += 1
        used_names.add(name)
    out_path = out_dir / name
    out_path.write_text(js, encoding="utf-8", newline="\n")
    log(f"   Saved: {out_path}", "ok")
    return out_path


# --------------------------------------------------------------------------- #
#  Dark-mode tkinter GUI
# --------------------------------------------------------------------------- #

BG, PANEL, FIELD = "#1e1f22", "#2b2d31", "#383a40"
FG, DIM, ACCENT, ACCENT_HI = "#e3e5e8", "#949ba4", "#5865f2", "#6d78f5"
OK, WARN, ERR = "#57f287", "#fee75c", "#ed4245"


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(APP_TITLE)
        self.geometry("820x740")
        self.minsize(720, 620)
        self.configure(bg=BG)

        self.files = []
        self.out_dir = tk.StringVar(value=str(DEFAULT_OUT))
        self.trim = tk.StringVar(value="0")
        self.autofit = tk.BooleanVar(value=True)
        self.only_shrink = tk.BooleanVar(value=False)
        self.rotate = tk.StringVar(value="0\u00b0")
        self.msgs = queue.Queue()
        self.busy = False

        self._init_style()
        self._build()
        self.after(60, self._poll)

    # ---- styling ----------------------------------------------------------
    def _init_style(self):
        s = ttk.Style(self)
        s.theme_use("clam")
        s.configure(".", background=BG, foreground=FG, fieldbackground=FIELD,
                    bordercolor=PANEL, lightcolor=PANEL, darkcolor=PANEL,
                    troughcolor=PANEL, font=("Segoe UI", 10))
        s.configure("TFrame", background=BG)
        s.configure("Card.TLabelframe", background=PANEL, bordercolor=FIELD)
        s.configure("Card.TLabelframe.Label", background=PANEL, foreground=ACCENT_HI,
                    font=("Segoe UI", 10, "bold"))
        s.configure("Card.TFrame", background=PANEL)
        s.configure("TLabel", background=PANEL, foreground=FG)
        s.configure("Dim.TLabel", background=PANEL, foreground=DIM, font=("Segoe UI", 9))
        s.configure("Title.TLabel", background=BG, foreground=FG, font=("Segoe UI", 16, "bold"))
        s.configure("Sub.TLabel", background=BG, foreground=DIM)
        s.configure("TButton", background=FIELD, foreground=FG, padding=(12, 6), borderwidth=0)
        s.map("TButton", background=[("active", "#4a4d55"), ("disabled", PANEL)],
              foreground=[("disabled", DIM)])
        s.configure("Accent.TButton", background=ACCENT, foreground="#ffffff",
                    padding=(16, 9), font=("Segoe UI", 11, "bold"))
        s.map("Accent.TButton", background=[("active", ACCENT_HI), ("disabled", "#3c3f6b")],
              foreground=[("disabled", "#9aa0c8")])
        s.configure("TCheckbutton", background=PANEL, foreground=FG)
        s.map("TCheckbutton", background=[("active", PANEL)],
              indicatorcolor=[("selected", ACCENT), ("!selected", FIELD)])
        s.configure("TEntry", fieldbackground=FIELD, foreground=FG, insertcolor=FG)
        s.configure("TSpinbox", fieldbackground=FIELD, foreground=FG,
                    arrowcolor=FG, background=FIELD, insertcolor=FG)
        s.configure("TCombobox", fieldbackground=FIELD, foreground=FG,
                    arrowcolor=FG, background=FIELD)
        s.map("TCombobox", fieldbackground=[("readonly", FIELD)],
              foreground=[("readonly", FG)], selectbackground=[("readonly", FIELD)],
              selectforeground=[("readonly", FG)])
        s.configure("Vertical.TScrollbar", background=FIELD, arrowcolor=FG)
        self.option_add("*TCombobox*Listbox.background", FIELD)
        self.option_add("*TCombobox*Listbox.foreground", FG)
        self.option_add("*TCombobox*Listbox.selectBackground", ACCENT)
        self.option_add("*TCombobox*Listbox.selectForeground", "#ffffff")

    # ---- layout -----------------------------------------------------------
    def _build(self):
        outer = ttk.Frame(self, padding=16)
        outer.pack(fill="both", expand=True)

        ttk.Label(outer, text="3dfier", style="Title.TLabel").pack(anchor="w")
        ttk.Label(outer, style="Sub.TLabel",
                  text="Minecraft schematics (.litematic / .schem / .nbt)  \u2192  "
                       "Three.js box-array .js").pack(anchor="w", pady=(0, 12))

        # 1. input files
        files = ttk.LabelFrame(outer, text=" 1. Schematics ", style="Card.TLabelframe", padding=10)
        files.pack(fill="x")
        row = ttk.Frame(files, style="Card.TFrame")
        row.pack(fill="x")
        ttk.Button(row, text="Select Schematic(s)", command=self._pick_files).pack(side="left")
        ttk.Button(row, text="Clear", command=self._clear_files).pack(side="left", padx=8)
        self.count_lbl = ttk.Label(row, text="No files selected", style="Dim.TLabel")
        self.count_lbl.pack(side="left", padx=8)
        lb_frame = ttk.Frame(files, style="Card.TFrame")
        lb_frame.pack(fill="x", pady=(8, 0))
        self.listbox = tk.Listbox(lb_frame, height=4, bg=FIELD, fg=FG, bd=0,
                                  highlightthickness=0, selectbackground=ACCENT,
                                  activestyle="none", font=("Consolas", 9))
        sb = ttk.Scrollbar(lb_frame, orient="vertical", command=self.listbox.yview)
        self.listbox.configure(yscrollcommand=sb.set)
        self.listbox.pack(side="left", fill="x", expand=True)
        sb.pack(side="right", fill="y")

        # 2. output folder
        outf = ttk.LabelFrame(outer, text=" 2. Output folder ", style="Card.TLabelframe", padding=10)
        outf.pack(fill="x", pady=(10, 0))
        ttk.Entry(outf, textvariable=self.out_dir).pack(side="left", fill="x", expand=True)
        ttk.Button(outf, text="Output Folder\u2026", command=self._pick_out).pack(side="left", padx=(8, 0))

        # 3. settings
        st = ttk.LabelFrame(outer, text=" 3. Settings ", style="Card.TLabelframe", padding=10)
        st.pack(fill="x", pady=(10, 0))
        r1 = ttk.Frame(st, style="Card.TFrame")
        r1.pack(fill="x")
        ttk.Label(r1, text="Trim bottom layers:").pack(side="left")
        ttk.Spinbox(r1, from_=0, to=999, width=6, textvariable=self.trim).pack(side="left", padx=(8, 24))
        ttk.Label(r1, text="Rotate 90\u00b0 Y:").pack(side="left")
        ttk.Combobox(r1, textvariable=self.rotate, state="readonly", width=6,
                     values=["0\u00b0", "90\u00b0", "180\u00b0", "270\u00b0"]).pack(side="left", padx=8)
        r2 = ttk.Frame(st, style="Card.TFrame")
        r2.pack(fill="x", pady=(8, 0))
        ttk.Checkbutton(r2, text=f"Auto-Fit Scale (largest side \u2192 {int(FIT_SIZE)} units)",
                        variable=self.autofit).pack(side="left")
        ttk.Checkbutton(r2, text="only shrink (never enlarge small builds)",
                        variable=self.only_shrink).pack(side="left", padx=(18, 0))
        ttk.Label(st, style="Dim.TLabel",
                  text="Trim skips the lowest N layers counted from the lowest block (ground / sandstone). "
                       "Rotation matches Three.js rotation.y.").pack(anchor="w", pady=(8, 0))

        # convert
        self.btn = ttk.Button(outer, text="Convert to .js", style="Accent.TButton",
                              command=self._convert)
        self.btn.pack(fill="x", pady=12)

        # log
        logf = ttk.Frame(outer)
        logf.pack(fill="both", expand=True)
        self.log_txt = tk.Text(logf, bg="#16171a", fg=FG, bd=0, highlightthickness=0,
                               wrap="word", state="disabled", font=("Consolas", 9),
                               padx=10, pady=8, insertbackground=FG)
        lsb = ttk.Scrollbar(logf, orient="vertical", command=self.log_txt.yview)
        self.log_txt.configure(yscrollcommand=lsb.set)
        self.log_txt.pack(side="left", fill="both", expand=True)
        lsb.pack(side="right", fill="y")
        for tag, col in (("ok", OK), ("warn", WARN), ("err", ERR), ("head", ACCENT_HI)):
            self.log_txt.tag_configure(tag, foreground=col)
        self.log_txt.tag_configure("head", font=("Consolas", 9, "bold"))
        self._log("Ready. Select one or more schematics, then press Convert.", "info")

    # ---- actions ----------------------------------------------------------
    def _pick_files(self):
        paths = filedialog.askopenfilenames(
            title="Select schematic(s)",
            filetypes=[("Minecraft schematics", "*.litematic *.schem *.nbt"),
                       ("All files", "*.*")])
        for p in paths:
            if p not in self.files:
                self.files.append(p)
        self._refresh_files()

    def _clear_files(self):
        self.files.clear()
        self._refresh_files()

    def _refresh_files(self):
        self.listbox.delete(0, "end")
        for p in self.files:
            self.listbox.insert("end", p)
        n = len(self.files)
        self.count_lbl.configure(text=f"{n} file{'s' if n != 1 else ''} selected" if n else "No files selected")

    def _pick_out(self):
        d = filedialog.askdirectory(title="Output folder", initialdir=self.out_dir.get() or None)
        if d:
            self.out_dir.set(d)

    def _log(self, msg, tag="info"):
        self.log_txt.configure(state="normal")
        self.log_txt.insert("end", msg + "\n", tag)
        self.log_txt.see("end")
        self.log_txt.configure(state="disabled")

    def _convert(self):
        if self.busy:
            return
        if not self.files:
            messagebox.showinfo("3dfier", "Select at least one schematic first.")
            return
        try:
            trim = int(self.trim.get().strip() or "0")
            if trim < 0:
                raise ValueError
        except ValueError:
            messagebox.showerror("3dfier", "'Trim Bottom Layers' must be a whole number >= 0.")
            return
        out = self.out_dir.get().strip()
        if not out:
            messagebox.showerror("3dfier", "Choose an output folder.")
            return
        steps = ["0\u00b0", "90\u00b0", "180\u00b0", "270\u00b0"].index(self.rotate.get())
        opts = Options(trim, self.autofit.get(), self.only_shrink.get(), steps)

        self.busy = True
        self.btn.state(["disabled"])
        self.btn.configure(text="Converting\u2026")
        threading.Thread(target=self._worker, args=(list(self.files), out, opts),
                         daemon=True).start()

    def _worker(self, files, out, opts):
        """Runs off the UI thread so big schematics don't freeze the window."""
        put = lambda m, t="info": self.msgs.put(("log", m, t))
        used, saved = set(), 0
        for f in files:
            try:
                if convert_file(f, out, opts, put, used):
                    saved += 1
            except Exception as e:                       # keep going with the rest
                put(f"   FAILED: {e}", "err")
                tb = traceback.format_exc().strip().splitlines()
                put("   " + tb[-3].strip() if len(tb) >= 3 else "", "warn")
        put(f"Done: {saved}/{len(files)} file(s) converted.", "ok" if saved == len(files) else "warn")
        self.msgs.put(("done",))

    def _poll(self):
        try:
            while True:
                item = self.msgs.get_nowait()
                if item[0] == "log":
                    self._log(item[1], item[2])
                else:
                    self.busy = False
                    self.btn.state(["!disabled"])
                    self.btn.configure(text="Convert to .js")
        except queue.Empty:
            pass
        self.after(60, self._poll)


def main():
    App().mainloop()


if __name__ == "__main__":
    main()

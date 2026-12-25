"""Turn one landscape photo into the layers and depth grid that the site's PhotoWorld moves a camera through.

1. depth   how far every pixel is, guessed by Depth Anything V2
2. split   cut the photo into sheets at the given depths, far to near
3. fill    paint what each sheet hides on the ones behind it, with LaMa
4. export  write webp sheets, a small copy of each for phones, and one depth grid per sheet
"""

import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

GRID_COLUMNS = 192


def estimate_depth(photo, model):
    """0 is the horizon and 1 the nearest point. The mirrored photo is measured too, and the two are averaged."""
    import onnxruntime

    session = onnxruntime.InferenceSession(str(model), providers=["CPUExecutionProvider"])
    name = session.get_inputs()[0].name
    height, width = photo.shape[:2]
    scale = (686 * 1036 / (height * width)) ** 0.5
    size = (round(width * scale / 14) * 14, round(height * scale / 14) * 14)

    def run(image):
        rgb = cv2.cvtColor(cv2.resize(image, size, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB) / 255
        tensor = ((rgb - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
        return np.squeeze(session.run(None, {name: tensor})[0])

    depth = (run(photo) + run(photo[:, ::-1])[:, ::-1]) / 2
    depth = (depth - depth.min()) / (depth.max() - depth.min())
    return cv2.resize(depth.astype(np.float32), (width, height), interpolation=cv2.INTER_CUBIC).clip(0, 1)


def guided_filter(guide, mask, radius=13, softness=2e-4):
    """Pull the edge of a mask onto the edges of the photo."""

    def mean(image):
        return cv2.blur(image, (radius, radius))

    guide_mean, mask_mean = mean(guide), mean(mask)
    slope = (mean(guide * mask) - guide_mean * mask_mean) / (mean(guide * guide) - guide_mean**2 + softness)
    return mean(slope) * guide + mean(mask_mean - slope * guide_mean)


def split(photo, depth, cuts):
    """One 0-255 opacity map per sheet. Sheet 0 is the whole photo; each cut starts a nearer sheet."""
    grey = (cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY) / 255).astype(np.float32)
    sheets = [np.full(depth.shape, 255, np.uint8)]
    for cut in cuts:
        mask = (depth > cut).astype(np.float32)
        soft = np.clip((guided_filter(grey, mask) - 0.25) / 0.55, 0, 1)
        soft[cv2.erode(mask, np.ones((15, 15))) > 0.5] = 1
        soft[cv2.dilate(mask, np.ones((13, 13))) < 0.5] = 0
        sheets.append((soft * 255).astype(np.uint8))
    return sheets


def fill(photo, sheets, model):
    """The photo once per sheet, with everything nearer than that sheet painted away."""
    import torch
    from torch.nn import functional as F

    net = torch.jit.load(str(model), map_location="cpu").eval()
    image = torch.from_numpy(photo[:, :, ::-1].copy()).permute(2, 0, 1)[None].float() / 255
    height, width = image.shape[2:]
    work_width = 1024 if width > height else 736
    work_size = (round(height * work_width / width / 8) * 8, work_width)
    painted = []
    for nearer in sheets[1:]:
        mask = torch.from_numpy(nearer)[None, None].float() / 255
        mask = (F.max_pool2d(mask, 25, 1, 12) > 0.02).float()
        small, hole = F.interpolate(image, work_size, mode="area"), (F.interpolate(mask, work_size, mode="area") > 0).float()
        with torch.no_grad():
            result = net(small * (1 - hole), hole)
        result = F.interpolate(result, (height, width), mode="bicubic", align_corners=False).clamp(0, 1)
        blend = F.avg_pool2d(mask, 9, 1, 4, count_include_pad=False)
        mixed = image * (1 - blend) + result * blend
        painted.append((mixed[0].permute(1, 2, 0).numpy()[:, :, ::-1] * 255).astype(np.uint8))
    return [*painted, photo]


def spread(values, known):
    """Copy the nearest known pixel into every unknown one."""
    rows, columns = distance_transform_edt(~known, return_distances=False, return_indices=True)
    return values[rows, columns]


def depth_grid(depth, sheet, nearer):
    """The sheet's own depth on a coarse grid, continued smoothly behind whatever covers it."""
    height, width = depth.shape
    visible = cv2.erode((sheet > 250).astype(np.uint8), np.ones((9, 9))) > 0
    if nearer is not None:
        visible &= cv2.dilate(nearer, np.ones((13, 13))) < 4
    size = (width // 4, height // 4)
    known = cv2.resize(visible.astype(np.uint8), size, interpolation=cv2.INTER_NEAREST) > 0
    small = cv2.resize(depth, size, interpolation=cv2.INTER_AREA)
    surface = np.where(known, small, cv2.GaussianBlur(spread(small, known), (0, 0), 7))
    surface = cv2.GaussianBlur(surface, (0, 0), 1.2).astype(np.float32)
    xs = np.linspace(0, size[0] - 1, GRID_COLUMNS + 1, dtype=np.float32)
    ys = np.linspace(0, size[1] - 1, round(GRID_COLUMNS * height / width) + 1, dtype=np.float32)
    return (cv2.remap(surface, *np.meshgrid(xs, ys), cv2.INTER_LINEAR).clip(0, 1) * 65535).astype("<u2")


def export(photo, depth, sheets, painted, target, cutout=False):
    height, width = depth.shape
    target.mkdir(parents=True, exist_ok=True)
    grids, boxes = [], []
    for index, (sheet, image) in enumerate(zip(sheets, painted, strict=True)):
        if cutout and index == 0:
            continue
        ys, xs = np.where(sheet > 4)
        left, right, top, bottom = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        # colours at a soft edge come from the inside, so no halo of the old background shows
        clean = np.where((sheet >= 250)[..., None], image, spread(image, sheet >= 250))
        pixels = np.dstack([clean[:, :, ::-1], sheet])[top:bottom, left:right]
        picture, number = Image.fromarray(pixels if index else pixels[:, :, :3]), len(boxes)
        picture.save(target / f"{number}.webp", quality=82, alpha_quality=85, method=6)
        half = (max(1, picture.width // 2), max(1, picture.height // 2))
        picture.resize(half, Image.Resampling.BICUBIC).save(target / f"{number}-small.webp", quality=80, method=6)
        grids.append(depth_grid(depth, sheet, sheets[index + 1] if index + 1 < len(sheets) else None))
        boxes.append([round(float(value), 5) for value in (left / width, top / height, right / width, bottom / height)])
    np.concatenate([grid.ravel() for grid in grids]).tofile(target / "depth.bin")
    scene = {"aspect": round(width / height, 4), "grid": [GRID_COLUMNS, grids[0].shape[0] - 1], "layers": boxes}
    (target / "scene.json").write_text(json.dumps(scene))
    if not cutout:
        still = Image.fromarray(photo[:, :, ::-1])
        still.resize((1600, round(1600 * height / width)), Image.Resampling.BICUBIC).save(target / "still.webp", quality=78)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("photo", type=Path)
    parser.add_argument("target", type=Path, help="for example ../../frontend/public/journey/lake")
    parser.add_argument("--cuts", type=float, nargs="+", required=True, help="depths from 0 (far) to 1 (near) to cut at")
    parser.add_argument("--depth-model", type=Path, required=True, help="Depth Anything V2 as ONNX")
    parser.add_argument("--fill-model", type=Path, required=True, help="LaMa as TorchScript")
    parser.add_argument("--width", type=int, default=2048)
    parser.add_argument("--cutout", action="store_true", help="leave out the farthest sheet, such as the sky")
    options = parser.parse_args()

    original = cv2.imread(str(options.photo))
    if original is None:
        parser.error(f"{options.photo} is not a readable picture")
    size = (options.width, round(original.shape[0] * options.width / original.shape[1]))
    photo = cv2.resize(original, size, interpolation=cv2.INTER_AREA)
    depth = estimate_depth(photo, options.depth_model)
    sheets = split(photo, depth, sorted(options.cuts))
    export(photo, depth, sheets, fill(photo, sheets, options.fill_model), options.target, options.cutout)


if __name__ == "__main__":
    main()

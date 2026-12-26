import { expect, it } from "vite-plus/test";
import { TILE_IMAGE_PATHS } from "./constants";

it("lists one image path for each of the 34 tiles", () => {
  expect(TILE_IMAGE_PATHS).toHaveLength(34);
  expect(new Set(TILE_IMAGE_PATHS).size).toBe(34);
  expect(TILE_IMAGE_PATHS).toEqual(
    expect.arrayContaining([
      "/hai/manzu_1.png",
      "/hai/pinzu_5.png",
      "/hai/souzu_9.png",
      ...["ton", "nan", "sya", "pei", "haku", "hatsu", "tyun"].map(
        (value) => `/hai/jihai_${value}.png`,
      ),
    ]),
  );
});

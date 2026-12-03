/**
 * GJ Practice - Picture Story Image Manifest
 * High-performance WebP assets for all 48 ISSB Picture Stories (TAT / PPDT).
 */
var PICTURE_STORY_BASE64 = {};
for (var i = 1; i <= 48; i++) {
  PICTURE_STORY_BASE64[i] = {
    data: "picture_stories/PS-" + i + ".webp",
    width: 800,
    height: 512
  };
}

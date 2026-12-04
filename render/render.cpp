// NEXORA product renderer: a small signed-distance-field ray tracer that produces
// the original, unbranded product art in src/assets/products. Not needed to run the site.
// Usage: render <model> <variant> <size> <out.pam>
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <thread>
#include <vector>

struct V { float x, y, z; };
static V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static V operator*(V a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static float len(V a) { return std::sqrt(dot(a, a)); }
static V norm(V a) { return a * (1.f / std::max(len(a), 1e-6f)); }
static V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static float clampf(float v, float a, float b) { return std::max(a, std::min(b, v)); }
static float smooth(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static V mix(V a, V b, float t) { return a * (1 - t) + b * t; }

static V rx(V p, float a) { float c = cosf(a), s = sinf(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
static V ry(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
static V rz(V p, float a) { float c = cosf(a), s = sinf(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }

// Materials
enum { METAL = 1, GLASS, SCREEN, MATTE, SATIN, LENS, CHROME, FACE, KEY };
struct H { float d; int m; V col; float u, v; };
static void add(H &h, float d, int m, V col, float u = 0, float v = 0) { if (d < h.d) h = {d, m, col, u, v}; }

// Rounded rectangle in XY (corner r), extruded along Z (half depth hz) with edge bevel b.
static float slab(V p, float hx, float hy, float hz, float r, float b) {
  float qx = fabsf(p.x) - hx + r, qy = fabsf(p.y) - hy + r;
  float d2 = std::hypot(std::max(qx, 0.f), std::max(qy, 0.f)) + std::min(std::max(qx, qy), 0.f) - r;
  float wx = d2 + b, wy = fabsf(p.z) - hz + b;
  return std::min(std::max(wx, wy), 0.f) + std::hypot(std::max(wx, 0.f), std::max(wy, 0.f)) - b;
}
// Cylinder along Z
static float disc(V p, float r, float hz, float b) {
  float wx = std::hypot(p.x, p.y) - r + b, wy = fabsf(p.z) - hz + b;
  return std::min(std::max(wx, wy), 0.f) + std::hypot(std::max(wx, 0.f), std::max(wy, 0.f)) - b;
}
static float torusZ(V p, float R, float r) { return std::hypot(std::hypot(p.x, p.y) - R, p.z) - r; }
static float capsule(V p, V a, V b, float r) {
  V pa = p - a, ba = b - a; float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1);
  return len(pa - ba * h) - r;
}

static int gModel = 0, gVar = 0;
static const V ACC = {0.39f, 0.09f, 0.85f};

static V body(int v) {
  switch (v) {
    case 0: return {0.115f, 0.115f, 0.135f};  // graphite
    case 1: return {0.23f, 0.12f, 0.43f};     // violet
    case 2: return {0.66f, 0.65f, 0.64f};     // silver
    default: return {0.55f, 0.43f, 0.32f};    // sand
  }
}

static void phoneFront(H &h, V p, V c) {
  add(h, slab(p, 0.50f, 1.04f, 0.052f, 0.13f, 0.022f), METAL, c);
  add(h, slab(p - V{0, 0, 0.048f}, 0.474f, 1.014f, 0.008f, 0.11f, 0.003f), GLASS, {0.008f, 0.008f, 0.012f});
  add(h, slab(p - V{0, 0, 0.056f}, 0.452f, 0.99f, 0.002f, 0.092f, 0.001f), SCREEN, c, (p.x + 0.452f) / 0.904f, (p.y + 0.99f) / 1.98f);
  add(h, disc(p - V{0, 0.91f, 0.058f}, 0.028f, 0.004f, 0.002f), LENS, {0, 0, 0});
  add(h, slab(p - V{0.505f, 0.34f, 0}, 0.012f, 0.16f, 0.022f, 0.01f, 0.008f), METAL, c * 1.15f);
}
static void phoneBack(H &h, V p, V c) {
  add(h, slab(p, 0.50f, 1.04f, 0.052f, 0.13f, 0.022f), METAL, c);
  add(h, slab(p - V{0, 0, 0.048f}, 0.47f, 1.01f, 0.008f, 0.108f, 0.004f), SATIN, c);
  V q = p - V{0, 0.56f, 0.07f};  // round central camera module
  add(h, disc(q, 0.31f, 0.028f, 0.018f), METAL, c * 1.1f);
  add(h, disc(q - V{0, 0, 0.026f}, 0.27f, 0.008f, 0.004f), GLASS, {0.012f, 0.012f, 0.018f});
  const V lp[3] = {{-0.11f, 0.065f, 0}, {0.11f, 0.065f, 0}, {0, -0.12f, 0}};
  for (auto &l : lp) {
    V k = q - l - V{0, 0, 0.038f};
    add(h, torusZ(k, 0.082f, 0.014f), CHROME, {0.5f, 0.5f, 0.55f});
    add(h, disc(k, 0.07f, 0.006f, 0.004f), LENS, {0, 0, 0});
  }
  add(h, disc(q - V{0.12f, -0.12f, 0.038f}, 0.026f, 0.006f, 0.003f), SATIN, {0.9f, 0.82f, 0.6f});
}

static H scene(V p) {
  H h{1e9f, 0, {0, 0, 0}, 0, 0};
  V c = body(gVar);
  if (gModel == 0) {  // smartphones: back and front pair
    phoneBack(h, ry(rz(p - V{-0.36f, 0.09f, -0.18f}, -0.10f), -0.38f), c);
    phoneFront(h, ry(rz(p - V{0.37f, -0.08f, 0.22f}, 0.07f), 0.28f), c);
  } else if (gModel == 1) {  // laptop
    V w = ry(p, -0.48f);
    V b = w - V{0, -0.52f, 0.12f};
    V bf = {b.x, b.z, b.y};
    add(h, slab(bf, 1.16f, 0.78f, 0.045f, 0.09f, 0.025f), METAL, c);
    add(h, slab(bf - V{0, -0.10f, 0.045f}, 1.02f, 0.41f, 0.004f, 0.035f, 0.002f), SATIN, c * 0.45f);
    if (fabsf(b.y - 0.052f) < 0.2f) {  // keys
      float kx = 0.1450f, kz = 0.128f;
      float ix = clampf(std::round(b.x / kx), -6, 6);
      float iz = clampf(std::round((b.z + 0.10f) / kz), -3, 2);
      V k = {b.x - ix * kx, (b.z + 0.10f) - iz * kz, b.y - 0.052f};
      add(h, slab(k, 0.062f, 0.054f, 0.010f, 0.014f, 0.005f), KEY, {0.022f, 0.022f, 0.028f});
      V s = {b.x, (b.z + 0.10f) - 3 * kz, b.y - 0.052f};
      add(h, slab(s, 0.36f, 0.054f, 0.010f, 0.014f, 0.005f), KEY, {0.022f, 0.022f, 0.028f});
    }
    add(h, slab(bf - V{0, 0.54f, 0.046f}, 0.36f, 0.19f, 0.003f, 0.03f, 0.0015f), SATIN, c * 1.05f);
    V hinge = w - V{0, -0.47f, -0.64f};
    add(h, capsule(hinge, {-0.8f, 0, 0}, {0.8f, 0, 0}, 0.032f), METAL, c * 0.6f);
    V l = rx(hinge, 0.22f) - V{0, 0.76f, 0};
    add(h, slab(l, 1.16f, 0.76f, 0.024f, 0.08f, 0.012f), METAL, c);
    add(h, slab(l - V{0, 0, 0.022f}, 1.135f, 0.735f, 0.005f, 0.065f, 0.002f), GLASS, {0.006f, 0.006f, 0.01f});
    add(h, slab(l - V{0, 0.005f, 0.028f}, 1.095f, 0.69f, 0.002f, 0.025f, 0.001f), SCREEN, c, (l.x + 1.095f) / 2.19f, (l.y + 0.685f) / 1.38f);
  } else if (gModel == 2) {  // headphones
    V w = ry(p - V{0, -0.05f, 0}, -0.55f);
    // headband: upper arc of a torus
    {
      V q = w - V{0, 0.08f, 0};
      float R = 0.78f, d;
      if (q.y > 0) d = std::hypot(std::hypot(q.x, q.y) - R, std::max(fabsf(q.z) - 0.07f, 0.f)) - 0.048f;
      else d = len(V{fabsf(q.x) - R, q.y, std::max(fabsf(q.z) - 0.07f, 0.f)}) - 0.048f;
      add(h, d, SATIN, c);
      if (q.y > 0.35f) {
        float d2 = std::hypot(std::hypot(q.x, q.y) - (R - 0.065f), std::max(fabsf(q.z) - 0.085f, 0.f)) - 0.038f;
        d2 = std::max(d2, fabsf(q.x) - 0.46f);
        add(h, d2, MATTE, c * 0.55f);
      }
    }
    for (int s = -1; s <= 1; s += 2) {
      float sx = (float)s;
      add(h, capsule(w, {0.78f * sx, 0.12f, 0}, {0.80f * sx, -0.22f, 0}, 0.035f), CHROME, {0.45f, 0.44f, 0.48f});
      V e = w - V{0.76f * sx, -0.44f, 0};
      V q = {e.z, e.y / 1.22f, e.x * sx};  // oval cup, axis along x
      add(h, disc(q - V{0, 0, 0.07f}, 0.34f, 0.115f, 0.095f), METAL, c);
      add(h, torusZ(q - V{0, 0, 0.17f}, 0.235f, 0.007f), CHROME, mix(c, {0.8f, 0.7f, 1.f}, 0.5f));
      add(h, torusZ(q - V{0, 0, -0.10f}, 0.235f, 0.105f), MATTE, c * 0.5f);
      add(h, disc(q - V{0, 0, -0.06f}, 0.23f, 0.02f, 0.01f), MATTE, {0.012f, 0.012f, 0.016f});
    }
  } else if (gModel == 3) {  // smartwatch
    V w = ry(rx(p, 0.12f), -0.52f);
    add(h, slab(w, 0.50f, 0.58f, 0.13f, 0.21f, 0.085f), METAL, c);
    add(h, slab(w - V{0, 0, 0.118f}, 0.455f, 0.535f, 0.022f, 0.18f, 0.018f), GLASS, {0.005f, 0.005f, 0.008f});
    add(h, slab(w - V{0, 0, 0.141f}, 0.385f, 0.465f, 0.002f, 0.13f, 0.001f), FACE, c, w.x / 0.385f, w.y / 0.385f);
    V cr = w - V{0.53f, 0.17f, 0};
    add(h, disc({cr.y, cr.z, cr.x}, 0.095f, 0.05f, 0.022f), CHROME, mix(c, {0.7f, 0.7f, 0.74f}, 0.5f));
    add(h, slab(w - V{0.505f, -0.17f, 0}, 0.022f, 0.14f, 0.055f, 0.02f, 0.012f), METAL, c * 1.2f);
    // curved strap: a ring in the YZ plane, behind the case
    V s = w - V{0, 0, -0.78f};
    float ring = fabsf(std::hypot(s.y / 1.18f, s.z) - 0.76f) - 0.032f;
    float d = std::max(ring, fabsf(s.x) - 0.33f) - 0.012f;
    if (fabsf(w.x) < 0.36f && fabsf(w.y) < 0.5f && w.z > -0.14f) d = std::max(d, 0.05f);
    add(h, d, MATTE, gVar == 2 ? V{0.42f, 0.41f, 0.43f} : (gVar == 1 ? V{0.17f, 0.08f, 0.33f} : V{0.035f, 0.035f, 0.045f}));
  } else if (gModel == 4) {  // tablet with stylus
    V q = ry(rz(p - V{-0.08f, 0, 0}, -0.06f), -0.34f);
    add(h, slab(q, 0.80f, 1.10f, 0.036f, 0.10f, 0.016f), METAL, c);
    add(h, slab(q - V{0, 0, 0.034f}, 0.777f, 1.077f, 0.006f, 0.082f, 0.002f), GLASS, {0.006f, 0.006f, 0.01f});
    add(h, slab(q - V{0, 0, 0.040f}, 0.722f, 1.022f, 0.002f, 0.04f, 0.001f), SCREEN, c, (q.x + 0.722f) / 1.444f, (q.y + 1.022f) / 2.044f);
    V s = ry(rz(p - V{0.88f, -0.12f, 0.35f}, 0.13f), 0.2f);
    add(h, capsule(s, {0, -0.78f, 0}, {0, 0.84f, 0}, 0.045f), SATIN, mix(c, {0.8f, 0.8f, 0.82f}, 0.55f));
    add(h, capsule(s, {0, -0.90f, 0}, {0, -0.82f, 0}, 0.016f), CHROME, {0.4f, 0.4f, 0.44f});
    add(h, torusZ({s.x, s.z, s.y - 0.62f}, 0.045f, 0.008f), CHROME, ACC);
  } else if (gModel == 5) {  // mouse
    V w = ry(rx(p, -0.16f), -0.62f);
    V q = {w.x / 0.56f, (w.y + 0.12f) / (0.36f + 0.07f * smooth(-0.6f, 0.7f, -w.z)), w.z / 0.90f};
    float e = (len(q) - 1.f) * 0.34f;
    float d = std::max(e, -(w.y + 0.28f));
    float split = std::max(std::max(fabsf(w.x) - 0.014f, w.z + 0.02f), -w.y);
    d = std::max(d, -split);
    float seam = std::max(fabsf(w.z + 0.02f + 0.25f * w.x * w.x) - 0.010f, -(w.y + 0.05f));
    d = std::max(d, -std::max(seam, -(e + 0.02f)));
    add(h, e + 0.03f > -(w.y + 0.28f) ? e + 0.022f : -(w.y + 0.28f), LENS, {0, 0, 0});
    add(h, d, SATIN, c);
    add(h, std::max(e + 0.012f, w.y + 0.27f) , CHROME, c * 1.4f);
    V wh = w - V{0, 0.19f, -0.42f};
    add(h, disc({wh.z, wh.y, wh.x}, 0.14f, 0.045f, 0.022f), CHROME, {0.5f, 0.49f, 0.55f});
    add(h, capsule(w, {-0.53f, -0.1f, -0.25f}, {-0.53f, -0.07f, 0.12f}, 0.032f), CHROME, mix(c, ACC, 0.7f));
  } else if (gModel == 6) {  // keyboard
    V w = ry(rx(p, -0.82f), 0.28f);
    V f = {w.x, -w.z, w.y};
    add(h, slab(f, 1.36f, 0.58f, 0.06f, 0.10f, 0.03f), METAL, c);
    if (fabsf(f.z - 0.08f) < 0.25f) {
      float kx = 0.185f, ky = 0.185f;
      float ix = clampf(std::floor(f.x / kx) + 0.5f, -6.5f, 6.5f);
      float iy = clampf(std::round(f.y / ky), -1, 2);
      V k = {f.x - ix * kx, f.y - iy * ky, f.z - 0.082f};
      bool accent = iy == 2 && ix < -6;
      add(h, slab(k, 0.079f, 0.079f, 0.028f, 0.022f, 0.014f), KEY, accent ? ACC : V{0.03f, 0.03f, 0.04f});
      V b = {f.x, f.y + 2 * ky, f.z - 0.082f};
      add(h, slab(b, 0.52f, 0.079f, 0.028f, 0.022f, 0.014f), KEY, {0.03f, 0.03f, 0.04f});
      V m = {fabsf(f.x) - 0.65f, f.y + 2 * ky, f.z - 0.082f};
      add(h, slab(m, 0.10f, 0.079f, 0.028f, 0.022f, 0.014f), KEY, {0.03f, 0.03f, 0.04f});
      V n = {fabsf(f.x) - 0.90f, f.y + 2 * ky, f.z - 0.082f};
      add(h, slab(n, 0.12f, 0.079f, 0.028f, 0.022f, 0.014f), KEY, {0.03f, 0.03f, 0.04f});
    }
  } else if (gModel == 7) {  // wall charger with coiled cable
    V w = ry(rx(p - V{-0.18f, 0.06f, 0}, -0.28f), 0.62f);
    add(h, slab(w, 0.45f, 0.45f, 0.36f, 0.14f, 0.09f), SATIN, c);
    for (int s = -1; s <= 1; s += 2) add(h, capsule(w, {0.16f * s, 0.43f, 0}, {0.16f * s, 0.72f, 0}, 0.05f), CHROME, {0.62f, 0.6f, 0.58f});
    add(h, slab(w - V{0, -0.16f, 0.36f}, 0.12f, 0.042f, 0.008f, 0.04f, 0.003f), LENS, {0, 0, 0});
    add(h, disc(w - V{0, 0.14f, 0.362f}, 0.022f, 0.006f, 0.003f), CHROME, ACC);
    V k = rx(p - V{0.48f, -0.48f, 0.30f}, 1.15f);
    for (int i = 0; i < 3; i++) add(h, torusZ(k - V{0.015f * i, -0.01f * i, 0.07f * i - 0.07f}, 0.40f - 0.012f * i, 0.033f), MATTE, mix(c, {0.5f, 0.5f, 0.55f}, 0.25f));
    add(h, slab(rz(p - V{0.93f, -0.34f, 0.36f}, -0.35f), 0.065f, 0.12f, 0.045f, 0.04f, 0.025f), METAL, c);
  } else if (gModel == 8) {  // earbuds with case
    V w = ry(rx(p - V{0, -0.30f, 0}, -0.22f), -0.25f);
    float d = slab(w, 0.62f, 0.40f, 0.26f, 0.30f, 0.17f);
    add(h, std::max(d, -(fabsf(w.y - 0.12f) - 0.008f)), SATIN, c);
    add(h, disc(w - V{0, -0.07f, 0.262f}, 0.022f, 0.006f, 0.003f), CHROME, ACC);
    for (int s = -1; s <= 1; s += 2) {
      V e = rz(p - V{0.34f * s, 0.52f, 0.10f}, 0.22f * s);
      add(h, len(V{e.x, e.y / 0.95f, e.z / 0.82f}) - 0.19f, METAL, c);
      add(h, capsule(e, {0.01f * s, -0.12f, 0}, {0.03f * s, -0.50f, 0}, 0.062f), SATIN, c);
      add(h, len(e - V{-0.13f * s, 0.05f, 0.08f}) - 0.092f, MATTE, c * 0.5f);
      add(h, disc(e - V{0.05f * s, 0.02f, 0.158f}, 0.065f, 0.012f, 0.006f), LENS, {0, 0, 0});
    }
  } else {  // 9: portable speaker
    V w = rz(ry(p, -0.42f), 0.12f);
    V q = {w.y, w.z, w.x};
    add(h, disc(q, 0.46f, 0.92f, 0.12f), MATTE, c);
    for (int s = -1; s <= 1; s += 2) {
      V e = q - V{0, 0, 0.90f * s};
      add(h, torusZ(e, 0.34f, 0.042f), METAL, c * 1.5f);
      add(h, disc(e - V{0, 0, 0.02f * s}, 0.27f, 0.025f, 0.012f), SATIN, c * 0.7f);
      add(h, torusZ(e - V{0, 0, 0.05f * s}, 0.13f, 0.012f), CHROME, ACC);
    }
    add(h, slab(w - V{0, 0, 0.455f}, 0.48f, 0.07f, 0.014f, 0.07f, 0.008f), METAL, c * 1.3f);
    for (int i = -1; i <= 1; i++) add(h, disc(w - V{0.19f * i, 0, 0.475f}, 0.028f, 0.006f, 0.003f), CHROME, {0.7f, 0.65f, 0.85f});
  }
  return h;
}

static V normal(V p) {
  const float e = 0.0006f;
  V k1{1, -1, -1}, k2{-1, -1, 1}, k3{-1, 1, -1}, k4{1, 1, 1};
  return norm(k1 * scene(p + k1 * e).d + k2 * scene(p + k2 * e).d + k3 * scene(p + k3 * e).d + k4 * scene(p + k4 * e).d);
}

// Studio environment: softboxes whose edges widen with roughness.
static V env(V d, float rough) {
  V c = mix({0.010f, 0.009f, 0.016f}, {0.16f, 0.16f, 0.19f}, smooth(-0.4f, 0.9f, d.y));
  auto box = [&](V dir, float sx, float sy, V col) {
    V f = norm(dir);
    V r = norm(cross({0, 1, 0}, f));
    V u = cross(f, r);
    float z = dot(d, f);
    if (z <= 0) return;
    float x = fabsf(dot(d, r) / z), y = fabsf(dot(d, u) / z), s = 0.04f + rough * 0.7f;
    float a = (1 - smooth(sx - s, sx + s, x)) * (1 - smooth(sy - s, sy + s, y));
    c = c + col * a;
  };
  box({-0.8f, 0.55f, 0.55f}, 0.22f, 0.75f, V{2.6f, 2.55f, 2.5f});
  box({0.35f, 0.9f, 0.3f}, 0.8f, 0.28f, V{1.5f, 1.5f, 1.6f});
  box({0.95f, 0.05f, -0.25f}, 0.14f, 0.9f, V{2.1f, 0.55f, 4.2f});   // violet rim
  box({-0.9f, -0.15f, -0.45f}, 0.12f, 0.8f, V{0.9f, 0.4f, 3.0f});
  box({0.15f, 0.05f, 1.0f}, 0.07f, 0.9f, V{0.30f, 0.30f, 0.34f});
  return c;
}

static float shadow(V p, V l) {
  float res = 1, t = 0.02f;
  for (int i = 0; i < 36 && t < 3.f; i++) {
    float d = scene(p + l * t).d;
    res = std::min(res, 9.f * d / t);
    if (res < 0.02f) return 0;
    t += clampf(d, 0.012f, 0.18f);
  }
  return clampf(res, 0, 1);
}
static float ao(V p, V n) {
  float o = 0, s = 1;
  for (int i = 1; i <= 5; i++) { float h = 0.028f * i; o += (h - scene(p + n * h).d) * s; s *= 0.7f; }
  return clampf(1 - 3.2f * o, 0, 1);
}

static V wallpaper(float u, float v, V tint) {
  V c = mix({0.006f, 0.003f, 0.022f}, {0.035f, 0.008f, 0.09f}, v);
  bool warm = gVar == 3;
  auto ribbon = [&](float off, float amp, float freq, float width, V col) {
    float y = off + amp * sinf(u * freq + off * 7.f) + 0.18f * (u - 0.5f);
    float dist = v - y;
    float a = dist < 0 ? expf(-dist * dist / (width * width * 6.f)) : expf(-dist * dist / (width * width * 0.12f));
    c = mix(c, col, clampf(a, 0, 1));
  };
  ribbon(0.62f, 0.10f, 3.1f, 0.12f, warm ? V{0.5f, 0.12f, 0.16f} : V{0.14f, 0.02f, 0.55f});
  ribbon(0.46f, 0.13f, 4.0f, 0.10f, {0.40f, 0.07f, 0.88f});
  ribbon(0.30f, 0.09f, 3.4f, 0.09f, {0.80f, 0.28f, 0.95f});
  ribbon(0.17f, 0.07f, 4.6f, 0.07f, {0.98f, 0.72f, 0.92f});
  (void)tint;
  return c;
}
static V watchFace(float u, float v) {
  V c = {0.004f, 0.003f, 0.010f};
  float r = std::hypot(u, v), a = atan2f(u, v);
  if (a < 0) a += 6.28318f;
  auto ring = [&](float R, float frac, V col) {
    float d = fabsf(r - R);
    if (d < 0.045f) c = (a < frac * 6.28318f) ? col : col * 0.10f;
  };
  ring(0.82f, 0.78f, {0.45f, 0.08f, 0.95f});
  ring(0.70f, 0.60f, {0.85f, 0.25f, 0.85f});
  ring(0.58f, 0.86f, {0.35f, 0.55f, 0.95f});
  auto hand = [&](float ang, float L, float w, V col) {
    float dx = sinf(ang), dy = cosf(ang);
    float t = clampf(u * dx + v * dy, 0, L);
    if (std::hypot(u - dx * t, v - dy * t) < w) c = col;
  };
  hand(-1.05f, 0.30f, 0.030f, {0.9f, 0.9f, 0.95f});
  hand(1.00f, 0.45f, 0.020f, {0.9f, 0.9f, 0.95f});
  if (r < 0.05f) c = {0.7f, 0.4f, 1.f};
  return c;
}

static V shade(const H &h, V p, V rd) {
  V n = normal(p), v = rd * -1.f;
  float nv = clampf(dot(n, v), 0, 1);
  V r = rd + n * (2 * dot(v, n));
  float occ = ao(p, n);
  V L1 = norm({-0.65f, 0.75f, 0.65f}), L2 = norm({0.9f, 0.25f, -0.2f});
  float s1 = shadow(p + n * 0.004f, L1);
  float d1 = clampf(dot(n, L1), 0, 1) * s1, d2 = clampf(dot(n, L2), 0, 1);
  V diffl = V{1.15f, 1.12f, 1.1f} * d1 + V{0.55f, 0.16f, 1.1f} * d2 + mix({0.07f, 0.05f, 0.12f}, {0.38f, 0.38f, 0.44f}, n.y * 0.5f + 0.5f) * occ;
  float fr = powf(1 - nv, 5);
  float rocc = 0.35f + 0.65f * occ;
  switch (h.m) {
    case METAL: { V f0 = h.col * 0.9f + V{0.04f, 0.04f, 0.05f}; V F = f0 + (V{1, 1, 1} - f0) * (fr * 0.55f); return env(r, 0.22f) * F * (1.25f * rocc) + h.col * diffl * 0.38f; }
    case CHROME: { V f0 = h.col * 0.9f + V{0.08f, 0.08f, 0.09f}; V F = f0 + (V{1, 1, 1} - f0) * fr; return env(r, 0.04f) * F * rocc; }
    case SATIN: return h.col * diffl * 0.85f + env(r, 0.5f) * (0.07f + 0.5f * fr) * rocc * (h.col + V{0.25f, 0.25f, 0.28f});
    case MATTE: return h.col * diffl + env(r, 0.9f) * (0.018f + 0.22f * fr) * rocc;
    case KEY: return h.col * diffl + env(r, 0.55f) * (0.035f + 0.3f * fr) * rocc;
    case GLASS: return h.col * diffl + env(r, 0.02f) * (0.045f + 0.9f * fr) * rocc;
    case LENS: { float k = powf(clampf(dot(r, norm({-0.4f, 0.5f, 0.75f})), 0, 1), 24); return V{0.004f, 0.003f, 0.012f} + V{0.35f, 0.18f, 0.8f} * k + env(r, 0.03f) * (0.05f + fr); }
    case SCREEN: return wallpaper(h.u, h.v, h.col) * 0.95f + env(r, 0.01f) * (0.012f + 0.5f * fr);
    case FACE: return watchFace(h.u, h.v) + env(r, 0.01f) * (0.012f + 0.5f * fr);
  }
  return {0, 0, 0};
}

static float aces(float x) { x *= 1.02f; float y = (x * (2.51f * x + 0.03f)) / (x * (2.43f * x + 0.59f) + 0.14f); return powf(clampf(y, 0, 1), 1 / 2.2f); }

int main(int argc, char **argv) {
  if (argc < 5) { fprintf(stderr, "usage: render model variant size out.pam\n"); return 1; }
  gModel = atoi(argv[1]); gVar = atoi(argv[2]);
  int N = atoi(argv[3]);
  const int SS = 2;
  // per-model framing: camera elevation, view half-height, vertical target
  float elev[10] = {0.10f, 0.40f, 0.16f, 0.10f, 0.10f, 0.74f, 0.30f, 0.28f, 0.20f, 0.30f};
  float half[10] = {1.28f, 1.47f, 1.33f, 1.07f, 1.32f, 1.05f, 1.52f, 1.12f, 1.00f, 1.20f};
  float ty[10] = {0.0f, 0.02f, -0.02f, 0.0f, 0.0f, -0.05f, 0.0f, -0.02f, 0.02f, 0.0f};
  V target = {0, ty[gModel], 0};
  float dist = 9.f, e = elev[gModel];
  V ro = target + V{0, sinf(e) * dist, cosf(e) * dist};
  V f = norm(target - ro), rt = norm(cross(f, {0, 1, 0})), up = cross(rt, f);
  std::vector<unsigned char> img(N * N * 4);
  auto work = [&](int start, int step) {
    for (int y = start; y < N; y += step)
      for (int x = 0; x < N; x++) {
        V acc{0, 0, 0}; int hits = 0;
        for (int sy = 0; sy < SS; sy++)
          for (int sx = 0; sx < SS; sx++) {
            float px = ((x + (sx + 0.5f) / SS) / N * 2 - 1) * half[gModel];
            float py = (1 - (y + (sy + 0.5f) / SS) / N * 2) * half[gModel];
            V rd = norm(f * dist + rt * px + up * py);
            float t = 5.5f;
            for (int i = 0; i < 220 && t < 13.f; i++) {
              V p = ro + rd * t;
              H h = scene(p);
              if (h.d < 0.00045f * 1.0f) {
                V c = shade(h, p, rd);
                acc = acc + V{aces(c.x), aces(c.y), aces(c.z)};
                hits++;
                break;
              }
              t += h.d * 0.72f;
            }
          }
        unsigned char *o = &img[(y * N + x) * 4];
        if (hits) {
          o[0] = (unsigned char)(clampf(acc.x / hits, 0, 1) * 255);
          o[1] = (unsigned char)(clampf(acc.y / hits, 0, 1) * 255);
          o[2] = (unsigned char)(clampf(acc.z / hits, 0, 1) * 255);
          o[3] = (unsigned char)(255 * hits / (SS * SS));
        }
      }
  };
  unsigned T = std::max(1u, std::thread::hardware_concurrency());
  std::vector<std::thread> th;
  for (unsigned i = 0; i < T; i++) th.emplace_back(work, i, T);
  for (auto &t : th) t.join();
  FILE *fp = fopen(argv[4], "wb");
  fprintf(fp, "P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n", N, N);
  fwrite(img.data(), 1, img.size(), fp);
  fclose(fp);
}

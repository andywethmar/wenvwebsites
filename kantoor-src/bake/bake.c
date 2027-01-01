// Step 2 of the light bake: follow the light through the building (path tracing on the processor).
// Build: gcc -O3 -march=native -ffast-math -pthread bake.c -o bake -lm     Run: ./bake scene.bin <open|dicht> <rays per point> <rays per floor spot> <out prefix>
// Two houses: 'open' is the overview (roof off, walls cut), 'dicht' is the walk (walls and ceilings in place).
// Three lights, kept apart so the page can mix them with the hour and the weather: the sky, the sun's second-hand light (after its first bounce; the first is drawn live), the lamps.
// Output, all floats: <prefix>.vol  = NY*NZ*NX points x 3 lights x 4 numbers (mean, x, y, z) x rgb, plus one flag; light on a face with normal n = mean + xyz . n
//                     <prefix>.vloer = FZ*FX spots x 3 lights x rgb for the floor;  <prefix>.grond = GZ*GX spots: how much sky the ground outside sees
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <time.h>
typedef struct { float x, y, z; } V;
static inline V v3(float x, float y, float z) { V v = {x, y, z}; return v; }
static inline V add(V a, V b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v3(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v3(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { float l = sqrtf(dot(a, a)); return l > 0 ? mul(a, 1 / l) : a; }
#define PI 3.14159265f
enum { NX = 99, NY = 9, NZ = 114, FX = 490, FZ = 568, GX = 440, GZ = 320 };
static const float X0 = -14.7f, Z0 = -24.1f, Y0 = .08f, DX = .3f, DY = .33f, DZ = .3f, FS = .06f, GS = .15f, GX0 = -32.f, GZ0 = -25.f, GY = -.3f;

typedef struct { V a, e1, e2, n; } Tri;
typedef struct { V alb, em; float alpha; } Mat;
static Tri *T; static Mat *M; static int NT;
typedef struct { float p[3], i, dist, decay, street; V col; float jit; } Lamp;
static Lamp L[64]; static int NL;
typedef struct { float lo[3]; int l; float hi[3]; int n; } Node; // n > 0: leaf with first l; otherwise children l and l+1
static Node *N; static int NN; static int *ord; static float (*cen)[3], (*tlo)[3], (*thi)[3];

static void build(int id, int b, int e) {
  Node *nd = &N[id]; float lo[3] = {1e9, 1e9, 1e9}, hi[3] = {-1e9, -1e9, -1e9}, cl[3] = {1e9, 1e9, 1e9}, ch[3] = {-1e9, -1e9, -1e9};
  for (int i = b; i < e; i++) { int t = ord[i]; for (int k = 0; k < 3; k++) { if (tlo[t][k] < lo[k]) lo[k] = tlo[t][k]; if (thi[t][k] > hi[k]) hi[k] = thi[t][k]; if (cen[t][k] < cl[k]) cl[k] = cen[t][k]; if (cen[t][k] > ch[k]) ch[k] = cen[t][k]; } }
  memcpy(nd->lo, lo, 12); memcpy(nd->hi, hi, 12); int cnt = e - b; if (cnt <= 3) { nd->l = b; nd->n = cnt; return; }
  int bax = -1, bs = 0; float best = 1e30f; enum { B = 16 };
  for (int k = 0; k < 3; k++) { float w = ch[k] - cl[k]; if (w < 1e-6f) continue; int c[B] = {0}; float bl[B][3], bh[B][3]; for (int q = 0; q < B; q++) for (int j = 0; j < 3; j++) { bl[q][j] = 1e9; bh[q][j] = -1e9; }
    for (int i = b; i < e; i++) { int t = ord[i], q = (int)((cen[t][k] - cl[k]) / w * B); if (q >= B) q = B - 1; if (q < 0) q = 0; c[q]++; for (int j = 0; j < 3; j++) { if (tlo[t][j] < bl[q][j]) bl[q][j] = tlo[t][j]; if (thi[t][j] > bh[q][j]) bh[q][j] = thi[t][j]; } }
    float ra[B]; int rc[B]; { float l[3] = {1e9, 1e9, 1e9}, h[3] = {-1e9, -1e9, -1e9}; int n = 0; for (int q = B - 1; q > 0; q--) { n += c[q]; for (int j = 0; j < 3; j++) { if (bl[q][j] < l[j]) l[j] = bl[q][j]; if (bh[q][j] > h[j]) h[j] = bh[q][j]; } float x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2]; ra[q] = n ? x * y + y * z + z * x : 0; rc[q] = n; } }
    float l[3] = {1e9, 1e9, 1e9}, h[3] = {-1e9, -1e9, -1e9}; int n = 0; for (int q = 0; q < B - 1; q++) { n += c[q]; for (int j = 0; j < 3; j++) { if (bl[q][j] < l[j]) l[j] = bl[q][j]; if (bh[q][j] > h[j]) h[j] = bh[q][j]; } if (!n || !rc[q + 1]) continue; float x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2], s = n * (x * y + y * z + z * x) + rc[q + 1] * ra[q + 1]; if (s < best) { best = s; bax = k; bs = q; } } }
  int m; if (bax < 0) m = (b + e) / 2; else { float w = ch[bax] - cl[bax]; int i = b, j = e - 1; while (i <= j) { int q = (int)((cen[ord[i]][bax] - cl[bax]) / w * B); if (q >= B) q = B - 1; if (q <= bs) i++; else { int t = ord[i]; ord[i] = ord[j]; ord[j] = t; j--; } } m = i; if (m == b || m == e) m = (b + e) / 2; }
  int c = NN; NN += 2; nd->l = c; nd->n = 0; build(c, b, m); build(c + 1, m, e); }

static inline float slab(const Node *n, const float *o, const float *iv, float tm) { float a = 0, b = tm; for (int k = 0; k < 3; k++) { float t0 = (n->lo[k] - o[k]) * iv[k], t1 = (n->hi[k] - o[k]) * iv[k]; float mn = t0 < t1 ? t0 : t1, mx = t0 < t1 ? t1 : t0; if (mn > a) a = mn; if (mx < b) b = mx; } return a <= b ? a : 1e30f; }
static inline int hitTri(const Tri *t, V o, V d, float tmin, float *tm) { V p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-12f) return 0; float inv = 1 / det; V s = sub(o, t->a); float u = dot(s, p) * inv; if (u < 0 || u > 1) return 0; V q = cross(s, t->e1); float v = dot(d, q) * inv; if (v < 0 || u + v > 1) return 0; float h = dot(t->e2, q) * inv; if (h > tmin && h < *tm) { *tm = h; return 1; } return 0; }
static __thread long RAYS;
static int trace(V o, V d, float tmin, float *tm) { RAYS++; float oo[3] = {o.x, o.y, o.z}, iv[3] = {1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)}; int st[64], sp = 0, id = 0, hit = -1;
  if (slab(&N[0], oo, iv, *tm) > 1e29f) return -1;
  for (;;) { const Node *n = &N[id]; if (n->n) { for (int i = n->l; i < n->l + n->n; i++) if (hitTri(&T[i], o, d, tmin, tm)) hit = i; }
    else { float a = slab(&N[n->l], oo, iv, *tm), b = slab(&N[n->l + 1], oo, iv, *tm); int ca = n->l, cb = n->l + 1; if (b < a) { float t = a; a = b; b = t; ca = n->l + 1; cb = n->l; } if (a < 1e29f) { if (b < 1e29f) st[sp++] = cb; id = ca; continue; } }
    if (!sp) return hit; id = st[--sp]; } }
// how much gets through between two points (glass takes a little, anything solid all)
static float through(V o, V d, float dist) { float k = 1, base = 0; for (int g = 0; g < 12; g++) { float tm = dist - base; int h = trace(add(o, mul(d, base)), d, 1e-4f, &tm); if (h < 0) return k; float a = M[h].alpha; if (a > .97f) return 0; k *= 1 - a; if (k < .02f) return 0; base += tm + 1e-3f; if (base >= dist) return k; } return 0; }

typedef struct { uint64_t s; } Rng;
static inline float rf(Rng *r) { r->s = r->s * 6364136223846793005ull + 1442695040888963407ull; uint32_t x = (uint32_t)(((r->s >> 18u) ^ r->s) >> 27u), ro = (uint32_t)(r->s >> 59u); x = (x >> ro) | (x << ((-ro) & 31)); return (x >> 8) * (1.f / 16777216.f); }
static inline void basis(V n, V *a, V *b) { float s = n.z >= 0 ? 1 : -1, q = -1 / (s + n.z), r = n.x * n.y * q; *a = v3(1 + s * n.x * n.x * q, s * r, -s * n.x); *b = v3(r, s + n.y * n.y * q, -n.y); }
static inline V cosdir(V n, float u, float v) { V a, b; basis(n, &a, &b); float r = sqrtf(u), p = 2 * PI * v, z = sqrtf(1 - u > 0 ? 1 - u : 0); return norm(add(add(mul(a, r * cosf(p)), mul(b, r * sinf(p))), mul(n, z))); }
static inline V sky(V d) { return d.y > 0 ? v3(1, 1, 1) : v3(.16f, .17f, .13f); } // below the horizon: lawn and water

typedef struct { V l[3]; } Lit; // sky, sun after a bounce, lamps
static const float ESUN = 3.14159265f; // the sun on a face turned to it, as much as the whole open sky gives lying ground
// light straight from the lamps on a point; dir gets the direction. One random lamp, weighed by what it could give there
static float lampW[64];
static int pickLamp(V p, V n, int hasN, Rng *r, V *dir, float *dist, float *E, V *col) { float w[64], sum = 0; for (int i = 0; i < NL; i++) { V d = sub(v3(L[i].p[0], L[i].p[1], L[i].p[2]), p); float l2 = dot(d, d), l = sqrtf(l2); w[i] = 0; if (l > L[i].dist) continue; if (hasN && dot(d, n) < -L[i].jit * .7f) continue; float q = l / L[i].dist, k = 1 - q * q * q * q; w[i] = L[i].i * k * k / powf(l < .25f ? .25f : l, L[i].decay); sum += w[i]; }
  if (sum <= 0) return 0; float u = rf(r) * sum; int i = 0; for (; i < NL - 1; i++) { u -= w[i]; if (u <= 0 && w[i] > 0) break; } if (w[i] <= 0) return 0; float pr = w[i] / sum;
  V q = v3(L[i].p[0] + (rf(r) - .5f) * L[i].jit, L[i].p[1] + (L[i].jit > .5f ? .02f : (rf(r) - .5f) * L[i].jit), L[i].p[2] + (rf(r) - .5f) * L[i].jit); V d = sub(q, p); float l = sqrtf(dot(d, d)); if (l < 1e-3f || l > L[i].dist) return 0; *dir = mul(d, 1 / l); *dist = l; float k = l / L[i].dist; k = 1 - k * k * k * k; *E = L[i].i * k * k / powf(l < .25f ? .25f : l, L[i].decay) / pr;
  // the general lights are panels in the ceiling: most of their light goes down
  if (L[i].jit > .5f) { float c = dir->y; *E *= c > 0 ? .35f + .9f * c : .22f; } *col = L[i].col; return 1; }
static inline V sunDir(Rng *r) { float az = 1.9f + rf(r) * 2.5f, el = (18 + rf(r) * 22) * PI / 180; return v3(sinf(az) * cosf(el), sinf(el), -cosf(az) * cosf(el)); }

// what comes back along one ray; *back is set when the first thing it meets is seen from behind (the point lies inside something)
static Lit path(V o, V d, float tmin, Rng *r, int *back, float *first) { Lit out; memset(&out, 0, sizeof out); V th = v3(1, 1, 1); int depth = 0, pass = 0; if (back) *back = 0; if (first) *first = 1e9f;
  while (depth < 5) { float tm = 200; int h = trace(o, d, tmin, &tm); tmin = 1e-3f; if (h < 0) { out.l[0] = add(out.l[0], had(th, sky(d))); break; }
    const Mat *m = &M[h]; if (m->alpha < .97f && rf(r) > m->alpha) { o = add(o, mul(d, tm)); if (++pass > 14) break; continue; }
    V n = T[h].n; float c = dot(n, d); if (depth == 0) { if (first) *first = tm; if (c > 0 && back) *back = 1; } if (c > 0) n = mul(n, -1);
    V e = m->em; float em = e.x > e.y ? (e.x > e.z ? e.x : e.z) : (e.y > e.z ? e.y : e.z); if (em > 0) { if (em > 1.5f) e = mul(e, 1.5f / em); out.l[2] = add(out.l[2], had(th, e)); }
    V p = add(add(o, mul(d, tm)), mul(n, 2e-3f)); V f = mul(had(th, m->alb), 1 / PI);
    { V s = sunDir(r); float cs = dot(n, s); if (cs > 0) { float k = through(p, s, 120); if (k > 0) out.l[1] = add(out.l[1], mul(f, cs * k * ESUN)); } }
    { V dl, col; float dist, E; if (pickLamp(p, n, 1, r, &dl, &dist, &E, &col)) { float cs = dot(n, dl); if (cs > 0) { float k = through(p, dl, dist - .02f); if (k > 0) { float v = E * cs * k; if (v > 12) v = 12; out.l[2] = add(out.l[2], mul(had(f, col), v)); } } } }
    th = had(th, m->alb); float q = th.x > th.y ? (th.x > th.z ? th.x : th.z) : (th.y > th.z ? th.y : th.z); if (depth >= 1) { float k = q < .9f ? q : .9f; if (k < .05f || rf(r) > k) break; th = mul(th, 1 / k); }
    o = p; d = cosdir(n, rf(r), rf(r)); depth++; }
  return out; }

static int RP, RF; static float *vol, *flo, *gro; static int nextJob, jobs, phase; static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER; static long total;
// is this point in the open? 26 looks around: mostly backs of things means it lies inside one, a front very close means it touches one
static int openAt(V p) { int bk = 0; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { if (!a && !b && !c) continue; V d = norm(v3(a + .013f, b + .007f, c - .011f)); float tm = 60; int h = trace(p, d, 1e-5f, &tm); if (h < 0) continue; if (dot(T[h].n, d) > 0) { if (M[h].alpha > .97f) bk++; } else if (tm < .03f) return 0; } return bk <= 5; }
// a point inside a desk top or a wall looks from just outside it: above it when that is near (tops are seen most; under the ceiling: below it), otherwise from all free sides together
static int spots(V p, V *o) { if (openAt(p)) { o[0] = p; return 1; } float up = p.y > 1.9f ? -1 : 1; for (int k = 1; k <= 3; k++) { float d = k * .08f; V u = add(p, v3(0, d * up, 0)); if (openAt(u)) { o[0] = u; return 1; } int n = 0; static const float DR[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}}; for (int j = 0; j < 4; j++) { V q = add(p, v3(DR[j][0] * d, 0, DR[j][1] * d)); if (openAt(q)) o[n++] = q; } if (n) return n; } V q = add(p, v3(0, -.12f * up, 0)); if (openAt(q)) { o[0] = q; return 1; } return 0; }
static void probe(int i) { int x = i % NX, z = (i / NX) % NZ, y = i / (NX * NZ); V p0 = v3(X0 + x * DX, Y0 + y * DY, Z0 + z * DZ), ps[4]; float *o = vol + (long)i * 37; memset(o, 0, 37 * 4); int np = spots(p0, ps); if (!np) return;
  Rng r = {(uint64_t)i * 7919 + 17}; rf(&r); double a[36] = {0}; int good = 0; float rot = rf(&r);
  for (int s = 0; s < RP; s++) { V p = ps[s % np]; float u = (s + rf(&r)) / RP, c = 1 - 2 * u, sn = sqrtf(1 - c * c > 0 ? 1 - c * c : 0), ph = 2 * PI * fmodf(s * .61803399f + rot, 1); V d = v3(sn * cosf(ph), c, sn * sinf(ph)); int b; float f; Lit l = path(p, d, 1e-4f, &r, &b, &f); if (b && f < .25f) continue; good++;
    for (int k = 0; k < 3; k++) { float w[4] = {1, 2 * d.x, 2 * d.y, 2 * d.z}; for (int j = 0; j < 4; j++) { a[k * 12 + j * 3] += l.l[k].x * w[j]; a[k * 12 + j * 3 + 1] += l.l[k].y * w[j]; a[k * 12 + j * 3 + 2] += l.l[k].z * w[j]; } } }
  int nd = RP / 2; double dl[12] = {0}; for (int s = 0; s < nd; s++) { V p = ps[s % np], d, col; float dist, E; if (!pickLamp(p, v3(0, 1, 0), 0, &r, &d, &dist, &E, &col)) continue; float k = through(p, d, dist - .02f); if (k <= 0) continue; float v = E * k / (4 * PI); if (v > 3) v = 3; float w[4] = {1, 2 * d.x, 2 * d.y, 2 * d.z}; for (int j = 0; j < 4; j++) { dl[j * 3] += col.x * v * w[j]; dl[j * 3 + 1] += col.y * v * w[j]; dl[j * 3 + 2] += col.z * v * w[j]; } }
  for (int j = 0; j < 36; j++) o[j] = good ? a[j] / good : 0; for (int j = 0; j < 12; j++) o[24 + j] += dl[j] / nd; o[36] = good > RP * .4f ? 1 : 0; }
static void spot(int i) { int x = i % FX, z = i / FX; float *o = flo + (long)i * 9; Rng r = {(uint64_t)i * 104729 + 91}; rf(&r); double a[9] = {0}; int good = 0;
  for (int s = 0; s < RF; s++) { V p = v3(X0 + (x + rf(&r)) * FS, .045f, Z0 + (z + rf(&r)) * FS); V d = cosdir(v3(0, 1, 0), (s + rf(&r)) / RF, fmodf(s * .61803399f + rf(&r) * .02f, 1)); int b; Lit l = path(p, d, 1e-4f, &r, &b, 0); if (b) continue; good++;
    V dl, col; float dist, E; if (pickLamp(p, v3(0, 1, 0), 1, &r, &dl, &dist, &E, &col) && dl.y > 0) { float k = through(p, dl, dist - .02f); if (k > 0) { float v = E * dl.y * k / PI; if (v > 6) v = 6; l.l[2] = add(l.l[2], mul(col, v)); } }
    for (int k = 0; k < 3; k++) { a[k * 3] += l.l[k].x; a[k * 3 + 1] += l.l[k].y; a[k * 3 + 2] += l.l[k].z; } }
  for (int j = 0; j < 9; j++) o[j] = good > RF / 5 ? a[j] / good : -1; }
static void ground(int i) { int x = i % GX, z = i / GX; Rng r = {(uint64_t)i * 31337 + 7}; rf(&r); float a = 0; int g = 0, n = RF / 3; for (int s = 0; s < n; s++) { V p = v3(GX0 + (x + rf(&r)) * GS, GY + .07f, GZ0 + (z + rf(&r)) * GS), d = cosdir(v3(0, 1, 0), (s + rf(&r)) / n, fmodf(s * .61803399f + rf(&r) * .02f, 1)); float tm = 60; int h = trace(p, d, 1e-4f, &tm); if (h >= 0 && dot(T[h].n, d) > 0 && M[h].alpha > .97f && tm < .6f) continue; g++; if (h < 0) a += 1; else if (M[h].alpha < .97f) a += .8f; else a += .22f * (M[h].alb.y + .3f); }
  gro[i] = g > n / 4 ? a / g : -1; }
static void *work(void *_) { for (;;) { pthread_mutex_lock(&mu); int a = nextJob; nextJob += 64; pthread_mutex_unlock(&mu); if (a >= jobs) break; for (int i = a; i < a + 64 && i < jobs; i++) phase == 0 ? probe(i) : phase == 1 ? spot(i) : ground(i); } pthread_mutex_lock(&mu); total += RAYS; RAYS = 0; pthread_mutex_unlock(&mu); return 0; }
static void run(int ph, int n, const char *nm) { struct timespec a, b; clock_gettime(CLOCK_MONOTONIC, &a); phase = ph; jobs = n; nextJob = 0; total = 0; pthread_t t[8]; int c = 2; const char *e = getenv("DRADEN"); if (e) c = atoi(e); for (int i = 0; i < c; i++) pthread_create(&t[i], 0, work, 0); for (int i = 0; i < c; i++) pthread_join(t[i], 0); clock_gettime(CLOCK_MONOTONIC, &b); double s = (b.tv_sec - a.tv_sec) + (b.tv_nsec - a.tv_nsec) * 1e-9; fprintf(stderr, "%s: %d punten, %.0f s, %.1f miljoen stralen per seconde\n", nm, n, s, total / s / 1e6); }
static void save(const char *pre, const char *ext, float *d, long n) { char f[512]; snprintf(f, 512, "%s.%s", pre, ext); FILE *o = fopen(f, "wb"); fwrite(d, 4, n, o); fclose(o); }
int main(int c, char **v) { if (c < 6) return 1; FILE *f = fopen(v[1], "rb"); int nt, nl; if (fread(&nt, 4, 1, f) != 1 || fread(&nl, 4, 1, f) != 1) return 1; float *P = malloc(nt * 36l), *A = malloc(nt * 12l), *E = malloc(nt * 12l), *F = malloc(nt * 8l); if (fread(P, 36, nt, f) != nt || fread(A, 12, nt, f) != nt || fread(E, 12, nt, f) != nt || fread(F, 8, nt, f) != nt) return 1;
  int open = !strcmp(v[2], "open"); RP = atoi(v[3]); RF = atoi(v[4]);
  Tri *t0 = malloc(nt * sizeof(Tri)); Mat *m0 = malloc(nt * sizeof(Mat)); cen = malloc(nt * 12l); tlo = malloc(nt * 12l); thi = malloc(nt * 12l); ord = malloc(nt * 4l); NT = 0;
  for (int i = 0; i < nt; i++) { int b = (int)F[i * 2 + 1]; if (open ? !(b == 0 || b == 3) : b == 3) continue; float *p = P + i * 9l; float cx = (p[0] + p[3] + p[6]) / 3, cz = (p[2] + p[5] + p[8]) / 3; if (cx < -60 || cx > 60 || cz < -60 || cz > 50) { float w = 0; for (int k = 0; k < 9; k++) w = fmaxf(w, fabsf(p[k] - p[k % 3])); if (w < 20) continue; }
    Tri t; t.a = v3(p[0], p[1], p[2]); t.e1 = v3(p[3] - p[0], p[4] - p[1], p[5] - p[2]); t.e2 = v3(p[6] - p[0], p[7] - p[1], p[8] - p[2]); V n = cross(t.e1, t.e2); if (dot(n, n) < 1e-16f) continue; t.n = norm(n); Mat m; m.alb = v3(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]); m.em = mul(v3(E[i * 3], E[i * 3 + 1], E[i * 3 + 2]), 1 / 2.4f); m.alpha = F[i * 2]; if (m.alpha < .05f) continue;
    for (int k = 0; k < 3; k++) { tlo[NT][k] = fminf(p[k], fminf(p[3 + k], p[6 + k])); thi[NT][k] = fmaxf(p[k], fmaxf(p[3 + k], p[6 + k])); cen[NT][k] = (tlo[NT][k] + thi[NT][k]) * .5f; } t0[NT] = t; m0[NT] = m; ord[NT] = NT; NT++; }
  for (int i = 0; i < nl; i++) { float q[10]; if (fread(q, 4, 10, f) != 10) return 1; if (q[6] || q[2] > 9.5f || q[0] < -15) continue; /* street, entrance and terrace stay live */ Lamp *l = &L[NL++]; l->p[0] = q[0]; l->p[1] = q[1]; l->p[2] = q[2]; l->i = q[3]; l->dist = q[4]; l->decay = q[5]; l->col = v3(q[7], q[8], q[9]); l->jit = q[1] > 2.35f ? 1.1f : .12f; }
  N = malloc((2l * NT + 2) * sizeof(Node)); NN = 1; build(0, 0, NT); T = malloc(NT * sizeof(Tri)); M = malloc(NT * sizeof(Mat)); for (int i = 0; i < NT; i++) { T[i] = t0[ord[i]]; M[i] = m0[ord[i]]; }
  fprintf(stderr, "%s: %d driehoeken, %d knopen, %d lampen\n", v[2], NT, NN, NL);
  vol = malloc((long)NX * NY * NZ * 37 * 4); flo = malloc((long)FX * FZ * 36); gro = malloc((long)GX * GZ * 4);
  run(0, NX * NY * NZ, "ruimte"); save(v[5], "vol", vol, (long)NX * NY * NZ * 37); run(1, FX * FZ, "vloer"); save(v[5], "vloer", flo, (long)FX * FZ * 9); if (open) { run(2, GX * GZ, "grond"); save(v[5], "grond", gro, (long)GX * GZ); } return 0; }

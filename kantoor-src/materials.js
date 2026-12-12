// Named materials of the office. Textured surfaces get their own material; plain colours go through k.R (vertex colours).
import * as THREE from 'three';
import * as TX from './textures.js';
import { stone, WARM, DARK, drawTiles, drawCabochon } from './stone.js';
import { drawHerring, drawChevron, drawVersailles, drawLotus, OAK, SMOKED, HONEY, WALNUT, WALNUTR } from './wood.js';

export function makeMaterials(k) {
  const { std, R } = k;
  // parquet: painted once on a canvas that repeats (wood.js); size is how many metres one repeat covers
  const parquet = (key, fn, size) => { const t = TX.draw(1024, 1024, (c, W) => fn(c, W)); return std(key, { color: '#ffffff', roughness: .36, envMapIntensity: 1.2 }, { map: t, size }); };
  const tiles = k.ctex(1024, 1024, drawTiles); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; // marble floor slabs, repeating every 2.4 m
  const M = {
    // floors
    oak: std('oak', { color: '#ffffff', roughness: .38, envMapIntensity: 1.2 }, TX.herringboneFlat(['#dcab6c', '#d09d5f', '#e3b67b', '#c99559', '#d6a466'], '#8a5a32', 1.6)),
    walnut: std('walnut', { color: '#ffffff', roughness: .32, envMapIntensity: 1.2 }, TX.herringboneFlat(['#8f5a36', '#7d4c2d', '#9a6540', '#724328'], '#3e2414', 1.6)),
    carpet: std('carpet', { color: '#ffffff', roughness: .96 }, TX.patternCarpet('#7a241a', '#93361f', '#641c13', 2.6)),
    carpetG: std('carpetG', { color: '#ffffff', roughness: 1, ns: .5 }, TX.carpet('#2d3550', 2)),
    carpetM: std('carpetM', { color: '#ffffff', roughness: 1, ns: .5 }, TX.carpet('#46584f', 2)),
    terrazzo: std('terrazzo', { color: '#ffffff', roughness: .2, envMapIntensity: 1.3 }, TX.checker('#efe8da', '#c9b79b', 1.1)),
    tileW: std('tileW', { color: '#ffffff', roughness: .25 }, TX.tiles('#eceae6', '#b8b4ad', .6, 4)),
    tileK: std('tileK', { color: '#ffffff', roughness: .2 }, TX.tiles('#f2efe8', '#cfc8bc', .3, 4)),
    tileD: std('tileD', { color: '#ffffff', roughness: .3 }, TX.tiles('#3d4a52', '#2a3238', .6, 4)),
    raised: std('raised', { color: '#ffffff', roughness: .6 }, TX.tiles('#8b9096', '#5d6166', 1.2, 2)),
    concrete: std('concrete', { color: '#ffffff', roughness: .55 }, TX.concrete(3)),
    concreteP: std('concreteP', { color: '#d9d4ca', roughness: .28, envMapIntensity: 1.1 }, TX.concrete(3)),
    deck: std('deck', { color: '#ffffff', roughness: .8 }, TX.planks(['#8c6a4a', '#7d5d3f', '#977356'], '40,25,10', 2.2)),
    // wood for furniture
    oakTop: std('oakTop', { color: '#ffffff', roughness: .45 }, TX.woodPanel('#cfa576', '90,55,25', 1.6)),
    walnutTop: std('walnutTop', { color: '#ffffff', roughness: .35 }, TX.woodPanel('#6a442b', '30,15,5', 1.6)),
    slat: std('slat', { color: '#ffffff', roughness: .5 }, TX.woodPanel('#9a6a44', '50,28,10', 1.2)),
    ply: std('ply', { color: '#ffffff', roughness: .55 }, TX.woodPanel('#e0c49a', '120,80,40', 1.4)),
    // textiles
    rug: std('rug', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#b08a5a', 1)),
    rugR: std('rugR', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#7c3a2e', 1)),
    rugB: std('rugB', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#33475e', 1)),
    rugG: std('rugG', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#5d6b52', 1)),
    rugK: std('rugK', { color: '#ffffff', roughness: 1, ns: .8 }, TX.felt('#d8d0c0', 1)),
    teal: std('teal', { color: '#ffffff', roughness: 1, ns: .5 }, TX.felt('#30483f', .5)),
    fabricG: std('fabG', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#5b6670', .3)),
    fabricB: std('fabB', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#2e3a4d', .3)),
    fabricR: std('fabR', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#8c3b2f', .3)),
    fabricS: std('fabS', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#c9bba4', .3)),
    fabricO: std('fabO', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#b9683a', .3)),
    fabricT: std('fabT', { color: '#ffffff', roughness: 1, ns: .8 }, TX.fabric('#356a66', .3)),
    feltG: std('feltG', { color: '#ffffff', roughness: 1, ns: .6 }, TX.felt('#7d6452', .6)),
    feltB: std('feltB', { color: '#ffffff', roughness: 1, ns: .6 }, TX.felt('#c2b093', .6)),
    feltPool: std('feltPool', { color: '#ffffff', roughness: 1, ns: .4 }, TX.felt('#1a5540', .6)),
    leather: std('leather', { color: '#ffffff', roughness: .55, ns: .5 }, TX.leather('#6a3a26', .35)),
    leatherK: std('leatherK', { color: '#ffffff', roughness: .5, ns: .5 }, TX.leather('#26221f', .35)),
    leatherC: std('leatherC', { color: '#ffffff', roughness: .55, ns: .5 }, TX.leather('#a8703f', .35)),
    // walls
    plaster: std('plaster', { color: '#eadcc3', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterT: std('plasterT', { color: '#d9b88d', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterW: std('plasterW', { color: '#7c2521', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterG: std('plasterG', { color: '#2f4a43', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterD: std('plasterD', { color: '#2f3238', roughness: .9, ns: .4 }, TX.plaster('#ffffff', 2.5)),
    plasterB: std('plasterB', { color: '#cfd8dc', roughness: .9, ns: .4 }, TX.plaster('#ffffff', 2.5)),
    plasterN: std('plasterN', { color: '#28384a', roughness: .9, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterK: std('plasterK', { color: '#2a2927', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    plasterS: std('plasterS', { color: '#c9b79b', roughness: .92, ns: .3 }, TX.plaster('#ffffff', 2.5)),
    brick: std('brick', { color: '#ffffff', roughness: .9, ns: .8 }, TX.brick(1.4)),
    // outside
    klinker: std('klinker', { color: '#ffffff', roughness: .85, ns: .8 }, TX.klinkers(1.4)),
    asphalt: std('asphalt', { color: '#ffffff', roughness: .9, ns: .2 }, TX.asphalt(4)),
    grass: std('grass', { color: '#ffffff', roughness: 1 }, TX.grass(5)),
    lawn: std('lawn', { color: '#ffffff', roughness: 1, vertexColors: true }, TX.grass(5)),
    foliage: std('foliage', { color: '#ffffff', roughness: .95 }, { map: TX.foliageTex(), size: 1.2 }),
    water: std('water', { physical: true, color: '#1d3b48', roughness: .06, metalness: .1, envMapIntensity: 1.3, clearcoat: 1 }),
    // plain finishes (vertex colour tokens)
    wains: R('#efe4cd', .6), rail: R('#7a4a2c', .55), cream: R('#ece2c9', .55), blind: R('#efe7d6', .6), cap: R('#232427', .8),
    alu: R('#2b2d31', .35, .7), aluL: R('#b8bcc2', .3, .8), steel: R('#c4c8cc', .35, .9), black: R('#1c1d20', .45, .3), dark: R('#2b2d31', .6), chrome: R('#e6e8ea', .12, 1), brass: R('#c9a24a', .25, 1),
    whiteLac: R('#f3f2ef', .35), greyLac: R('#5a5f66', .4), ceramic: R('#f4f2ee', .15), soil: R('#3b2a1f', 1), paper: R('#f7f5ef', .9),
    wood: R('#a9744a', .6), woodD: R('#6a4229', .55), woodL: R('#d2a878', .6), woodK: R('#3a2619', .5),
    floorLotus: parquet('floorLotus', (c, N) => drawLotus(c, N, WALNUT), 1.15), floorVersailles: parquet('floorVers', (c, N) => drawVersailles(c, N, HONEY), 1.0), floorChevron: parquet('floorChev', (c, N) => drawChevron(c, N, SMOKED), 1.4),
    floorHerring: parquet('floorHerr', (c, N) => drawHerring(c, N, OAK, 5), 1.0), floorHerringW: parquet('floorHerrW', (c, N) => drawHerring(c, N, WALNUTR, 5), 1.0),
    marbleLobby: std('marbleLobby', { color: '#ffffff', roughness: .36 }, { map: TX.draw(1024, 1024, (c, W, H) => drawCabochon(c, W, H ?? W)), size: 1.6 }),
    marbleFloor: std('marbleFloor', { color: '#ffffff', roughness: .4 }, { map: tiles, size: 2.4 }),
    // warm marble, painted once and shared: a lying slab, a standing slab and a square one for round tops
    marbleW: k.ctexMat(1024, 512, (c, W, H) => stone(c, W, H, ...WARM), 0, .3), marbleWT: k.ctexMat(512, 1024, (c, W, H) => stone(c, W, H, ...WARM), 0, .3), marbleWS: k.ctexMat(512, 512, (c, W, H) => stone(c, W, H, ...WARM), 0, .3),
    marbleDT: k.ctexMat(512, 1024, (c, W, H) => stone(c, W, H, ...DARK), 0, .28), // dark marble, standing slab
    // glass and light
    glass: std('glass', { physical: true, color: '#cfe3ea', roughness: .04, metalness: 0, transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 1.4, emissive: '#ffd59a', emissiveIntensity: 0 }),
    glassP: std('glassP', { physical: true, color: '#e6f1f4', roughness: .06, transparent: true, opacity: .1, depthWrite: false, envMapIntensity: 1.2 }),
    glassT: std('glassT', { physical: true, color: '#dff3ff', roughness: .05, transparent: true, opacity: .38, depthWrite: false }),
    frost: std('frost', { color: '#ffffff', roughness: .9, transparent: true, opacity: .55, depthWrite: false }),
    mirror: std('mirror', { color: '#dfe7ea', roughness: .02, metalness: 1 }),
    bulb: std('bulb', { color: '#fff4dc', emissive: '#ffe1b0', emissiveIntensity: 2, roughness: .4 }),
    panel: std('panel', { color: '#ffffff', emissive: '#fff6e6', emissiveIntensity: 1.2, roughness: .6 }),
    shade: std('shade', { color: '#f3e3c3', roughness: .9, emissive: '#ffcf8a', emissiveIntensity: .35, side: THREE.DoubleSide }),
    screenOff: std('screenOff', { color: '#0b0d10', roughness: .2, metalness: .3 }),
    ledG: std('ledG', { color: '#020', emissive: '#2bff88', emissiveIntensity: 3 }), ledB: std('ledB', { color: '#002', emissive: '#4cc9f0', emissiveIntensity: 3 }), ledR: std('ledR', { color: '#200', emissive: '#ff3b3b', emissiveIntensity: 3 }), ledW: std('ledW', { color: '#fff', emissive: '#ffffff', emissiveIntensity: 2.2 }),
  };
  return M;
}

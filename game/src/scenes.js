// scenes.js — the six stops of the night ferry, as pure data.
// A scene is { id, title, subtitle, backdrop, seed, palette, props, diffs }.
// Panel A draws props as listed. Panel B draws the same props with the
// active differences applied (see render.js). Tier 7/8/10 activates the
// first 7/8/10 diffs; inactive diffs are identical on both panels.
// Each diff: { id, propId, op, params, hit:{x,y,r}, hits:[hit,...], clue }
// where op is one of remove / add / recolor / move / scale / mirror /
// count / swap, and clue is the story fragment the find reveals. `hit` is
// the primary circle (hint quarter, particles); `hits` lists every circle
// a click may land in — a swap that recolours two distant props declares
// one tight circle per prop instead of one loose circle spanning both.
// Wren, the ferryman's daughter, crossed ahead of you and touched one
// thing at every stop.
'use strict';

function P(id, painter, x, y, scale, color, layer, extra) {
  var prop = { id: id, painter: painter, x: x, y: y, scale: scale, color: color, layer: layer || 2, rot: 0, shadow: false };
  if (extra) for (var k in extra) prop[k] = extra[k];
  return prop;
}
function D(id, propId, op, params, hx, hy, hr, clue, hit2) {
  var hit = { x: hx, y: hy, r: hr };
  var hits = [hit];
  if (hit2) hits.push({ x: hit2[0], y: hit2[1], r: hit2[2] });
  return { id: id, propId: propId, op: op, params: params || {}, hit: hit, hits: hits, clue: clue };
}

var SCENES = [
  // ---------------------------------------------------------- 1 · the pier
  // diffs: lantern recolor · flag gone · cat turned · extra crate ·
  // sign repainted · buoy drifted · umbrella appeared · bottle gone ·
  // barrel grown · gull changed colour
  {
    id: 'pier', title: 'Lantern Pier Market', subtitle: 'the ferry left four minutes ago',
    backdrop: 'harbor', seed: 1101, w: 580, h: 550,
    palette: { top: '#2b2350', mid: '#7a4460', bottom: '#e88a5c' },
    props: [
      P('boat-far', 'boat', 452, 318, 0.82, '#3f6d8e', 1),
      P('boat-near', 'boat', 82, 378, 0.9, '#b5533c', 1, { alt: '#2e8f86' }),
      P('buoy-1', 'buoy', 212, 362, 0.9, '#e85d75', 1),
      P('buoy-2', 'buoy', 512, 428, 0.7, '#ffb454', 1),
      P('stall-left', 'stall', 118, 428, 1.06, '#e85d75', 2, { shadow: true }),
      P('stall-mid', 'stall', 302, 420, 1.14, '#2e8f86', 2, { shadow: true }),
      P('stall-right', 'stall', 478, 432, 1.0, '#7a5fa8', 2, { shadow: true }),
      P('sign-ferry', 'sign', 282, 300, 1.0, '#2e8f86', 3, { text: 'NIGHT FERRY' }),
      P('lantern-a', 'lantern', 66, 196, 1.0, '#ff7a5c', 3),
      P('lantern-b', 'lantern', 196, 168, 1.1, '#ffb454', 3),
      P('lantern-c', 'lantern', 402, 172, 1.05, '#e85d75', 3),
      P('lantern-d', 'lantern', 522, 202, 0.95, '#9fd8b4', 3),
      P('flag-stall', 'flag', 352, 330, 0.9, '#ffb454', 3),
      P('crate-1', 'crate', 52, 516, 0.95, '#a9713f', 3, { shadow: true }),
      P('crate-2', 'crate', 196, 522, 0.85, '#8a5a3b', 3, { shadow: true }),
      P('crate-3', 'crate', 404, 518, 0.9, '#b57e46', 3, { shadow: true }),
      P('barrel-1', 'barrel', 128, 508, 0.95, '#7a4a2e', 3, { shadow: true }),
      P('barrel-2', 'barrel', 532, 512, 0.9, '#8a5a3b', 3, { shadow: true }),
      P('sack-1', 'sack', 258, 516, 0.9, '#c9a86a', 3, { shadow: true }),
      P('sack-2', 'sack', 462, 524, 0.8, '#a98a52', 3, { shadow: true }),
      P('rope-1', 'ropeCoil', 338, 524, 0.8, '#d9b77c', 3),
      P('cat-pier', 'cat', 196, 478, 0.85, '#6a5a8a', 4),
      P('gull', 'bird', 84, 120, 0.8, '#f6e7c8', 3, { alt: '#7fb2d9' }),
      P('bottle-1', 'bottle', 404, 472, 0.85, '#2e8f86', 4),
      P('letter-pier', 'letter', 52, 478, 0.72, '#f6e7c8', 4, { rot: -0.12 }),
      P('anchor-pier', 'anchor', 540, 330, 0.8, '#4a4460', 2)
    ],
    diffs: [
      D('d-lantern', 'lantern-b', 'recolor', { color: '#2e8f86' }, 196, 168, 52, 'Someone re-lit the amber lantern teal — Wren\u2019s signal colour.'),
      D('d-flag', 'flag-stall', 'remove', {}, 372, 302, 56, 'The stall flag is gone. She took it as a scarf, maybe.'),
      D('d-cat', 'cat-pier', 'mirror', {}, 196, 478, 52, 'The pier cat turned to watch the water. It saw her board.'),
      D('d-crate', 'crate-3', 'count', { extra: P('crate-extra', 'crate', 404, 462, 0.78, '#a9713f', 3) }, 404, 492, 62, 'One more crate than the manifest says. Something was unloaded.'),
      D('d-sign', 'sign-ferry', 'recolor', { color: '#e85d75' }, 282, 292, 58, 'The ferry sign was repainted rose while nobody looked.'),
      D('d-buoy', 'buoy-1', 'move', { dx: 44, dy: 16 }, 234, 370, 56, 'The buoy drifted toward the channel — a wake passed here.'),
      D('d-umbrella', null, 'add', { prop: P('umbrella-new', 'umbrella', 258, 452, 0.85, '#e85d75', 4) }, 258, 452, 58, 'A rose umbrella, still dry. She left it for you.'),
      D('d-bottle', 'bottle-1', 'remove', {}, 404, 472, 42, 'The green bottle vanished from the crate. A message, taken.'),
      D('d-barrel', 'barrel-2', 'scale', { factor: 1.35 }, 532, 512, 54, 'That barrel is bigger than it was. Or fuller. It sloshes.'),
      D('d-gull', 'gull', 'recolor', { color: '#7fb2d9' }, 84, 120, 50, 'Even the gull looks different in this light. Or it is a new gull.')
    ]
  },

  // ----------------------------------------------------- 2 · the ferry deck
  // diffs: life ring recolor · wheel turned · suitcase moved · hat gone ·
  // porthole lit teal · rope coil extra · violin appeared · mug recolor ·
  // scarf mirrored · compass needle swung (recolor)
  {
    id: 'deck', title: 'Deck of the Night Ferry', subtitle: 'someone crossed before you',
    backdrop: 'ferry', seed: 2202, w: 580, h: 550,
    palette: { top: '#241d47', mid: '#5d3a63', bottom: '#d97757' },
    props: [
      P('porthole-1', 'porthole', 96, 176, 1.0, '#274b63', 2),
      P('porthole-2', 'porthole', 214, 176, 1.0, '#274b63', 2),
      P('porthole-3', 'porthole', 332, 176, 1.0, '#3d6a86', 2),
      P('door-sign', 'sign', 462, 168, 0.9, '#7a5fa8', 2, { text: 'CABINS' }),
      P('wheel', 'wheel', 478, 330, 1.15, '#8a5a3b', 3, { shadow: true }),
      P('life-ring', 'lifeRing', 96, 322, 1.05, '#e85d75', 3),
      P('bench', 'table', 238, 392, 1.25, '#6e4a30', 2, { shadow: true }),
      P('chair-1', 'chair', 150, 420, 0.95, '#2e8f86', 3, { shadow: true }),
      P('chair-2', 'chair', 330, 424, 0.95, '#e85d75', 3, { shadow: true, mirror: true }),
      P('suitcase-1', 'suitcase', 238, 344, 0.95, '#b5533c', 4),
      P('hat-deck', 'hat', 150, 372, 0.9, '#d9a441', 4, { alt: '#e85d75' }),
      P('mug-deck', 'mug', 306, 362, 0.85, '#2e8f86', 4),
      P('book-deck', 'bookStack', 196, 356, 0.8, '#7a5fa8', 4),
      P('lantern-deck', 'lantern', 398, 300, 0.95, '#ffb454', 3),
      P('rope-deck', 'ropeCoil', 64, 486, 0.95, '#d9b77c', 3),
      P('crate-deck', 'crate', 512, 492, 0.95, '#a9713f', 3, { shadow: true }),
      P('barrel-deck', 'barrel', 420, 500, 0.9, '#7a4a2e', 3, { shadow: true }),
      P('cat-deck', 'cat', 330, 486, 0.85, '#c97b4a', 4),
      P('scarf-deck', 'scarf', 96, 440, 0.9, '#e85d75', 4),
      P('compass-deck', 'compass', 238, 472, 0.85, '#e85d75', 4),
      P('flag-deck', 'flag', 540, 120, 0.95, '#2e8f86', 3),
      P('bottle-deck', 'bottle', 452, 452, 0.8, '#7a5fa8', 4)
    ],
    diffs: [
      D('d-ring', 'life-ring', 'recolor', { color: '#2e8f86' }, 96, 322, 56, 'The life ring was re-painted teal. Her colour again.'),
      D('d-wheel', 'wheel', 'scale', { factor: 1.22 }, 478, 330, 80, 'The wheel sits closer — someone steered, then stepped away.'),
      D('d-case', 'suitcase-1', 'move', { dx: -52, dy: 10 }, 212, 349, 64, 'Her suitcase slid toward the bench. She sat here, waiting.'),
      D('d-hat', 'hat-deck', 'remove', {}, 150, 372, 50, 'The straw hat is gone from the chair. She is wearing it now.'),
      D('d-porthole', 'porthole-2', 'recolor', { color: '#2e8f86' }, 214, 176, 50, 'Cabin two glows teal. That is where she slept.'),
      D('d-rope', 'rope-deck', 'count', { extra: P('rope-extra', 'ropeCoil', 128, 500, 0.8, '#c9a86a', 3) }, 96, 493, 62, 'A second coil of rope, neatly wound. Sailor\u2019s habit.'),
      D('d-violin', null, 'add', { prop: P('violin-new', 'violin', 398, 452, 0.85, '#b5533c', 4) }, 398, 452, 58, 'A violin left on deck. She plays when the water is calm.'),
      D('d-mug', 'mug-deck', 'recolor', { color: '#e85d75' }, 306, 362, 42, 'Her mug changed from teal to rose. Two mugs, two crossings.'),
      D('d-scarf', 'scarf-deck', 'mirror', {}, 96, 440, 54, 'The scarf was folded the other way. A deliberate knot.'),
      D('d-compass', 'compass-deck', 'recolor', { color: '#2e8f86' }, 238, 472, 46, 'The compass needle swung north-east. Toward the observatory.')
    ]
  },

  // ---------------------------------------------------- 3 · the observatory
  // diffs: telescope scaled · globe recolor · candle gone · chart swapped
  // colours with clock · books extra · key appeared · plant moved ·
  // lantern recolor · cat mirrored · letter gone
  {
    id: 'observatory', title: 'The Hill Observatory', subtitle: 'she charts the ferry route',
    backdrop: 'observatory', seed: 3303, w: 580, h: 550,
    palette: { top: '#191238', mid: '#3a2a63', bottom: '#8a4a6b' },
    props: [
      P('telescope', 'telescope', 300, 330, 1.5, '#7a5fa8', 3, { shadow: true }),
      P('globe', 'globe', 96, 392, 1.05, '#3d6a86', 3, { shadow: true }),
      P('chart-1', 'picture', 108, 150, 1.05, '#274b63', 2),
      P('chart-2', 'picture', 472, 150, 1.05, '#3a2a63', 2),
      P('clock-obs', 'clock', 290, 128, 0.95, '#d9a441', 2),
      P('desk', 'table', 452, 442, 1.2, '#5f3d27', 2, { shadow: true }),
      P('books-obs', 'bookStack', 420, 398, 0.9, '#b5533c', 4),
      P('candle-obs', 'candle', 492, 392, 0.95, '#f6e7c8', 4),
      P('chair-obs', 'chair', 150, 452, 1.0, '#7a5fa8', 3, { shadow: true }),
      P('plant-obs', 'plant', 528, 462, 1.0, '#57a86b', 3, { shadow: true }),
      P('lantern-obs', 'lantern', 52, 300, 0.95, '#ffb454', 3),
      P('cat-obs', 'cat', 196, 492, 0.85, '#6a5a8a', 4),
      P('letter-obs', 'letter', 452, 428, 0.75, '#f6e7c8', 4, { rot: 0.1 }),
      P('bottle-obs', 'bottle', 238, 452, 0.8, '#2e8f86', 4),
      P('crate-obs', 'crate', 64, 500, 0.85, '#8a5a3b', 3, { shadow: true }),
      P('hat-obs', 'hat', 150, 408, 0.85, '#d9a441', 4, { alt: '#2e8f86' }),
      P('mug-obs', 'mug', 356, 470, 0.8, '#e85d75', 4),
      P('compass-obs', 'compass', 290, 500, 0.8, '#e85d75', 4)
    ],
    diffs: [
      D('d-scope', 'telescope', 'scale', { factor: 1.18 }, 300, 315, 108, 'The telescope was raised and aimed at the ferry lane.'),
      D('d-globe', 'globe', 'recolor', { color: '#2e8f86' }, 96, 386, 58, 'Someone spun the globe to the teal ocean. Her route, marked.'),
      D('d-candle', 'candle-obs', 'remove', {}, 492, 392, 48, 'The candle is out and gone. She reads by starlight.'),
      // swap touches two props 182px apart: one tight circle each
      // (chart frame 108,150 r46; clock ring 290,128 r38), never a
      // single loose circle over the unchanged wall between them.
      D('d-chartclock', 'chart-1', 'swap', { otherId: 'clock-obs' }, 108, 150, 46, 'Chart and clock traded colours — a joke only she would leave.', [290, 128, 38]),
      D('d-books', 'books-obs', 'count', { extra: P('books-extra', 'bookStack', 420, 344, 0.72, '#2e8f86', 4) }, 420, 366, 72, 'One more stack of star atlases. She was checking tides.'),
      D('d-key', null, 'add', { prop: P('key-new', 'key', 356, 420, 0.95, '#d9a441', 4, { rot: -0.3 }) }, 356, 420, 54, 'A brass key on the desk. For the sleeper train, perhaps.'),
      D('d-plant', 'plant-obs', 'move', { dx: -46, dy: 6 }, 500, 462, 82, 'The fern was moved into the moonlight. She tends things.'),
      D('d-lantern-obs', 'lantern-obs', 'recolor', { color: '#e85d75' }, 52, 300, 50, 'The observatory lantern burns rose tonight, not amber.'),
      D('d-cat-obs', 'cat-obs', 'mirror', {}, 196, 492, 52, 'The observatory cat turned toward the dome slit.'),
      D('d-letter-obs', 'letter-obs', 'remove', {}, 452, 428, 46, 'The sealed letter is gone from the desk. She took your words.')
    ]
  },

  // ---------------------------------------------------- 4 · the sleeper train
  // diffs: bunk blanket recolor · suitcase extra · curtain mirrored ·
  // lamp gone · boots appeared · clock recolor · scarf moved ·
  // letter recolor · hat scaled · mug gone
  {
    id: 'sleeper', title: 'Sleeper Train, Carriage 4', subtitle: 'berth seven was slept in',
    backdrop: 'sleeper', seed: 4404, w: 580, h: 550,
    palette: { top: '#2e2038', mid: '#4a2f47', bottom: '#6e3a4a', wall: '#4a3350', floor: '#3a2a33' },
    props: [
      P('bunk-left', 'bunk', 118, 330, 1.15, '#e85d75', 2, { alt: '#2e8f86', shadow: true }),
      P('bunk-right', 'bunk', 462, 330, 1.15, '#7a5fa8', 2, { alt: '#d9a441', shadow: true, mirror: true }),
      P('curtain-l', 'curtain', 118, 268, 0.9, '#8a4a6b', 3),
      P('curtain-r', 'curtain', 462, 268, 0.9, '#8a4a6b', 3),
      P('table-train', 'table', 290, 428, 1.1, '#5f3d27', 2, { shadow: true }),
      P('lamp-train', 'lamp', 290, 356, 0.95, '#ffb454', 4),
      P('suitcase-train', 'suitcase', 290, 492, 0.95, '#2e8f86', 3, { shadow: true }),
      P('clock-train', 'clock', 290, 252, 0.85, '#d9a441', 2),
      P('scarf-train', 'scarf', 118, 452, 0.9, '#ffb454', 4),
      P('letter-train', 'letter', 356, 408, 0.72, '#f6e7c8', 4, { rot: -0.14 }),
      P('hat-train', 'hat', 462, 452, 0.9, '#d9a441', 4, { alt: '#e85d75' }),
      P('mug-train', 'mug', 228, 404, 0.8, '#7fb2d9', 4),
      P('book-train', 'bookStack', 402, 492, 0.8, '#b5533c', 3),
      P('plant-train', 'plant', 64, 492, 0.85, '#57a86b', 3, { shadow: true }),
      P('cat-train', 'cat', 512, 500, 0.8, '#c97b4a', 4),
      P('bottle-train', 'bottle', 180, 500, 0.8, '#7a5fa8', 4),
      P('picture-train', 'picture', 290, 318, 0.7, '#274b63', 1)
    ],
    diffs: [
      D('d-blanket', 'bunk-left', 'recolor', { color: '#2e8f86' }, 118, 330, 84, 'Berth seven\u2019s blanket is teal now. She made the bed.'),
      D('d-case2', 'suitcase-train', 'count', { extra: P('case-extra', 'suitcase', 290, 438, 0.8, '#b5533c', 4) }, 290, 466, 66, 'A second suitcase, stacked. She is travelling heavy.'),
      D('d-curtain', 'curtain-r', 'mirror', {}, 462, 268, 62, 'The right curtain was tied back the other way.'),
      D('d-lamp', 'lamp-train', 'remove', {}, 290, 356, 54, 'The table lamp is gone. She prefers the window light.'),
      D('d-boot', null, 'add', { prop: P('boot-new', 'boot', 196, 452, 0.9, '#b5533c', 4) }, 196, 452, 52, 'One boot by the bunk. The other is still on her foot.'),
      D('d-clock-train', 'clock-train', 'recolor', { color: '#2e8f86' }, 290, 252, 46, 'The carriage clock was painted teal at some stop.'),
      D('d-scarf-train', 'scarf-train', 'move', { dx: 42, dy: -8 }, 139, 448, 58, 'Her scarf slid toward the aisle, pointing forward.'),
      D('d-letter-train', 'letter-train', 'recolor', { color: '#e8c9d8' }, 356, 408, 46, 'The envelope is rose paper now. A reply, written en route.'),
      D('d-hat-train', 'hat-train', 'scale', { factor: 1.32 }, 462, 452, 54, 'The hat looks larger — stuffed with a folded map, maybe.'),
      D('d-mug-train', 'mug-train', 'remove', {}, 228, 404, 40, 'The blue mug vanished. Tea, finished and washed. ')
    ]
  },

  // -------------------------------------------------- 5 · lighthouse kitchen
  // diffs: kettle recolor · shelf jars extra · teapot mirrored · plate
  // moved · candle appeared · cat recolor · clock gone · mug scaled ·
  // letter moved · plant recolor
  {
    id: 'lighthouse', title: 'Lighthouse Kitchen', subtitle: 'soup still warm on the stove',
    backdrop: 'lighthouse', seed: 5505, w: 580, h: 550,
    palette: { top: '#3a2f4a', mid: '#6e4453', bottom: '#a86a4a', wall: '#7a5a4e', floor: '#4a3428' },
    props: [
      P('shelf-1', 'shelfJars', 96, 300, 1.0, '#e85d75', 2),
      P('shelf-2', 'shelfJars', 484, 300, 1.0, '#2e8f86', 2),
      P('stove-table', 'table', 290, 420, 1.5, '#5f3d27', 2, { shadow: true }),
      P('kettle', 'kettle', 222, 372, 1.0, '#b5533c', 4),
      P('pot', 'pot', 356, 368, 1.0, '#3d6a86', 4),
      P('teapot', 'teapot', 290, 478, 0.95, '#e85d75', 4),
      P('plate-1', 'plate', 150, 478, 0.95, '#d97757', 4),
      P('plate-2', 'plate', 440, 478, 0.95, '#2e8f86', 4),
      P('chair-k1', 'chair', 96, 440, 1.0, '#d9a441', 3, { shadow: true }),
      P('chair-k2', 'chair', 492, 440, 1.0, '#7a5fa8', 3, { shadow: true, mirror: true }),
      P('cat-kitchen', 'cat', 290, 518, 0.82, '#6a5a8a', 4),
      P('clock-kitchen', 'clock', 96, 150, 0.9, '#d9a441', 2),
      P('picture-kitchen', 'picture', 484, 150, 0.95, '#274b63', 2),
      P('mug-kitchen', 'mug', 150, 392, 0.85, '#ffb454', 4),
      P('letter-kitchen', 'letter', 440, 396, 0.72, '#f6e7c8', 4, { rot: 0.12 }),
      P('plant-kitchen', 'plant', 64, 500, 0.9, '#57a86b', 3, { shadow: true }),
      P('lantern-kitchen', 'lantern', 522, 392, 0.9, '#ffb454', 3),
      P('book-kitchen', 'bookStack', 522, 502, 0.78, '#b5533c', 3),
      P('bottle-kitchen', 'bottle', 64, 392, 0.8, '#2e8f86', 4)
    ],
    diffs: [
      D('d-kettle', 'kettle', 'recolor', { color: '#2e8f86' }, 222, 372, 58, 'The kettle is teal and still warm. She made tea for two.'),
      D('d-jars', 'shelf-1', 'count', { extra: P('jars-extra', 'shelfJars', 96, 222, 0.85, '#d9a441', 2) }, 96, 258, 82, 'A whole extra shelf of preserves. Winter stores, counted.'),
      D('d-teapot', 'teapot', 'mirror', {}, 290, 478, 58, 'The teapot pours the other way now. Left-handed, like her.'),
      D('d-plate', 'plate-2', 'move', { dx: -48, dy: -6 }, 416, 475, 58, 'The second plate moved closer. She set a place for you.'),
      D('d-candle-k', null, 'add', { prop: P('candle-new', 'candle', 356, 452, 0.9, '#f6e7c8', 4) }, 356, 452, 48, 'A candle lit at the table. Dinner, soon.'),
      D('d-cat-k', 'cat-kitchen', 'recolor', { color: '#c97b4a' }, 290, 518, 52, 'The kitchen cat is ginger in this light — a different cat entirely.'),
      D('d-clock-k', 'clock-kitchen', 'remove', {}, 96, 150, 48, 'The kitchen clock is gone. Time is not kept here.'),
      D('d-mug-k', 'mug-kitchen', 'scale', { factor: 1.4 }, 150, 392, 46, 'That mug grew — or it is her travelling cup, bigger.'),
      D('d-letter-k', 'letter-kitchen', 'move', { dx: -40, dy: 14 }, 420, 403, 52, 'The letter slid under the plate\u2019s edge. Read it after soup.'),
      D('d-plant-k', 'plant-kitchen', 'recolor', { color: '#9fd8b4' }, 64, 492, 56, 'The herb pot sprouted pale new leaves overnight.')
    ]
  },

  // ------------------------------------------------------- 6 · the greenhouse
  // diffs: flowers recolor · butterfly mirrored · watering can moved ·
  // mushroom extra · snail appeared · plant scaled · bird recolor ·
  // lantern gone · hat moved · key recolor
  {
    id: 'greenhouse', title: 'The Glass Greenhouse', subtitle: 'last stop before dawn',
    backdrop: 'greenhouse', seed: 6606, w: 580, h: 550,
    palette: { top: '#1e3a3a', mid: '#3a6a5a', bottom: '#8aa86a', wall: '#2e5a4a', floor: '#3a4a33' },
    props: [
      P('flowers-1', 'flowerPot', 96, 420, 1.15, '#e85d75', 3, { shadow: true }),
      P('flowers-2', 'flowerPot', 290, 452, 1.25, '#ffb454', 3, { shadow: true }),
      P('flowers-3', 'flowerPot', 484, 420, 1.15, '#7a5fa8', 3, { shadow: true }),
      P('plant-g1', 'plant', 180, 478, 1.1, '#57a86b', 3, { shadow: true }),
      P('plant-g2', 'plant', 404, 478, 1.1, '#3f9d6b', 3, { shadow: true }),
      P('bench-g', 'table', 290, 352, 1.35, '#5f4a30', 2, { shadow: true }),
      P('watering', 'wateringCan', 170, 312, 1.0, '#2e8f86', 4),
      P('mushroom-1', 'mushroom', 452, 330, 0.95, '#e85d75', 4),
      P('butterfly-1', 'butterfly', 128, 190, 1.0, '#ff7a5c', 4, { alt: '#7a5fa8' }),
      P('butterfly-2', 'butterfly', 448, 160, 0.9, '#7fb2d9', 4, { alt: '#e85d75' }),
      P('bird-g', 'bird', 290, 150, 0.95, '#e85d75', 4, { alt: '#ffb454' }),
      P('lantern-g', 'lantern', 64, 300, 0.95, '#ffb454', 3),
      P('hat-g', 'hat', 512, 486, 0.9, '#d9a441', 4, { alt: '#2e8f86' }),
      P('key-g', 'key', 290, 512, 0.9, '#d9a441', 4, { rot: 0.2 }),
      P('cat-g', 'cat', 64, 500, 0.82, '#c97b4a', 4),
      P('crate-g', 'crate', 512, 330, 0.85, '#8a5a3b', 3, { shadow: true }),
      P('letter-g', 'letter', 404, 318, 0.72, '#f6e7c8', 4, { rot: -0.1 }),
      P('mug-g', 'mug', 96, 330, 0.8, '#e85d75', 4),
      P('book-g', 'bookStack', 196, 322, 0.75, '#2e8f86', 4)
    ],
    diffs: [
      D('d-flowers', 'flowers-1', 'recolor', { color: '#2e8f86' }, 96, 400, 82, 'The rose bed bloomed teal overnight. Her doing, somehow.'),
      D('d-butterfly', 'butterfly-1', 'mirror', {}, 128, 190, 54, 'The butterfly turned toward the door. Something entered.'),
      D('d-watering', 'watering', 'move', { dx: 48, dy: 8 }, 194, 316, 80, 'The watering can moved to the thirstiest row.'),
      D('d-mushroom', 'mushroom-1', 'count', { extra: P('mushroom-extra', 'mushroom', 404, 344, 0.75, '#ffb454', 4) }, 428, 337, 60, 'A second mushroom ring sprouted by the bench.'),
      D('d-snail', null, 'add', { prop: P('snail-new', 'snail', 180, 402, 0.95, '#e85d75', 4) }, 180, 402, 56, 'A snail with a rose shell, mid-journey. Slow, but certain.'),
      D('d-plant-g', 'plant-g2', 'scale', { factor: 1.3 }, 404, 464, 82, 'That fern grew a hand\u2019s breadth since dusk.'),
      D('d-bird-g', 'bird-g', 'recolor', { color: '#2e8f86' }, 290, 150, 54, 'The greenhouse bird is teal now. Or it always was hers.'),
      D('d-lantern-g', 'lantern-g', 'remove', {}, 64, 300, 50, 'The lantern is gone — dawn is doing its job.'),
      D('d-hat-g', 'hat-g', 'move', { dx: -44, dy: -10 }, 490, 481, 56, 'Her hat rests by the door now. She is inside.'),
      D('d-key-g', 'key-g', 'recolor', { color: '#e85d75' }, 290, 512, 52, 'The brass key turned rose in the first light. Turn it.')
    ]
  }
];

var STORY_ENDING = [
  'Every stop, she touched one thing and left it changed for you to find.',
  'The teal paint, the second mug, the place set at the table —',
  'Wren was never running away. She was walking the route ahead,',
  'leaving a trail only a second look could read.',
  'Dawn. The greenhouse door is open, and she is holding two cups of tea.'
];

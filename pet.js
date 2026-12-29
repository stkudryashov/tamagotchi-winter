// The sprite uses a 112×112 grid. Integer scan lines keep the edges crisp
// even while the head, hands, gaze and scarf move independently.
export const outfits = [
  ['Клюква', 0, '#9e1643', '#d51d3a', '#ff3643', '#ff7670'],
  ['Мята', 0, '#125366', '#098179', '#12bc95', '#62efd1'],
  ['Черника', 8, '#412884', '#6437c3', '#9960ff', '#e198ff'],
  ['Мандарин', 15, '#952934', '#df5021', '#ff9227', '#ffe462'],
  ['Мороз', 22, '#202d8b', '#1a63cf', '#249dff', '#78edff'],
  ['Зефир', 30, '#991b65', '#dc2a85', '#ff64ad', '#ffb8d2'],
]

export function drawPet(
  ctx,
  { time = 0, look = 0, mood = '', outfit = 0, asleep = false, blink = false } = {},
) {
  const [, , deep, dark, red, light] = outfits[outfit]
  const ink = '#151537',
    blue = '#7197e5',
    shade = '#a4caff',
    frost = '#d4edff',
    white = '#fffefa'
  ctx.clearRect(0, 0, 112, 112)
  const rect = (c, x, y, w, h) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function oval(c, x, y, w, h) {
    for (let i = 0; i < h; i++) {
      const len = Math.round(w * Math.sqrt(1 - ((i + 0.5) / h) ** 2))
      rect(c, x - len, y + i, len * 2, 1)
      rect(c, x - len, y - i - 1, len * 2, 1)
    }
  }
  // Polygon intersections sampled at the middle of each row.
  function poly(c, points) {
    const ys = points.map((p) => p[1])
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const xs = []
      points.forEach(([a, b], i) => {
        const [u, v] = points[(i + 1) % points.length]
        if (b > y !== v > y) xs.push(Math.round(a + ((y + 0.5 - b) * (u - a)) / (v - b)))
      })
      xs.sort((a, b) => a - b)
      for (let j = 0; j < xs.length; j += 2) rect(c, xs[j], y, xs[j + 1] - xs[j], 1)
    }
  }
  function edged(c, p) {
    for (const [x, y] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      ctx.save()
      ctx.translate(x, y)
      poly(ink, p)
      ctx.restore()
    }
    poly(c, p)
  }
  const bob = Math.round(Math.sin(time * (asleep ? 2 : 3)) * 1.2)
  const happy = mood === 'happy'
  const up = happy ? 7 + Math.round(Math.sin(time * 16) * 3) : 0
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(56, 0)
    ctx.scale(side, 1)
    const y = 79 - up + (asleep ? 9 : bob * side)
    edged('#9e523d', [
      [20, 86],
      [39, y - 1],
      [41, y + 3],
      [21, 91],
    ])
    ctx.translate(41, y)
    edged(deep, [
      [-8, -5],
      [-5, -6],
      [-4, -3],
      [-2, -8],
      [3, -10],
      [7, -9],
      [10, -5],
      [10, 1],
      [7, 5],
      [1, 8],
      [-6, 4],
      [-9, -1],
    ])
    poly(red, [
      [-8, -5],
      [-5, -6],
      [-3, -2],
      [-2, -8],
      [3, -10],
      [7, -9],
      [9, -5],
      [8, 1],
      [4, 4],
      [-3, 5],
      [-8, 0],
    ])
    rect(light, 1, -8, 5, 2)
    rect(light, -7, -5, 2, 3)
    rect(dark, 6, -3, 2, 5)
    edged(shade, [
      [-10, 1],
      [-7, 0],
      [2, 6],
      [1, 10],
      [-3, 11],
      [-11, 5],
    ])
    poly(white, [
      [-10, 1],
      [-7, 0],
      [1, 5],
      [-3, 8],
      [-10, 4],
    ])
    ctx.restore()
  }

  // Lower snowball and coal buttons.
  oval(ink, 56, 86, 33, 23)
  oval(blue, 56, 86, 31, 21)
  oval(shade, 55, 85, 30, 20)
  oval(frost, 54, 84, 28, 19)
  oval(white, 53, 84, 26, 17)
  rect(frost, 35, 94, 3, 2)
  rect(frost, 68, 96, 2, 2)
  for (const y of [86, 96]) {
    oval(shade, 56, y + 1, 4, 4)
    oval(ink, 56, y, 3, 3)
    rect('#6877ad', 54, y - 2, 2, 2)
  }
  ctx.save()
  ctx.translate(0, bob + (asleep ? 3 : 0))
  const tip = Math.round(Math.sin(time * 4) * 2)
  // Scarf ends.
  edged(deep, [
    [37, 70],
    [45, 74],
    [35, 92 + tip],
    [29, 95 + tip],
    [19, 88 + tip],
    [28, 83 + tip],
  ])
  poly(red, [
    [37, 71],
    [41, 75],
    [33, 90 + tip],
    [28, 92 + tip],
    [19, 88 + tip],
    [28, 83 + tip],
  ])
  poly('#ffe499', [
    [26, 84 + tip],
    [29, 82 + tip],
    [36, 89 + tip],
    [34, 92 + tip],
  ])
  edged(deep, [
    [39, 71],
    [49, 75],
    [43, 95],
    [31, 93],
    [32, 86],
  ])
  poly(red, [
    [39, 71],
    [46, 75],
    [40, 94],
    [31, 93],
    [32, 86],
  ])
  poly('#ffe499', [
    [33, 85],
    [45, 88],
    [44, 91],
    [32, 88],
  ])
  edged(deep, [
    [30, 66],
    [82, 66],
    [84, 73],
    [80, 77],
    [68, 80],
    [49, 80],
    [35, 78],
    [28, 74],
  ])
  poly(red, [
    [30, 66],
    [81, 66],
    [82, 72],
    [72, 76],
    [58, 78],
    [40, 76],
    [28, 72],
  ])
  poly(dark, [
    [32, 67],
    [81, 67],
    [79, 72],
    [66, 75],
    [47, 74],
    [32, 71],
  ])
  rect(light, 37, 74, 6, 2)
  rect(light, 45, 76, 4, 1)

  ctx.translate(look, 0)
  oval(ink, 56, 48, 35, 26)
  oval(blue, 56, 48, 33, 24)
  oval(shade, 55, 48, 32, 23)
  oval(frost, 54, 47, 31, 22)
  oval(white, 54, 46, 30, 22)

  // Cheeks, eyes, smile and carrot.
  ctx.save()
  ctx.translate(look, 0)
  for (const x of [35, 77]) {
    oval('#ffc6cb', x, 56, 6, 3)
    oval('#ff889f', x, 56, 5, 2)
    rect('#ffb8bd', x - 3, 55, 2, 2)
    rect('#ffb8bd', x, 55, 1, 2)
  }
  for (const x of [42, 70]) {
    if (happy || blink || asleep) {
      const d = asleep ? 1 : -1
      rect(ink, x - 5, 49, 10, 2)
      rect(ink, x - 3, 49 + d, 6, 2)
      for (const i of [-5, 3]) rect(ink, x + i, 49 - d, 2, 2)
    } else {
      oval(ink, x, 48, 5, 6)
      rect('#363468', x - 2, 51, 5, 2)
      rect(white, x - 3, 44, 3, 3)
      rect('#97dfff', x + 1, 49, 2, 2)
    }
  }
  if (mood === 'eat' || asleep) {
    oval(ink, 56, 62, asleep ? 2 : 4, asleep ? 2 : 3)
  } else if (mood === 'sad') {
    rect(ink, 53, 60, 6, 2)
    rect(ink, 51, 62, 2, 2)
    rect(ink, 59, 62, 2, 2)
  } else {
    rect(ink, 49, 59, 2, 3)
    rect(ink, 61, 59, 2, 3)
    rect(ink, 51, 61, 10, happy ? 4 : 2)
    if (happy) rect('#ef4c72', 53, 63, 6, 2)
  }
  poly('#b64323', [
    [52, 51],
    [56, 50],
    [65, 54],
    [65, 56],
    [54, 58],
    [51, 56],
    [51, 53],
  ])
  poly('#ff861b', [
    [52, 51],
    [56, 50],
    [65, 54],
    [63, 55],
    [53, 56],
    [51, 54],
  ])
  rect('#ffda50', 53, 51, 4, 2)
  rect('#ffb42c', 57, 52, 3, 2)
  ctx.restore()

  // A soft hat with a folded tip, wide snowy brim and a bobbing pompom.
  edged(deep, [
    [25, 30],
    [28, 20],
    [34, 12],
    [44, 6],
    [55, 4],
    [65, 4],
    [75, 7],
    [80, 11],
    [87, 14],
    [93, 21],
    [92, 28],
    [85, 32],
    [79, 24],
    [80, 34],
  ])
  poly(dark, [
    [25, 30],
    [28, 20],
    [34, 12],
    [44, 6],
    [55, 4],
    [65, 4],
    [75, 7],
    [80, 11],
    [87, 14],
    [92, 20],
    [83, 23],
    [75, 17],
    [72, 21],
    [77, 32],
  ])
  poly(red, [
    [26, 26],
    [28, 20],
    [34, 12],
    [44, 6],
    [55, 4],
    [65, 4],
    [75, 7],
    [80, 11],
    [86, 14],
    [90, 18],
    [83, 18],
    [77, 14],
    [69, 13],
    [71, 18],
    [67, 25],
  ])
  poly(light, [
    [30, 20],
    [36, 12],
    [46, 7],
    [59, 5],
    [64, 6],
    [50, 9],
    [42, 13],
    [38, 18],
  ])
  rect('#ffc1a8', 42, 10, 5, 2)
  rect('#ffc1a8', 38, 13, 3, 2)
  rect(light, 54, 10, 3, 2)
  poly(dark, [
    [56, 24],
    [62, 17],
    [61, 24],
  ])
  poly(deep, [
    [71, 21],
    [76, 15],
    [74, 24],
  ])
  const brim = [
    [22, 29],
    [25, 25],
    [35, 22],
    [52, 20],
    [70, 22],
    [81, 25],
    [86, 29],
    [87, 36],
    [83, 39],
    [70, 35],
    [54, 34],
    [39, 35],
    [26, 38],
    [22, 36],
  ]
  edged(blue, brim)
  poly(frost, [
    [22, 29],
    [25, 25],
    [35, 22],
    [52, 20],
    [70, 22],
    [81, 25],
    [85, 29],
    [85, 34],
    [81, 37],
    [69, 33],
    [53, 32],
    [38, 33],
    [23, 36],
  ])
  poly(white, [
    [22, 29],
    [25, 25],
    [35, 22],
    [52, 20],
    [70, 22],
    [81, 25],
    [83, 30],
    [80, 33],
    [69, 30],
    [50, 29],
    [35, 31],
    [22, 34],
  ])
  for (const [x, y] of [
    [29, 32],
    [38, 30],
    [47, 29],
    [57, 29],
    [68, 30],
    [76, 32],
  ]) {
    rect(shade, x, y, 2, 4)
    rect(frost, x, y - 2, 2, 3)
  }
  ctx.translate(0, bob)
  oval(ink, 92, 28, 11, 11)
  oval(blue, 92, 28, 9, 9)
  oval(frost, 92, 27, 9, 8)
  oval(white, 91, 26, 7, 7)
  rect(white, 84, 27, 4, 3)
  rect(shade, 93, 33, 4, 2)
  ctx.restore()
}

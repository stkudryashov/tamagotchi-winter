import { winterSky } from './sky.js'
import { icon } from './icons.js'
import { drawPet, outfits } from './pet.js'

const $ = (selector) => document.querySelector(selector)
const main = $('main')
const ctx = $('#sprite').getContext('2d')
const pet = $('#pet')
const dialog = $('dialog')
const content = $('#content')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp = (x) => Math.max(0, Math.min(x, 100))
const key = 'snezhok:v1'
const state = {
  heart: 85,
  food: 65,
  energy: 75,
  stars: 5,
  outfit: 0,
  owned: [0, 1],
  asleep: false,
  sound: true,
  snow: !reduced,
  updated: Date.now(),
  best: 0,
}
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)))
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
const names = { heart: 'Радость', food: 'Сытость', energy: 'Энергия' }
function bar(id) {
  const count = Math.ceil(state[id] / 10)
  const cells = Array.from(
    { length: 10 },
    (_, i) => '<b class="' + (i < count ? 'filled' : '') + '"></b>',
  ).join('')
  return (
    '<span class="stat ' +
    id +
    '" title="' +
    names[id] +
    ' ' +
    Math.round(state[id]) +
    '%">' +
    icon(id) +
    '<span class="bar">' +
    cells +
    '</span></span>'
  )
}
function sync() {
  $('#stats').innerHTML = Object.keys(names).map(bar).join('')
  $('#coins span').textContent = state.stars
  $('#sound').innerHTML = icon(state.sound ? 'audio' : 'muted')
  $('#sound').setAttribute('aria-pressed', state.sound)
  main.classList.toggle('sleeping', state.asleep)
  $('#sleep span').textContent = state.asleep ? 'Разбудить' : 'Спать'
  $('#sleep i').innerHTML = icon(state.asleep ? 'star' : 'moon')
  $('#home').setAttribute('aria-label', state.asleep ? 'Разбудить Снежка' : 'Уложить Снежка спать')
  $('#feed').disabled = $('#play').disabled = state.asleep
  save()
}
function advance() {
  const now = Date.now()
  const hours = Math.max(0, (now - state.updated) / 3600000)
  state.updated = now
  state.food = clamp(state.food - hours * (state.asleep ? 2 : 5))
  state.heart = clamp(state.heart - hours * (state.asleep ? 1 : 3))
  state.energy = clamp(state.energy + hours * (state.asleep ? 1800 : -4))
  sync()
}
advance()
let reaction = '',
  look = 0,
  resetTimer,
  round = null
function restingText() {
  if (state.asleep) return state.energy >= 100 ? 'Я выспался!' : 'Сладких снов… ' + icon('moon')
  if (state.energy < 20) return 'Пора баиньки…'
  if (state.food < 25) return 'Хочу печеньку! ' + icon('cookie')
  if (state.heart < 40) return 'Давай поиграем?'
  return 'Погладь меня! ' + icon('heart')
}
function say(html = '', mood = '', delay = 2400) {
  clearTimeout(resetTimer)
  reaction = mood
  $('#bubble').innerHTML = html || restingText()
  if (html && delay) resetTimer = setTimeout(() => say(), delay)
}
say()
function tick() {
  advance()
  if (!reaction && !round && !treat) say()
}
setInterval(tick, 10000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick()
})
window.addEventListener('pagehide', advance)
function draw() {
  const time = performance.now() / 1000
  drawPet(ctx, {
    ...state,
    time: reduced ? 0 : time,
    look: reduced ? 0 : look,
    blink: !reduced && time % 4.5 > 4.33,
    mood: reaction || (!state.heart ? 'sad' : ''),
  })
}
draw()
setInterval(() => {
  if (!document.hidden) draw()
}, 80)

const fireworks = winterSky($('#sky'), state, reduced)
let audio
function pop(pitch = 680, end = 1020) {
  if (!state.sound || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const t = audio.currentTime
  const voice = audio.createOscillator(),
    gain = audio.createGain()
  voice.type = 'triangle'
  voice.frequency.setValueAtTime(pitch, t)
  voice.frequency.exponentialRampToValueAtTime(end, t + 0.11)
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.014)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
  voice.connect(gain).connect(audio.destination)
  voice.start(t)
  voice.stop(t + 0.19)
}
function center(el) {
  const r = el.getBoundingClientRect()
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
}
function effect(name, x, y, width) {
  const el = document.createElement('i')
  el.className = 'fx'
  el.innerHTML = icon(name)
  Object.assign(el.style, { left: x - width / 2 + 'px', top: y - width / 2 + 'px', width: width + 'px' })
  main.append(el)
  return el
}
function scatter(name, point = center(pet), n = 5) {
  if (reduced) return
  for (let i = 0; i < n; i++) {
    const dx = ((i + 0.5) / n - 0.5) * Math.min(330, innerWidth * 0.7)
    const el = effect(name, point.x + dx * 0.5, point.y, 18 + Math.random() * 18)
    el.animate(
      [
        { transform: 'scale(.1)', opacity: 0 },
        { transform: 'translate(' + dx * 0.35 + 'px,-50px)', opacity: 1, offset: 0.34 },
        {
          transform: 'translate(' + dx + 'px,-' + (95 + Math.random() * 95) + 'px) scale(.8)',
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 360, delay: i * 40, fill: 'both' },
    ).onfinish = () => el.remove()
  }
}
function launch(amount) {
  const height = Math.round(amount * 36)
  const pose = 'scale(' + (1 + amount * 0.25) + ',' + (1 - amount * 0.32) + ')'
  pet.animate(
    [
      { transform: pose, easing: 'ease-out' },
      { transform: 'translateY(-' + height + '%) rotate(-12deg)', offset: 0.4, easing: 'ease-in' },
      { transform: 'scale(1.12,.84)', offset: 0.75, easing: 'ease-out' },
      { transform: 'scale(.96,1.05)', offset: 0.9 },
      { transform: 'scale(1)' },
    ],
    { duration: 860 },
  )
  $('#bubble').animate([{ opacity: 0 }, { opacity: 0, offset: 0.77 }, { opacity: 1 }], 850)
  const p = center($('#ground'))
  scatter('snowflake', p, 9)
  pop(260, 1380)
  say('У-у-ух!', 'happy')
  state.heart = clamp(state.heart + 8)
  sync()
}
function jump() {
  if (reduced) return
  pet.getAnimations().forEach((a) => a.cancel())
  pet.animate(
    {
      transform: [
        'scale(1)',
        'scale(1.09,.88)',
        'translateY(-13%) rotate(-5deg)',
        'translateY(-5%) rotate(4deg)',
        'scale(1.05,.94)',
        'scale(1)',
      ],
    },
    { duration: 600, easing: 'ease-in-out' },
  )
}
function stroke() {
  if (state.asleep) {
    sleep()
    return
  }
  state.heart = clamp(state.heart + 6)
  sync()
  const words = ['Ещё чуть-чуть!', 'Как приятно!', 'Обнимаю!', 'Щекотно!']
  say(words[Math.floor(Math.random() * words.length)] + ' ' + icon('heart'), 'happy')
  pop()
  scatter('heart')
  jump()
}
let gesture = null
pet.onpointerdown = (e) => {
  if (e.button !== 0 || state.asleep || gesture) return
  pet.getAnimations().forEach((a) => a.cancel())
  gesture = { id: e.pointerId, y: e.clientY, last: performance.now(), pull: 0 }
  pet.setPointerCapture(e.pointerId)
}
pet.onpointermove = (e) => {
  if (gesture?.id !== e.pointerId) return
  const g = gesture
  if (!reduced) {
    g.pull = Math.max(0, Math.min(1, (e.clientY - g.y) / (pet.offsetHeight * 0.35)))
    pet.style.transform = 'scale(' + (1 + g.pull * 0.25) + ',' + (1 - g.pull * 0.32) + ')'
  }
  if (performance.now() - g.last > 250) {
    g.last = performance.now()
    clearTimeout(resetTimer)
    reaction = 'happy'
    draw()
    scatter('heart', { x: e.clientX, y: e.clientY }, 1)
  }
}
function endGesture() {
  pet.style.transform = ''
  gesture = null
}
pet.onlostpointercapture = () => {
  if (gesture) {
    endGesture()
    say()
  }
}
pet.onpointerup = (e) => {
  if (gesture?.id !== e.pointerId) return
  const { pull } = gesture
  endGesture()
  if (pull > 0.45) launch(pull)
  else stroke()
}
pet.onclick = (e) => {
  if (e.detail === 0 || state.asleep) stroke()
}
document.addEventListener('pointermove', (e) => {
  look = Math.round(Math.max(-1, Math.min(1, (e.clientX - innerWidth * 0.5) / 120)))
})
document.addEventListener('pointerout', (e) => {
  if (!e.relatedTarget) look = 0
})

let treat = null
const feed = $('#feed')
function eat(from = center(feed)) {
  if (state.asleep || round) return
  if (state.food >= 99.5) {
    say('Я уже сыт!', 'happy')
    return
  }
  state.food = clamp(state.food + 22)
  state.heart = clamp(state.heart + 3)
  sync()
  say('Хрум-хрум!', 'eat')
  pop(480, 240)
  const p = center(pet)
  if (!reduced) {
    const cookie = effect('cookie', from.x, from.y, 54)
    const dx = p.x - from.x,
      dy = p.y - from.y
    cookie.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'translate(' + dx * 0.6 + 'px,' + (dy * 0.6 - 40) + 'px) rotate(90deg)' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(160deg) scale(0)' },
      ],
      { duration: 430, easing: 'ease-in' },
    ).onfinish = () => {
      cookie.remove()
      scatter('star', p, 3)
      if (reaction === 'eat' && !round && !state.asleep) say('Вкусно!', 'happy')
    }
  } else say('Вкусно!', 'happy')
}
feed.onpointerdown = (e) => {
  if (e.button !== 0 || treat || feed.disabled) return
  feed.setPointerCapture(e.pointerId)
  treat = { x: e.clientX, y: e.clientY, id: e.pointerId }
}
feed.onpointermove = (e) => {
  if (!treat || e.pointerId !== treat.id) return
  if (!treat.el && Math.hypot(e.clientX - treat.x, e.clientY - treat.y) > 10) {
    treat.el = effect('cookie', e.clientX, e.clientY, 55)
    say('Сюда!', 'eat', 0)
  }
  if (treat.el)
    Object.assign(treat.el.style, { left: e.clientX - 27 + 'px', top: e.clientY - 28 + 'px' })
}
feed.onpointerup = (e) => {
  if (!treat || e.pointerId !== treat.id) return
  if (treat.el) {
    const r = pet.getBoundingClientRect()
    treat.el.remove()
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
      eat({ x: e.clientX, y: e.clientY })
    else say('Дай мне печеньку!')
  } else eat()
  treat = null
}
feed.onlostpointercapture = () => {
  if (treat) {
    treat.el?.remove()
    treat = null
    say()
  }
}
feed.onclick = (e) => {
  if (e.detail === 0) eat()
}
function sleep() {
  advance()
  state.asleep = !state.asleep
  sync()
  pop(state.asleep ? 620 : 270, state.asleep ? 220 : 850)
  if (state.asleep) {
    say()
    return
  }
  say('Доброе утро!', 'happy')
  jump()
}
$('#sleep').onclick = $('#home').onclick = sleep
$('#tree').onclick = () => {
  pop(350, 1400)
  fireworks()
  if (!state.asleep) {
    say('С Новым годом! ' + icon('star'), 'happy')
    jump()
    state.heart = clamp(state.heart + 3)
    sync()
  }
}
function sound() {
  state.sound = !state.sound
  sync()
  pop()
}
$('#sound').onclick = sound

// Twelve touch targets per round. A flake is worth one star, even if the
// round is stopped early. Keyboard players can catch the oldest with Space.
const game = $('#game')
function score() {
  $('#score').innerHTML =
    icon('snowflake') + round.hits + ' / 12 &nbsp; ' + Math.ceil(round.left / 1000) + ' с'
}
function spawn() {
  const el = document.createElement('button')
  el.className = 'flake'
  el.setAttribute('aria-label', 'Поймать снежинку')
  el.innerHTML = icon('snowflake')
  el.style.left = 'calc(' + (14 + Math.random() * 72) + '% - 28px)'
  el.style.top = reduced ? 24 + Math.random() * 55 + '%' : '12%'
  game.append(el)
  const motion = el.animate(
    reduced
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(78dvh) rotate(120deg)' }],
    { duration: 3800 },
  )
  motion.onfinish = () => el.remove()
  const catchFlake = () => {
    if (!round || !el.isConnected) return
    scatter('star', center(el), 3)
    motion.cancel()
    el.remove()
    round.hits++
    state.stars++
    state.heart = clamp(state.heart + 3)
    save()
    pop(760, 1450)
    score()
    jump()
    if (round.hits === 12) stop()
  }
  el.onpointerdown = (e) => {
    if (e.button === 0) catchFlake()
  }
  el.onclick = catchFlake
}
function stop() {
  if (!round) return
  const hits = round.hits
  if (hits === 12) fireworks()
  game.querySelectorAll('.flake').forEach((el) => el.remove())
  state.best = Math.max(hits, state.best)
  clearInterval(round.timer)
  round = null
  for (const item of [pet, $('#tree'), $('#home')]) item.inert = false
  main.classList.remove('playing')
  game.hidden = true
  sync()
  say(hits ? 'Ура! +' + hits + ' ' + icon('star') : 'Попробуем ещё?', hits ? 'happy' : '', 3300)
  $('#play').focus({ preventScroll: true })
}
$('#stop').onclick = stop
window.addEventListener('keydown', (e) => {
  if (!round) return
  if (e.key === 'Escape') stop()
  else if (e.code === 'Space' && document.activeElement !== $('#stop')) {
    e.preventDefault()
    if (!e.repeat) game.querySelector('.flake')?.click()
  }
})
$('#play').onclick = () => {
  if (state.energy < 8) {
    say('Сначала поспим? ' + icon('moon'), 'sad')
    return
  }
  if (state.food < 5) {
    say('Хочу печеньку! ' + icon('cookie'), 'sad')
    return
  }
  pop(360, 1080)
  state.energy = clamp(state.energy - 8)
  state.food = clamp(state.food - 4)
  sync()
  say('Лови снежинки!', '', 0)
  for (const item of [pet, $('#tree'), $('#home')]) item.inert = true
  main.classList.add('playing')
  game.hidden = false
  const start = performance.now()
  round = { hits: 0, left: 15000, next: 1 }
  score()
  spawn()
  round.timer = setInterval(() => {
    const elapsed = performance.now() - start
    round.left = 15000 - elapsed
    if (round.left <= 0) {
      stop()
      return
    }
    if (round.next < 12 && elapsed >= round.next * 1000) {
      spawn()
      round.next++
    }
    score()
  }, 100)
}

function panel(heading, html) {
  $('#heading').textContent = heading
  content.innerHTML = html
  if (!dialog.open) {
    dialog.showModal()
    pop(450, 650)
  }
}
$('#close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
$('#stats').onclick = () => {
  panel(
    'Самочувствие',
    Object.entries(names)
      .map(
        ([id, name]) =>
          '<div class="row"><label>' + name + '</label>' + bar(id) + Math.round(state[id]) + '%</div>',
      )
      .join('') +
      '<p>Погладь Снежка, чтобы его развеселить. Перетащи печенье прямо к нему или нажми «Кормить».</p><p>Во сне энергия растёт на 30% за минуту. Разбудить Снежка можно в любой момент.</p>',
  )
}
function closet() {
  panel(
    'Наряды',
    '<div class="row"><span class="cost">' +
      icon('star') +
      state.stars +
      '</span>Рекорд за игру — ' +
      state.best +
      ' из 12</div><div id="closet"></div><p role="status">' +
      'Лови снежинки в игре. За каждую получишь одну звезду!' +
      '</p>',
  )
  outfits.forEach(([name, price], index) => {
    const btn = document.createElement('button')
    const owned = state.owned.includes(index)
    const active = index === state.outfit
    btn.className = 'suit' + (active ? ' chosen' : '')
    const caption = active ? 'Надето' : owned ? 'Надеть' : icon('star') + price
    btn.innerHTML =
      '<canvas width="112" height="112"></canvas>' + name + '<span class="cost">' + caption + '</span>'
    btn.setAttribute('aria-label', name + (owned ? ' — ' + caption : ' — купить за ' + price + ' звёзд'))
    drawPet(btn.querySelector('canvas').getContext('2d'), { outfit: index })
    btn.onclick = () => {
      if (!owned) {
        if (state.stars < price) {
          content.querySelector('p').textContent =
            'Не хватает звёзд. Сыграй ещё раз и поймай больше снежинок!'
          pop(325, 150)
          return
        }
        state.stars -= price
        state.owned.push(index)
      }
      state.outfit = index
      sync()
      draw()
      dialog.close()
      pop()
      if (!state.asleep) {
        jump()
        say('Как я тебе? ' + icon('heart'), 'happy')
      }
    }
    $('#closet').append(btn)
  })
}
$('#coins').onclick = $('#dress').onclick = () => closet()
let installPrompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installPrompt = e
})
function settings() {
  panel(
    'Настройки',
    '<button class="row switch" id="toggleSound">Звук <b>' +
      (state.sound ? 'Вкл' : 'Выкл') +
      '</b></button>' +
      '<button class="row switch" id="toggleSnow">Снег <b>' +
      (state.snow ? 'Вкл' : 'Выкл') +
      '</b></button>' +
      '<button class="row switch" id="guide">Как играть <b>?</b></button>' +
      (matchMedia('(display-mode:standalone)').matches
        ? ''
        : '<button class="row switch" id="install">Установить игру <b>↓</b></button>') +
      '<p>Снежок живёт на этом устройстве. Игра сохраняется автоматически.</p>',
  )
  $('#toggleSound').onclick = () => {
    sound()
    settings()
    $('#toggleSound').focus()
  }
  $('#toggleSnow').onclick = () => {
    state.snow = !state.snow
    save()
    settings()
    $('#toggleSnow').focus()
  }
  $('#guide').onclick = () =>
    panel(
      'Как играть',
      '<p>Погладь Снежка или перетащи к нему печенье. Потяни Снежка вниз и отпусти — он подпрыгнет! Нажми на шкалы, чтобы проверить самочувствие.</p>' +
        '<p>Нажми «Играть» и касайся крупных снежинок, пока они не исчезли. На клавиатуре лови их пробелом. За звёзды открываются наряды.</p>' +
        '<p>Нажми на ёлку, чтобы запустить фейерверк. Домик укладывает Снежка спать и будит его.</p>',
    )
  if ($('#install'))
    $('#install').onclick = async () => {
      if (installPrompt) {
        await installPrompt.prompt()
        installPrompt = null
        dialog.close()
      } else
        panel(
          'Установка',
          '<p>На iPhone открой игру в Safari, нажми «Поделиться» и выбери «На экран Домой».</p>' +
            '<p>На Android или компьютере выбери «Установить приложение» или «Добавить на главный экран» в меню браузера.</p>',
        )
    }
}
$('#options').onclick = settings
if ('serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Офлайн-режим недоступен', e))

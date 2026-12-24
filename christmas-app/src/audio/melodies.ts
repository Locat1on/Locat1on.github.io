/**
 * 八音盒内置曲库：均为纯五声/自然音阶原创旋律，MIDI 0 代表休止（延续余音）。
 * stepsPerBar 为一小节内的步数，chords 与 melody 的每小节长度对应 stepsPerBar。
 */
export interface MelodyDefinition {
  id: string
  title: string
  mood: string
  beatSeconds: number
  stepsPerBar: number
  melody: number[][]
  chords: number[][]
}

export const DEFAULT_MELODY_ID = 'winter-waltz'

export const MELODIES: readonly MelodyDefinition[] = [
  {
    id: DEFAULT_MELODY_ID,
    title: '冬夜圆舞曲',
    mood: '三拍子慢圆舞，发条缓缓松开的声音',
    beatSeconds: 0.64,
    stepsPerBar: 3,
    melody: [
      [81, 0, 76],
      [81, 84, 81],
      [79, 76, 79],
      [74, 79, 0],
      [81, 84, 88],
      [86, 84, 81],
      [79, 76, 74],
      [79, 0, 74],
      [76, 81, 84],
      [86, 81, 79],
      [76, 74, 72],
      [74, 76, 72],
    ],
    chords: [
      [57, 64, 69],
      [53, 60, 65],
      [48, 55, 60],
      [55, 59, 62],
      [57, 64, 69],
      [53, 60, 65],
      [48, 55, 60],
      [55, 59, 62],
      [57, 64, 69],
      [53, 60, 65],
      [48, 55, 60],
      [48, 55, 64],
    ],
  },
  {
    id: 'first-snow',
    title: '初雪小步舞',
    mood: '轻快明亮，像雪花落在橱窗灯光里',
    beatSeconds: 0.48,
    stepsPerBar: 3,
    melody: [
      [76, 79, 76],
      [81, 0, 76],
      [79, 76, 74],
      [74, 79, 0],
      [76, 79, 84],
      [84, 81, 79],
      [81, 79, 74],
      [79, 76, 72],
    ],
    chords: [
      [48, 55, 60],
      [57, 64, 69],
      [53, 60, 65],
      [55, 59, 62],
      [48, 55, 60],
      [53, 60, 65],
      [55, 59, 62],
      [48, 55, 64],
    ],
  },
  {
    id: 'fireside-lullaby',
    title: '壁炉摇篮曲',
    mood: '缓慢稀疏的长音，适合深夜听着入睡',
    beatSeconds: 0.8,
    stepsPerBar: 4,
    melody: [
      [76, 0, 72, 0],
      [74, 0, 72, 0],
      [76, 0, 74, 0],
      [72, 0, 0, 0],
      [76, 0, 79, 0],
      [81, 0, 79, 0],
      [76, 0, 74, 0],
      [72, 0, 0, 0],
    ],
    chords: [
      [57, 0, 64, 0],
      [53, 0, 60, 0],
      [55, 0, 62, 0],
      [48, 0, 55, 0],
      [57, 0, 64, 0],
      [53, 0, 65, 0],
      [55, 0, 62, 0],
      [48, 0, 60, 0],
    ],
  },
  {
    id: 'winter-chimes',
    title: '冬日钟声',
    mood: '四拍钟声与清脆高音，像远处的礼拜堂钟琴',
    beatSeconds: 0.56,
    stepsPerBar: 4,
    melody: [
      [79, 0, 76, 79],
      [79, 0, 74, 0],
      [81, 0, 76, 72],
      [76, 0, 79, 0],
      [81, 0, 77, 0],
      [79, 0, 76, 0],
      [74, 0, 79, 0],
      [76, 0, 72, 0],
    ],
    chords: [
      [48, 0, 67, 0],
      [55, 0, 62, 0],
      [57, 0, 69, 0],
      [52, 0, 67, 0],
      [53, 0, 65, 0],
      [48, 0, 67, 0],
      [55, 0, 62, 0],
      [48, 0, 64, 0],
    ],
  },
]

export function getMelodyById(id: string | null | undefined): MelodyDefinition {
  return MELODIES.find((item) => item.id === id) ?? MELODIES[0]
}

export interface TineKey {
  midi: number
  label: string
  noteName: string
}

/** 手弹八音琴键：C5–C6 八个梳齿音 */
export const TINE_KEYS: readonly TineKey[] = [
  { midi: 72, label: 'do', noteName: 'C' },
  { midi: 74, label: 're', noteName: 'D' },
  { midi: 76, label: 'mi', noteName: 'E' },
  { midi: 77, label: 'fa', noteName: 'F' },
  { midi: 79, label: 'sol', noteName: 'G' },
  { midi: 81, label: 'la', noteName: 'A' },
  { midi: 83, label: 'si', noteName: 'B' },
  { midi: 84, label: 'do', noteName: 'C' },
]

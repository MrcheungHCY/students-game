/* HCY Reusable Japanese Manga Character Bank v3.0 (6 Heroes x 3 Poses + 3 Bosses x 2 Poses = 24 RGBA Sprites)
   Neutral fictional Japanese manga names only (zero student names). Drop into any 2D or 3D classroom game! */
window.HCY_MANGA_CHARACTER_BANK = {
  version: '3.0.0',
  heroes: {
    ken:    { id: 'ken',    name: 'Ken · 翠風劍士',    short: 'Ken',    color: '#10b981', auraHex: 0x10b981, slashHex: 0x6ee7b7, paint: ['#10b981', '#fde047', '#ffffff'], cutJp: '奥義・翠風龍閃！！',   cutEn: 'CRITICAL ART · EMERALD DRAGON TEMPEST!', idle: 'sprites/ken_idle.png',    slash: 'sprites/ken_slash.png',    finisher: 'sprites/ken_finisher.png' },
    rin:    { id: 'rin',    name: 'Rin · 水鏡巫女',    short: 'Rin',    color: '#0ea5e9', auraHex: 0x0ea5e9, slashHex: 0x7dd3fc, paint: ['#0ea5e9', '#38bdf8', '#e0f2fe'], cutJp: '秘奥義・蒼水天破！！', cutEn: 'CRITICAL ART · ABYSSAL MIRROR VORTEX!',  idle: 'sprites/rin_idle.png',    slash: 'sprites/rin_slash.png',    finisher: 'sprites/rin_finisher.png' },
    kaito:  { id: 'kaito',  name: 'Kaito · 赤炎拳師',  short: 'Kaito',  color: '#f97316', auraHex: 0xf97316, slashHex: 0xfdba74, paint: ['#ef4444', '#f97316', '#fde047'], cutJp: '超必殺・紅蓮龍皇蹴！！', cutEn: 'CRITICAL ART · CRIMSON DRAGON METEOR!', idle: 'sprites/kaito_idle.png',  slash: 'sprites/kaito_slash.png',  finisher: 'sprites/kaito_finisher.png' },
    hana:   { id: 'hana',   name: 'Hana · 星羽弓手',   short: 'Hana',   color: '#eab308', auraHex: 0xeab308, slashHex: 0xfef08a, paint: ['#eab308', '#22c55e', '#fef9c3'], cutJp: '流星奥義・天星暴雨！！', cutEn: 'CRITICAL ART · CELESTIAL STARLIGHT RAIN!', idle: 'sprites/hana_idle.png',   slash: 'sprites/hana_slash.png',   finisher: 'sprites/hana_finisher.png' },
    raiden: { id: 'raiden', name: 'Raiden · 蒼雷機騎', short: 'Raiden', color: '#3b82f6', auraHex: 0x3b82f6, slashHex: 0x93c5fd, paint: ['#2563eb', '#38bdf8', '#c4b5fd'], cutJp: '神速奥義・蒼雷龍穿！！', cutEn: 'CRITICAL ART · THUNDERBOLT DRAGON DIVE!', idle: 'sprites/raiden_idle.png', slash: 'sprites/raiden_slash.png', finisher: 'sprites/raiden_finisher.png' },
    sakura: { id: 'sakura', name: 'Sakura · 櫻華術師', short: 'Sakura', color: '#ec4899', auraHex: 0xec4899, slashHex: 0xf9a8d4, paint: ['#ec4899', '#fde047', '#fbcfe8'], cutJp: '超新星・櫻華星煌破！！', cutEn: 'CRITICAL ART · BLOSSOM SUPERNOVA BURST!', idle: 'sprites/sakura_idle.png', slash: 'sprites/sakura_slash.png', finisher: 'sprites/sakura_finisher.png' }
  },
  bosses: [
    { id: 'mire',   name: 'MIRE GOLEM · 晶岩巨獸',      auraHex: 0x14b8a6, idle: 'sprites/mire_idle.png',   hit: 'sprites/mire_hit.png' },
    { id: 'chrono', name: 'CHRONO PHANTOM · 時空機神',  auraHex: 0xeab308, idle: 'sprites/chrono_idle.png', hit: 'sprites/chrono_hit.png' },
    { id: 'smog',   name: 'SMOG OVERLORD · 毒霧魔王',   auraHex: 0xa855f7, idle: 'sprites/boss_idle.png',   hit: 'sprites/boss_hit.png' }
  ]
};

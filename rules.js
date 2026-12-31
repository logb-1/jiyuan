/* Blessing Tunnel Tool — clean-room open-source rules.
 * Implements the same DIY data model & validation limits as the reversed
 * x145 "time tunnel" blessing template (pageType 224), but all code here
 * is original and MIT licensed.
 */
(function (global) {
  'use strict';

  const SCHEMA = 'blessing-tunnel/v1';
  const TEMPLATE_TYPE = 'x145_newyear_tunnel';
  const PAGE_TYPE = 224;

  const DEFAULTS = {
    schema: SCHEMA,
    type: TEMPLATE_TYPE,
    pageType: PAGE_TYPE,
    webTitle: '寄愿 · 一笺心意',
    coverHeading: '阖家安康', year: '2027', cover: '一桌家常菜',
    coverNote: '一屋欢笑声', openLabel: '开启祝福',
    theme: 'family', font: 'brush', ink: 'auto', effect: 'star',
    seal: '如意', frame: true, showYear: true, density: 60, speed: 'normal', layout: 'verse',
    bgImage: '', bgOpacity: 75, finale: 'ribbon',
    title: '岁岁团圆', from: '', to: '',
    wishes: ['愿爸妈身体硬朗','孩子们笑声响亮','在外的家人','一路平平安安','回到家推开门','正好赶上开饭'],
    message: '愿咱们一家人，忙时各有收获\n闲时常围一桌，慢慢吃，好好聊',
    music: '',
    musicName: '选择音乐'
  };

  const LIMITS = {
    coverHeading: 24,
    cover: 12,
    openLabel: 8,
    coverNote: 18,
    year: 4,
    wishesMax: 24,
    wishMax: 12,
    title: 8,
    from: 12,
    messageMaxLines: 2,
    messageLine: 18,
    webTitle: 30,
    musicName: 80
  };

  let _seg = null;
  try {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      _seg = new Intl.Segmenter('zh', { granularity: 'grapheme' });
    }
  } catch (_) { /* ignore */ }

  /** Count user-perceived characters (graphemes), same as the original tool. */
  function units(text) {
    const s = String(text == null ? '' : text);
    if (_seg) {
      let n = 0;
      for (const _ of _seg.segment(s)) n++;
      return n;
    }
    return Array.from(s).length;
  }

  function cleanText(value, max, empty) {
    empty = empty === undefined ? '' : empty;
    if (typeof value !== 'string') return empty;
    const v = value.trim();
    return v && units(v) <= max ? v : empty;
  }

  function splitWishes(value) {
    const list = Array.isArray(value) ? value
      : typeof value === 'string' ? value.split(/\r?\n/) : [];
    return list.map(function (s) { return cleanText(s, LIMITS.wishMax); })
      .filter(Boolean).slice(0, LIMITS.wishesMax);
  }

  function musicUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const u = new URL(value.trim());
      if (u.protocol === 'https:' || u.protocol === 'http:') return value.trim();
    } catch (_) { /* ignore */ }
    return '';
  }

  function photoFields(source) {
    source = source || {};
    const url = typeof source.bgImage === 'string' ? source.bgImage.trim() : '';
    let valid = /^data:image\/(?:jpeg|png|webp|gif|avif);base64,/i.test(url);
    if (url && !valid) {
      try { valid = /^https?:$/.test(new URL(url).protocol); }
      catch (_) { valid = false; }
    }
    const level = Number(source.bgOpacity);
    return {
      bgImage: valid ? url : '',
      bgOpacity: Number.isFinite(level) && source.bgOpacity != null
        ? Math.max(0, Math.min(100, Math.round(level))) : 75
    };
  }

  /**
   * Normalize arbitrary input into a valid config. Invalid fields fall back to
   * defaults (mirroring the original template's resilient restore behavior).
   */
  function normalize(raw, defaults) {
    raw = raw || {};
    defaults = defaults || DEFAULTS;
    const music = musicUrl(raw.music);
    const wishes = splitWishes(raw.wishes);
    const pick = (key, options) => options.includes(raw[key]) ? raw[key] : DEFAULTS[key];
    const finale = pick('finale',['river','wall','heart','bloom','goal','ribbon']);
    const messageLines = typeof raw.message === 'string'
      ? raw.message.trim().split(/\r?\n/) : [];
    const messageOk = messageLines.length && messageLines.length <= LIMITS.messageMaxLines
      && messageLines.every(function (line) { return cleanText(line, LIMITS.messageLine); });
    const message = messageOk ? messageLines.join('\n') : defaults.message;
    const year = String(raw.year || '').trim();
    const photo = photoFields(raw);
    return {
      schema: SCHEMA,
      type: TEMPLATE_TYPE,
      pageType: PAGE_TYPE,
      webTitle: cleanText(raw.webTitle, LIMITS.webTitle, defaults.webTitle),
      year: /^[1-9]\d{3}$/.test(year) && Number(year) > 1000 ? year : defaults.year,
      coverHeading: cleanText(raw.coverHeading, LIMITS.coverHeading, defaults.coverHeading),
      openLabel: cleanText(raw.openLabel, LIMITS.openLabel, defaults.openLabel),
      cover: cleanText(raw.cover, LIMITS.cover, defaults.cover),
      coverNote: cleanText(raw.coverNote, LIMITS.coverNote,
        raw.coverNote === '' ? '' : defaults.coverNote),
      title: cleanText(raw.title, LIMITS.title, defaults.title),
      from: cleanText(raw.from, LIMITS.from),
      theme: pick('theme',['moon','spring','red','jade','stars','lotus','family','persimmon','tea','hike','squad','football','run']),
      font: pick('font',['brush','song','kai','sans']),
      ink: pick('ink',['auto','gold','ivory','red','black','green']),
      effect: pick('effect',['lantern','petal','fire','star','snow','meteor','none','confetti']),
      speed: pick('speed',['slow','normal','fast']),
      layout: pick('layout',['verse','scroll','orbit']),
      density: Number.isFinite(+raw.density) ? Math.min(100,Math.max(0,+raw.density)) : 60,
      seal: cleanText(raw.seal,2,raw.seal==null ? DEFAULTS.seal : ''),
      frame: raw.frame !== false, showYear: raw.showYear !== false,
      to: cleanText(raw.to,12), finale,
      wishes: wishes.length ? wishes : defaults.wishes.slice(),
      message: raw.message === '' ? '' : message,
      music: music,
      musicName: music ? cleanText(raw.musicName, LIMITS.musicName, '已选音乐') : defaults.musicName,
      bgImage: photo.bgImage,
      bgOpacity: photo.bgOpacity
    };
  }

  /**
   * Validate raw editor values. Returns [{ field, msg }].
   * Rules match the reversed template's read() + captureConfig() checks.
   */
  function validate(raw) {
    raw = raw || {};
    const errors = [];
    const add = function (field, msg) { errors.push({ field: field, msg: msg }); };
    const get = function (k) { return String(raw[k] == null ? '' : raw[k]).trim(); };

    if (units(get('to'))>12) add('to','收信人最多 12 个字');
    if (units(get('seal'))>2) add('seal','印章最多 2 个字');
    const coverHeading = get('coverHeading');
    if (!coverHeading) add('coverHeading', '封面题字不能为空');
    else if (units(coverHeading) > LIMITS.coverHeading) add('coverHeading', '封面题字最多 24 个字');

    const cover = get('cover');
    if (!cover) add('cover', '上句不能为空');
    else if (units(cover) > LIMITS.cover) add('cover', '上句最多 12 个字');

    const openLabel = get('openLabel');
    if (!openLabel) add('openLabel', '按钮文字不能为空');
    else if (units(openLabel) > LIMITS.openLabel) add('openLabel', '按钮文字最多 8 个字');

    if (units(get('coverNote')) > LIMITS.coverNote) add('coverNote', '下句最多 18 个字');

    const year = get('year');
    if (!/^[1-9]\d{3}$/.test(year) || Number(year) <= 1000) {
      add('year', '请填写四位数的迎接年份，如 2027');
    }

    const wishLines = (Array.isArray(raw.wishes) ? raw.wishes : String(raw.wishes || '').split(/\r?\n/))
      .map(function (s) { return String(s).trim(); }).filter(Boolean);
    if (!wishLines.length || wishLines.length > LIMITS.wishesMax) {
      add('wishes', '请填写 1 到 24 句祝福短句，每行一句');
    } else {
      const idx = wishLines.findIndex(function (s) { return units(s) > LIMITS.wishMax; });
      if (idx >= 0) add('wishes', '第 ' + (idx + 1) + ' 句祝福短句超过 12 个字');
    }

    const title = get('title');
    if (!title) add('title', '结尾大字不能为空');
    else if (units(title) > LIMITS.title) add('title', '结尾大字最多 8 个字');

    if (units(get('from')) > LIMITS.from) add('from', '落款最多 12 个字');

    if (get('message')) {
      const msg = String(raw.message == null ? '' : raw.message).trim();
      const lines = msg ? msg.split(/\r?\n/) : [];
      if (!msg || lines.length > LIMITS.messageMaxLines ||
          lines.some(function (s) { return !s.trim() || units(s) > LIMITS.messageLine; })) {
        add('message', '请填写结尾祝福，最多两行，每行 18 个字');
      }
    }

    if (units(get('webTitle')) > LIMITS.webTitle) add('webTitle', '网页标题最多 30 个字');

    const music = get('music');
    if (music && !musicUrl(music)) add('music', '背景音乐需为 http(s) 链接');

    return errors;
  }

  /**
   * Map an "original platform" JSON (templateDate / getV2ContentById response /
   * slides+config body) into our flat config. Only pageType 224 is accepted.
   */
  function unwrapOriginal(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('不是有效的 JSON 对象');

    const data = (obj.data && typeof obj.data === 'object') ? obj.data : obj;
    let body = data.content !== undefined ? data.content : data;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (_) { /* keep */ }
    }
    if (!body || typeof body !== 'object') throw new Error('无法识别的文件格式');
    const saved = body.config || (Array.isArray(body.slides) && body.slides[0]) || body;
    const types = [data.pageType, body.pageType, saved && saved.pageType]
      .filter(function (v) { return v != null && v !== ''; });
    if (types.length && !types.every(function (v) { return Number(v) === PAGE_TYPE; })) {
      throw new Error('目前只支持 pageType 224 / x145_newyear_tunnel 模板');
    }
    if (saved && saved.type && saved.type !== TEMPLATE_TYPE) {
      throw new Error('目前只支持 x145_newyear_tunnel 模板');
    }
    if (!saved || (!Array.isArray(saved.wishes) && !saved.coverHeading)) {
      throw new Error('文件里没有可导入的祝福字段');
    }
    return saved;
  }

  global.BlessingRules = {
    SCHEMA: SCHEMA,
    TEMPLATE_TYPE: TEMPLATE_TYPE,
    PAGE_TYPE: PAGE_TYPE,
    DEFAULTS: DEFAULTS,
    LIMITS: LIMITS,
    units: units,
    normalize: normalize,
    validate: validate,
    unwrapOriginal: unwrapOriginal,
    splitWishes: splitWishes,
    photoFields: photoFields,
    musicUrl: musicUrl
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   Project media helpers — shared by the home page (script.js) and the project pages (project.js).
   Turns the entries in a project's `media` list (projects.js) into
   { type: 'image' | 'video' | 'youtube' | 'vimeo' | 'drive', src | id, poster, caption, thumb }.
   ============================================================ */
(function () {
  'use strict';

  function youTubeId(str) {
    if (!str) return '';
    const m = String(str).match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(str) ? str : '';
  }

  function vimeoId(str) {
    if (!str) return '';
    const m = String(str).match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return m[1];
    return /^\d+$/.test(str) ? str : '';
  }

  function driveId(str) {
    if (!str) return '';
    const m = String(str).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]{20,})/);
    return m ? m[1] : '';
  }

  // Turn strings / loose objects into { type, src|id, poster, caption, thumb }
  function normalizeMedia(item) {
    if (!item) return null;
    if (typeof item === 'string') item = { src: item };
    const out = { caption: item.caption || '', poster: item.poster || '', alt: item.alt || '' };
    const src = item.src || item.url || '';
    let type = (item.type || '').toLowerCase();

    if (!type) {
      if (driveId(src)) type = 'drive';
      else if (youTubeId(src) && /youtu/.test(src)) type = 'youtube';
      else if (vimeoId(src) && /vimeo/.test(src)) type = 'vimeo';
      else if (/\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(src)) type = 'video';
      else type = 'image';
    }

    // Google Drive: { type: 'drive', id | src, kind: 'image' | 'video' }.
    // A bare Drive link is treated as a video (Drive's player also shows images).
    if (type === 'drive') {
      const id = item.id || driveId(src);
      if (!id) return null;
      const thumb = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600';
      if ((item.kind || '').toLowerCase() === 'image') {
        type = 'image';
        out.type = 'image';
        out.src = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w2400';
        out.thumb = item.thumb || thumb;
        return out;
      }
      out.type = 'drive';
      out.id = id;
      out.thumb = item.thumb || item.poster || thumb;
      return out;
    }

    out.type = type;
    if (type === 'youtube') {
      out.id = youTubeId(item.id || src);
      if (!out.id) return null;
      out.thumb = item.thumb || 'https://i.ytimg.com/vi/' + out.id + '/hqdefault.jpg';
    } else if (type === 'vimeo') {
      out.id = vimeoId(item.id || src);
      if (!out.id) return null;
      out.thumb = item.thumb || '';
    } else {
      if (!src) return null;
      out.src = src;
      out.thumb = item.thumb || (type === 'image' ? src : out.poster);
    }
    return out;
  }

  window.VBMedia = {
    youTubeId: youTubeId,
    vimeoId: vimeoId,
    driveId: driveId,
    normalizeMedia: normalizeMedia
  };
})();

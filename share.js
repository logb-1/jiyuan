(function(){
  function b64urlEncode(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(str) {
    const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function encodeShare(obj) {
    const json = JSON.stringify(obj);
    if (typeof CompressionStream !== 'undefined') {
      try {
        const cs = new CompressionStream('deflate-raw');
        const writer = cs.writable.getWriter();
        writer.write(new TextEncoder().encode(json));
        writer.close();
        const buf = await new Response(cs.readable).arrayBuffer();
        return 'z' + b64urlEncode(new Uint8Array(buf));
      } catch (_) { /* fall through */ }
    }
    return 'j' + b64urlEncode(new TextEncoder().encode(json));
  }
  async function decodeShare(payload) {
    const kind = payload[0];
    const bytes = b64urlDecode(payload.slice(1));
    let json;
    if (kind === 'z') {
      if (typeof DecompressionStream === 'undefined') throw new Error('浏览器不支持解压分享数据');
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      json = await new Response(ds.readable).text();
    } else if (kind === 'j') {
      json = new TextDecoder().decode(bytes);
    } else {
      throw new Error('未知的分享格式');
    }
    return JSON.parse(json);
  }

  window.Share={encodeShare,decodeShare};
})();
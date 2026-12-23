// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: () => globalThis.Math,
      AC: Function.prototype.call.bind(DataView.prototype.setUint32),
      AD: x0 => x0.devicePixelRatio,
      AE: x0 => x0.computedStyleMap(),
      AF: x0 => x0.clientX,
      AG: x0 => x0.hash,
      AH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      AI: x0 => new WeakRef(x0),
      AJ: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      AK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      AL: x0 => x0.type,
      AM: x0 => x0.frameCount,
      AN: (x0,x1) => { x0.type = x1 },
      B: s => printToConsole(s),
      BB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      BC: Function.prototype.call.bind(DataView.prototype.setInt16),
      BD: x0 => x0.height,
      BE: (x0,x1) => x0.get(x1),
      BF: x0 => x0.changedTouches,
      BG: x0 => x0.state,
      BH: x0 => x0.readText(),
      BI: x0 => x0.deref(),
      BJ: (x0,x1,x2,x3) => x0.dart_sqlite3_db_config_int(x1,x2,x3),
      BK: (x0,x1) => x0.getRandomValues(x1),
      BL: x0 => x0.response,
      BM: x0 => x0.selectedTrack,
      BN: x0 => x0.userAgent,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: b => !!b,
      CC: Function.prototype.call.bind(DataView.prototype.setUint16),
      CD: x0 => x0.width,
      CE: (o, p) => p in o,
      CF: x0 => x0.key,
      CG: (x0,x1) => x0.go(x1),
      CH: x0 => x0.clipboard,
      CI: () => globalThis.WeakRef,
      CJ: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      CK: () => globalThis.crypto,
      CL: (x0,x1) => { x0.responseType = x1 },
      CM: x0 => x0.completed,
      CN: (x0,x1) => x0.querySelector(x1),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: () => globalThis.document,
      DC: Function.prototype.call.bind(DataView.prototype.setUint8),
      DD: x0 => x0.screen,
      DE: (x0,x1) => { x0.textContent = x1 },
      DF: x0 => x0.identifier,
      DG: (x0,x1) => x0.querySelectorAll(x1),
      DH: (x0,x1) => x0.writeText(x1),
      DI: (a, i) => a.splice(i, 1),
      DJ: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      DK: l => new DataView(new ArrayBuffer(l)),
      DL: x0 => x0.vendor,
      DM: x0 => x0.ready,
      DN: (x0,x1) => x0.append(x1),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EC: Function.prototype.call.bind(DataView.prototype.setInt8),
      ED: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EF: x0 => x0.touches,
      EG: (x0,x1) => x0.requestAnimationFrame(x1),
      EH: x0 => x0.unlock(),
      EI: a => a.pop(),
      EJ: x0 => x0.sqlite3_initialize(),
      EK: () => globalThis.WebAssembly,
      EL: x0 => x0.navigator,
      EM: x0 => x0.tracks,
      EN: (x0,x1) => { x0.id = x1 },
      F: () => new Error().stack,
      FB: (x0,x1) => x0.focus(x1),
      FC: Function.prototype.call.bind(DataView.prototype.getInt8),
      FD: x0 => x0.tabIndex,
      FE: x0 => x0.matches,
      FF: x0 => x0.pressure,
      FG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FH: (x0,x1) => x0.lock(x1),
      FI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      FJ: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      FK: x0 => x0.href,
      FL: () => globalThis.window,
      FM: () => globalThis.window.ImageDecoder,
      FN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: s => JSON.stringify(s),
      GB: () => ({}),
      GC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      GD: (x0,x1) => x0.contains(x1),
      GE: (x0,x1) => x0.matchMedia(x1),
      GF: x0 => x0.tiltY,
      GG: x0 => x0.now(),
      GH: x0 => x0.orientation,
      GI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      GJ: (x0,x1) => new URL(x0,x1),
      GK: x0 => x0.pathname,
      GL: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      GM: (x0,x1,x2) => x0.insertBefore(x1,x2),
      GN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (o, p, v) => o[p] = v,
      HC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.activeElement,
      HE: x0 => x0.matches,
      HF: x0 => x0.tiltX,
      HG: x0 => x0.performance,
      HH: (x0,x1) => x0.querySelector(x1),
      HI: (o, p) => p in o,
      HJ: (x0,x1) => globalThis.fetch(x0,x1),
      HK: (x0,x1) => x0.openCursor(x1),
      HL: x0 => x0.arrayBuffer(),
      HM: x0 => x0.id,
      HN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: () => [],
      IC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.parentNode,
      IE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      IF: x0 => x0.pointerType,
      IG: (d, digits) => d.toFixed(digits),
      IH: (x0,x1) => { x0.title = x1 },
      II: x0 => x0.groups,
      IJ: (x0,x1) => x0.sqlite3session_delete(x1),
      IK: x0 => x0.arrayBuffer(),
      IL: (x0,x1) => x0.transferFromImageBitmap(x1),
      IM: x0 => x0.offsetHeight,
      IN: (x0,x1) => { x0.onerror = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (a, i) => a.push(i),
      JC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.tagName,
      JE: f => f.dartFunction,
      JF: x0 => x0.pointerId,
      JG: x0 => x0.maxHeight,
      JH: (x0,x1) => x0.vibrate(x1),
      JI: (x0,x1,x2) => x0.transaction(x1,x2),
      JJ: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      JK: () => globalThis.Blob,
      JL: x0 => x0.rasterEndMilliseconds,
      JM: x0 => x0.offsetWidth,
      JN: (x0,x1) => { x0.oncancel = x1 },
      K: o => o,
      KB: x0 => new Int8Array(x0),
      KC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.target,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: x0 => x0.getCoalescedEvents(),
      KG: x0 => x0.maxWidth,
      KH: x0 => x0.arrayBuffer(),
      KI: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      KJ: (x0,x1) => x0.unregister(x1),
      KK: x0 => x0.value,
      KL: x0 => x0.rasterStartMilliseconds,
      KM: x0 => x0.stopPropagation(),
      KN: (x0,x1) => { x0.onchange = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      LC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientY,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LF: s => s.trimLeft(),
      LG: x0 => x0.minHeight,
      LH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      LI: x0 => x0.abort(),
      LJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LK: x0 => x0.key,
      LL: x0 => x0.imageBitmaps,
      LM: x0 => x0.disabled,
      LN: x0 => globalThis.URL.createObjectURL(x0),
      M: x0 => x0.index,
      MB: x0 => new Uint8Array(x0),
      MC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.clientX,
      ME: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      MF: s => s.toUpperCase(),
      MG: x0 => x0.minWidth,
      MH: x0 => x0.status,
      MI: x0 => x0.commit(),
      MJ: x0 => new FinalizationRegistry(x0),
      MK: x0 => x0.continue(),
      ML: (x0,x1) => { x0.height = x1 },
      MM: (x0,x1) => { x0.min = x1 },
      MN: x0 => x0.type,
      N: o => String(o),
      NB: x0 => new Uint8ClampedArray(x0),
      NC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.addEventListener(x1,x2),
      NE: (o, i) => o[i],
      NF: x0 => x0.pop(),
      NG: (x0,x1) => x0.removeProperty(x1),
      NH: (x0,x1) => x0.fetch(x1),
      NI: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      NJ: () => globalThis.FinalizationRegistry,
      NK: x0 => x0.error,
      NL: (x0,x1) => { x0.width = x1 },
      NM: (x0,x1) => { x0.max = x1 },
      NN: x0 => x0.lastModified,
      O: o => o === undefined,
      OB: x0 => new Int16Array(x0),
      OC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      OE: o => o.length,
      OF: x0 => x0.flags,
      OG: (x0,x1) => x0.add(x1),
      OH: x0 => x0.content,
      OI: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      OJ: (x0,x1) => x0.sqlite3changeset_finalize(x1),
      OK: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      OL: x0 => x0.convertToBlob(),
      OM: (x0,x1) => { x0.disabled = x1 },
      ON: x0 => x0.size,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Uint16Array(x0),
      PC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      PD: (x0,x1) => x0.closest(x1),
      PE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      PF: (a, s) => a.join(s),
      PG: x0 => x0.data,
      PH: x0 => x0.document,
      PI: (x0,x1) => { x0.onerror = x1 },
      PJ: x0 => x0.exports,
      PK: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      PL: (x0,x1,x2) => new ImageData(x0,x1,x2),
      PM: (x0,x1) => { x0.scrollLeft = x1 },
      PN: x0 => x0.name,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Int32Array(x0),
      QC: (x0,x1) => x0.querySelector(x1),
      QD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      QE: x0 => x0.language,
      QF: (x0,x1) => x0.error(x1),
      QG: (x0,x1) => x0.removeAttribute(x1),
      QH: () => typeof dartUseDateNowForTicks !== "undefined",
      QI: x0 => new DOMException(x0),
      QJ: x0 => x0.call(),
      QK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QL: (x0,x1) => x0.getContext(x1),
      QM: (x0,x1) => { x0.spellcheck = x1 },
      QN: (x0,x1) => x0.item(x1),
      R: o => o,
      RB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      RC: (x0,x1) => x0.item(x1),
      RD: (handle) => clearTimeout(handle),
      RE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      RF: () => globalThis.console,
      RG: (x0,x1) => { x0.value = x1 },
      RH: () => Date.now(),
      RI: x0 => x0.error,
      RJ: x0 => x0.instance,
      RK: x0 => x0.result,
      RL: (x0,x1) => new OffscreenCanvas(x0,x1),
      RM: (x0,x1) => { x0.disabled = x1 },
      RN: x0 => x0.length,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Uint32Array(x0),
      SC: x0 => x0.length,
      SD: x0 => x0.maxTouchPoints,
      SE: () => globalThis.window.FinalizationRegistry,
      SF: s => s.trimRight(),
      SG: (x0,x1) => { x0.value = x1 },
      SH: () => 1000 * performance.now(),
      SI: (x0,x1) => { x0.onabort = x1 },
      SJ: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      SK: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      SL: x0 => x0.allocationSize(),
      SM: x0 => x0.canvasKitMaximumSurfaces,
      SN: x0 => x0.files,
      T: o => o instanceof RegExp,
      TB: x0 => new Float32Array(x0),
      TC: (x0,x1) => x0.querySelectorAll(x1),
      TD: x0 => x0.platform,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TF: x0 => x0.blur(),
      TG: x0 => x0.value,
      TH: x0 => new Uint8Array(x0),
      TI: (x0,x1) => { x0.oncomplete = x1 },
      TJ: (o, p, v) => o[p] = v,
      TK: x0 => x0.length,
      TL: (x0,x1) => x0.copyTo(x1),
      TM: x0 => x0.hostElement,
      TN: x0 => x0.target,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.getAttribute(x1),
      UD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      UE: x0 => new window.FinalizationRegistry(x0),
      UF: x0 => x0.button,
      UG: x0 => x0.selectionDirection,
      UH: (x0,x1,x2) => x0.slice(x1,x2),
      UI: (x0,x1) => x0.objectStore(x1),
      UJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UK: (x0,x1) => x0.get(x1),
      UL: (x0,x1) => { x0.height = x1 },
      UM: x0 => x0.location,
      UN: (x0,x1) => x0.replaceChildren(x1),
      V: o => o,
      VB: x0 => new Float64Array(x0),
      VC: x0 => x0.remove(),
      VD: Date.now,
      VE: (x0,x1) => x0.unregister(x1),
      VF: (x0,x1) => x0.prepend(x1),
      VG: x0 => x0.selectionStart,
      VH: (x0,x1) => x0.decode(x1),
      VI: x0 => x0.buffer,
      VJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      VK: (x0,x1) => x0.index(x1),
      VL: (x0,x1) => { x0.width = x1 },
      VM: (x0,x1) => x0.getModifierState(x1),
      VN: (x0,x1,x2) => x0.setAttribute(x1,x2),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      WC: (x0,x1) => x0.appendChild(x1),
      WD: (x0,x1) => x0.contains(x1),
      WE: x0 => x0.preventDefault(),
      WF: x0 => x0.parentElement,
      WG: x0 => x0.selectionEnd,
      WH: (x0,x1) => x0.adoptText(x1),
      WI: (x0,x1) => x0.sqlite3_errstr(x1),
      WJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      WK: x0 => x0.openKeyCursor(),
      WL: (x0,x1) => x0.toDataURL(x1),
      WM: x0 => x0.metaKey,
      WN: (x0,x1) => { x0.accept = x1 },
      X: x0 => x0.dotAll,
      XB: x0 => new ArrayBuffer(x0),
      XC: (x0,x1) => x0.append(x1),
      XD: (decoder, codeUnits) => decoder.decode(codeUnits),
      XE: x0 => x0.parent,
      XF: x0 => x0.innerHeight,
      XG: x0 => x0.value,
      XH: x0 => x0.first(),
      XI: (x0,x1) => x0.sqlite3_errmsg(x1),
      XJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      XK: x0 => x0.primaryKey,
      XL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      XM: x0 => x0.altKey,
      XN: (x0,x1) => { x0.multiple = x1 },
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      YC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      YD: () => new TextDecoder("utf-8", {fatal: true}),
      YE: x0 => x0.timeStamp,
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.selectionDirection,
      YH: x0 => x0.next(),
      YI: (x0,x1) => x0.sqlite3_error_offset(x1),
      YJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      YK: (x0,x1,x2) => x0.open(x1,x2),
      YL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      YM: x0 => x0.ctrlKey,
      YN: (x0,x1) => { x0.type = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (x0,x1,x2) => new DataView(x0,x1,x2),
      ZC: x0 => x0.style,
      ZD: () => new TextDecoder("utf-8", {fatal: false}),
      ZE: (x0,x1) => x0.hasAttribute(x1),
      ZF: x0 => x0.height,
      ZG: x0 => x0.selectionStart,
      ZH: x0 => x0.current(),
      ZI: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      ZJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      ZK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZL: (x0,x1) => x0.getContext(x1),
      ZM: x0 => x0.isComposing,
      ZN: (x0,x1,x2) => x0.addEventListener(x1,x2),
      a: x0 => x0.multiline,
      aB: (o, p) => o[p],
      aC: x0 => x0.debugShowSemanticsNodes,
      aD: (a, i, v) => a[i] = v,
      aE: x0 => x0.type,
      aF: x0 => x0.width,
      aG: x0 => x0.selectionEnd,
      aH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      aI: (x0,x1) => x0.sqlite3_close_v2(x1),
      aJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      aK: (x0,x1) => { x0.onupgradeneeded = x1 },
      aL: x0 => x0.displayHeight,
      aM: x0 => x0.code,
      aN: (x0,x1) => x0.removeChild(x1),
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      bC: (x0,x1) => x0.warn(x1),
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: (x0,x1) => x0.getModifierState(x1),
      bF: x0 => x0.clientHeight,
      bG: (x0,x1) => { x0.name = x1 },
      bH: x0 => x0.v8BreakIterator,
      bI: (x0,x1) => x0.sqlite3_changes(x1),
      bJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      bK: x0 => ({autoIncrement: x0}),
      bL: x0 => x0.format,
      bM: x0 => x0.repeat,
      bN: x0 => x0.firstChild,
      c: () => globalThis.Promise.resolve(),
      cB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      cC: x0 => x0.console,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.buttons,
      cF: x0 => x0.clientWidth,
      cG: (x0,x1) => { x0.placeholder = x1 },
      cH: () => globalThis.Intl,
      cI: (x0,x1) => x0.sqlite3_finalize(x1),
      cJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      cK: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      cL: x0 => x0.height,
      cM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      d: (x0,x1) => x0.then(x1),
      dB: o => o.byteOffset,
      dC: () => globalThis.window,
      dD: (s) => +s,
      dE: x0 => x0.ctrlKey,
      dF: x0 => x0.isConnected,
      dG: (x0,x1) => { x0.autocomplete = x1 },
      dH: (x0,x1) => x0.segment(x1),
      dI: (x0,x1) => x0.sqlite3_reset(x1),
      dJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dK: x0 => ({unique: x0}),
      dL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      dM: (x0,x1) => x0.canShare(x1),
      dN: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      e: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      eB: o => o.buffer,
      eC: (o, c) => o instanceof c,
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.getBoundingClientRect(),
      eF: x0 => x0.head,
      eG: (x0,x1) => { x0.type = x1 },
      eH: x0 => x0.index,
      eI: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      eJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      eK: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      eL: x0 => x0.data,
      eM: (x0,x1) => x0.share(x1),
      eN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      f: (x0,x1) => x0.didCreateEngineInitializer(x1),
      fB: Function.prototype.call.bind(DataView.prototype.getUint8),
      fC: (x0,x1) => x0[x1],
      fD: s => s.trim(),
      fE: x0 => x0.y,
      fF: (x0,x1) => { x0.content = x1 },
      fG: (x0,x1) => { x0.name = x1 },
      fH: x0 => x0.next(),
      fI: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      fJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      fK: (x0,x1) => x0.createObjectStore(x1),
      fL: x0 => x0.naturalHeight,
      fM: x0 => x0.message,
      fN: x0 => ({type: x0}),
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: (b, o) => new DataView(b, o),
      gC: x0 => x0.length,
      gD: x0 => x0.classList,
      gE: x0 => x0.x,
      gF: (x0,x1) => { x0.name = x1 },
      gG: (x0,x1) => { x0.placeholder = x1 },
      gH: x0 => x0.value,
      gI: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      gJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gK: x0 => x0.oldVersion,
      gL: x0 => x0.naturalWidth,
      gM: x0 => x0.name,
      gN: (x0,x1) => new Blob(x0,x1),
      h: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      hB: (b, o, l) => new DataView(b, o, l),
      hC: (string, token) => string.split(token),
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.top,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: (x0,x1) => { x0.scrollTop = x1 },
      hH: x0 => x0.done,
      hI: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      hJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hK: () => globalThis.indexedDB,
      hL: x0 => x0.displayWidth,
      hM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      hN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      i: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      iB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      iC: o => o instanceof Array,
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.left,
      iF: x0 => x0.firstChild,
      iG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      iH: (o, m, a) => o[m].apply(o, a),
      iI: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      iJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      iK: (x0,x1) => x0.delete(x1),
      iL: x0 => x0.width,
      iM: (x0,x1) => x0.createElement(x1),
      iN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      j: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      jC: (a, i) => a[i],
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.scrollTop,
      jF: x0 => x0.viewConstraints,
      jG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      jH: x0 => x0.iterator,
      jI: x0 => globalThis.Number(x0),
      jJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jK: (x0,x1) => x0.getKey(x1),
      jL: x0 => globalThis.fetch(x0),
      jM: x0 => x0.click(),
      jN: (x0,x1) => { x0.draggable = x1 },
      k: x0 => new Promise(x0),
      kB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      kC: a => a.length,
      kD: x0 => x0.body,
      kE: x0 => x0.offsetTop,
      kF: x0 => x0.hostElement,
      kG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      kH: () => globalThis.Symbol,
      kI: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      kJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      kK: (x0,x1) => ({name: x0,length: x1}),
      kL: x0 => x0.arrayBuffer(),
      kM: x0 => x0.remove(),
      kN: x0 => x0.extraAssets,
      l: (x0,x1,x2) => x0.call(x1,x2),
      lB: (t, s) => t.set(s),
      lC: (x0,x1) => x0.test(x1),
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.scrollLeft,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: x0 => x0.keyCode,
      lH: (x0,x1) => new Intl.Segmenter(x0,x1),
      lI: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      lJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      lK: (x0,x1) => x0.update(x1),
      lL: x0 => x0.close(),
      lM: (o, a) => o + a,
      lN: x0 => x0.fontManifest,
      m: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      mB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      mC: x0 => x0.userAgent,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.offsetLeft,
      mF: x0 => ({runApp: x0}),
      mG: (x0,x1) => x0.scrollIntoView(x1),
      mH: x0 => x0.Segmenter,
      mI: (x0,x1) => x0.sqlite3_column_count(x1),
      mJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mK: x0 => x0.name,
      mL: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      mM: x0 => x0.children,
      mN: x0 => x0.assetManifest,
      n: x0 => new Array(x0),
      nB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      nC: x0 => x0.navigator,
      nD: x0 => x0.disconnect(),
      nE: x0 => x0.offsetParent,
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: x0 => x0.multiViewEnabled,
      nH: x0 => x0.buffer,
      nI: (x0,x1) => x0.sqlite3_step(x1),
      nJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      nK: x0 => globalThis.IDBKeyRange.only(x0),
      nL: (x0,x1) => x0.createImageBitmap(x1),
      nM: x0 => x0.body,
      nN: x0 => x0.buildConfig,
      o: o => [o],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      oC: Function.prototype.call.bind(String.prototype.toLowerCase),
      oD: x0 => new Intl.Locale(x0),
      oE: x0 => x0.offsetY,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: (x0,x1) => x0.replaceWith(x1),
      oH: x0 => x0.wasmMemory,
      oI: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      oJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oK: (x0,x1,x2) => x0.put(x1,x2),
      oL: x0 => new Blob(x0),
      oM: (x0,x1) => { x0.download = x1 },
      oN: x0 => x0.length,
      p: (o0, o1) => [o0, o1],
      pB: Function.prototype.call.bind(DataView.prototype.getUint32),
      pC: Object.is,
      pD: x0 => x0.region,
      pE: x0 => x0.offsetX,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: (x0,x1) => { x0.className = x1 },
      pH: () => globalThis.window._flutter_skwasmInstance,
      pI: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      pJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pK: (x0,x1) => x0.put(x1),
      pL: x0 => x0.close(),
      pM: (x0,x1) => { x0.display = x1 },
      pN: x0 => x0.getReader(),
      q: (o0, o1, o2) => [o0, o1, o2],
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      qC: x0 => x0.vendor,
      qD: x0 => x0.script,
      qE: (o, p, r) => o.replace(p, () => r),
      qF: o => o.byteLength,
      qG: (x0,x1) => { x0.tabIndex = x1 },
      qH: () => new TextDecoder(),
      qI: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      qJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qK: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      qL: (x0,x1) => { x0.src = x1 },
      qM: x0 => x0.style,
      qN: x0 => x0.value,
      r: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      rB: Function.prototype.call.bind(DataView.prototype.getInt32),
      rC: (x0,x1) => x0.createTextNode(x1),
      rD: x0 => x0.language,
      rE: (o, p, r) => o.replaceAll(p, () => r),
      rF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      rG: (x0,x1) => { x0.action = x1 },
      rH: (map, o, v) => map.set(o, v),
      rI: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      rJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      rK: (a, s, e) => a.slice(s, e),
      rL: x0 => x0.duration,
      rM: (x0,x1) => { x0.href = x1 },
      rN: x0 => x0.done,
      s: (x0,x1,x2) => { x0[x1] = x2 },
      sB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      sC: (x0,x1) => { x0.id = x1 },
      sD: x0 => x0.languages,
      sE: x0 => x0.deltaMode,
      sF: x0 => x0.history,
      sG: (x0,x1) => { x0.method = x1 },
      sH: (map, o) => map.get(o),
      sI: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      sJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      sK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sL: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      sM: () => globalThis.document,
      sN: x0 => x0.read(),
      t: (o, p) => o[p],
      tB: o => o instanceof Uint16Array,
      tC: (x0,x1) => { x0.nonce = x1 },
      tD: (x0,x1) => x0.observe(x1),
      tE: x0 => x0.deltaY,
      tF: x0 => x0.search,
      tG: (x0,x1) => { x0.noValidate = x1 },
      tH: () => new WeakMap(),
      tI: x0 => globalThis.BigInt(x0),
      tJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      tK: x0 => new Blob(x0),
      tL: (x0,x1) => x0.decode(x1),
      tM: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      tN: x0 => x0.body,
      u: () => globalThis,
      uB: Function.prototype.call.bind(DataView.prototype.getUint16),
      uC: x0 => x0.nonce,
      uD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uE: x0 => x0.deltaX,
      uF: x0 => x0.location,
      uG: x0 => x0.click(),
      uH: x0 => x0.debugSkipFontRetryDelay,
      uI: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      uJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      uK: () => new FileReader(),
      uL: x0 => x0.image,
      uM: (x0,x1) => ({files: x0,text: x1}),
      uN: x0 => x0.assetBase,
      v: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vB: o => o instanceof Int16Array,
      vC: () => globalThis.window.flutterConfiguration,
      vD: x0 => new ResizeObserver(x0),
      vE: x0 => x0.wheelDeltaY,
      vF: x0 => x0.pathname,
      vG: (x0,x1) => x0.getElementsByClassName(x1),
      vH: (x0,x1,x2) => x0.set(x1,x2),
      vI: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      vJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      vK: (x0,x1) => x0.readAsArrayBuffer(x1),
      vL: x0 => x0.close(),
      vM: (x0,x1) => ({files: x0,title: x1}),
      vN: x0 => x0.loader,
      w: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wB: Function.prototype.call.bind(DataView.prototype.getInt16),
      wC: (x0,x1) => x0.attachShadow(x1),
      wD: (x0,x1) => x0.getPropertyValue(x1),
      wE: x0 => x0.wheelDeltaX,
      wF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      wG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      wH: x0 => x0.fontFallbackBaseUrl,
      wI: (x0,x1) => x0.dart_sqlite3_free(x1),
      wJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wK: x0 => x0.result,
      wL: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      wM: x0 => ({files: x0}),
      wN: () => globalThis._flutter,
      x: (x0,x1) => ({addView: x0,removeView: x1}),
      xB: o => o instanceof Uint8ClampedArray,
      xC: (x0,x1) => x0.createElement(x1),
      xD: x0 => globalThis.parseFloat(x0),
      xE: x0 => x0.bottom,
      xF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      xG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      xH: (handle) => clearInterval(handle),
      xI: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      xJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      xK: () => new XMLHttpRequest(),
      xL: x0 => new window.ImageDecoder(x0),
      xM: (x0,x1) => ({title: x0,text: x1}),
      y: (l, r) => l === r,
      yB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      yC: x0 => x0.scale,
      yD: (x0,x1) => x0.getComputedStyle(x1),
      yE: x0 => x0.right,
      yF: o => Object.keys(o),
      yG: (x0,x1) => x0.dispatchEvent(x1),
      yH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      yI: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      yJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      yK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      yL: x0 => x0.name,
      yM: () => ({}),
      z: x0 => x0.random(),
      zB: Function.prototype.call.bind(DataView.prototype.setInt32),
      zC: x0 => x0.visualViewport,
      zD: x0 => x0.documentElement,
      zE: x0 => x0.clientY,
      zF: x0 => x0.state,
      zG: (x0,x1) => x0.createEvent(x1),
      zH: () => Date.now(),
      zI: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      zJ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zK: x0 => x0.send(),
      zL: x0 => x0.repetitionCount,
      zM: (x0,x1,x2) => new File(x0,x1,x2),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}

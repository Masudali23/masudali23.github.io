Reads QR codes in browsers that can't do it themselves (Safari, Firefox, Chrome on Windows): lib/core/services/scanner_web.dart.

zxing-wasm 3.1.3 from npm, unchanged:
  dist/iife/reader/index.js      -> zxing_reader.js
  dist/reader/zxing_reader.wasm  -> zxing_reader.wasm   sha256 2ebda08a93eea3efcd8399cda6b276e6a0b1de4fec60b4d8988a047de4c6d1ba

Keep it at the version mobile_scanner pins (lib/src/web/web_library_versions.dart in that package); test/scanner_vendor_test.dart checks it.

Licences: zxing-wasm MIT (LICENSE-zxing-wasm.txt); ZXing-C++ (commit a17fd9dc65d6aa0dd2f660fdfca7a6a6613d938f), which is
compiled into the .wasm, Apache 2.0 (LICENSE-zxing-cpp.txt).

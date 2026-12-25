Reads bills and payment screenshots in a browser: lib/core/services/ocr_web.dart. Nothing of a picture leaves the device.

Loaded from our own site the first time somebody scans something (about 1.9 MB with the server's compression, 4.4 MB unpacked), then kept.

From npm, unchanged:
  tesseract.js 7.0.0        dist/worker.min.js                  -> worker.min.js                       111 KB
  tesseract.js-core 7.0.0   tesseract-core-simd-lstm.wasm.js    (every browser since 2021, iOS 16.4)   3.9 MB
  tesseract.js-core 7.0.0   tesseract-core-lstm.wasm.js         (older ones, e.g. iOS 15)              3.9 MB
A browser downloads one of the two cores. ocr_web.dart talks to the worker itself, so tesseract.min.js isn't needed.

  eng.traineddata           418 KB, English, "fast" (tesseract-ocr/tessdata_fast 4.1.0, Apache 2.0), CHANGED: its word list
                            (lstm-word-dawg, 3.7 MB) was taken out. On test receipts and bills it reads the same without.
                            Made with Tesseract's own tool from the original file
                            (sha256 7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2):
                              combine_tessdata -u eng.traineddata eng.  &&  rm eng.lstm-word-dawg  &&  combine_tessdata eng.

sha256
  576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d  worker.min.js
  c58b46a4c796c0b8afccf77591d5b875b6896b45d402bbce8caa6f5362447b38  tesseract-core-simd-lstm.wasm.js
  eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680  tesseract-core-lstm.wasm.js
  59e8362f8d83592cbebb4cf3dedb17e291af753767527bd32985791650818dbb  eng.traineddata

Licences: tesseract.js, tesseract.js-core, Tesseract and the English data are Apache 2.0 (LICENSE-Apache-2.0.txt); the libraries inside
them are in LICENSES-libraries.txt.

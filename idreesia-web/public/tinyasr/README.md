# TinyASR, for dictating letters

Correspondence → Log a Letter turns speech into text with [TinyASR](https://github.com/dkaraush/tinyasr), in the user's browser. The audio never leaves their computer. The code that uses these files is `imports/ui/modules/correspondence/log-letter/use-dictation.ts`.

- `worker.js` loads the engine and the model of one language, and recognizes the speech.
- `microphone-worklet.js` converts the microphone's audio to 16 kHz mono.

Both are served as they are (Meteor doesn't bundle workers), so they are plain JavaScript without imports.

## The engine and models

`v10/` is named after TinyASR's version. Browsers keep these files for good, so **when you change any of them, rename the folder** and `VERSION` in `worker.js`.

| File | What it is | SHA-256 |
| --- | --- | --- |
| `tinyasr-relaxed.wasm` | The engine, for browsers with relaxed SIMD (faster) | `02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d` |
| `tinyasr.wasm` | The engine, for other browsers | `feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7` |
| `hi-mr-ur.tzf.gz` | Urdu model (also Hindi and Marathi) | `e3e961db0dfb0fc7508b70015280a1e7aae97d5a458840ca08b7d475e59a94ed` |
| `en-ru-uk.tzf.gz` | English model (also Russian and Ukrainian) | `5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53` |
| `silero_vad.onnx.gz` | Silero VAD, which finds the speech | `4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13` |

- The engine is the prebuilt one in `web/` of <https://github.com/dkaraush/tinyasr>, commit `82df8aaa266baacd80f54f80459028dd24e55b31`.
- The models are from `models/` of <https://huggingface.co/TelegramMessenger/TinyASR>, revision `688bb321efd4609a4ff1378647faba0a6ce4e48e`. Each engine reads only models of its own version or older.

TinyASR is licensed under Apache-2.0 (see `LICENSE`), and Silero VAD under MIT.

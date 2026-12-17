# Spud Off! audio

All 90 quips were written for this game. The six cast members use synthesised British English voices from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) with the [v1.0 ONNX model and voice bank](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1). Speech was rendered offline with kokoro-onnx 0.6.1 and FFmpeg. The game plays the included MP3s without a speech service, model download or API key.

| Character | Kokoro voice blend | Speed | Resampling multiplier |
| --- | --- | --- | --- |
| Gaz | 54% bm_lewis, 46% bm_george | 1.03 | 0.93 |
| Pam | 74% bf_alice, 26% bf_lily | 0.99 | 1.06 |
| Tyler | 82% bm_lewis, 18% bm_daniel | 1.035 | 1.075 |
| Sharon | 64% bf_emma, 36% bf_isabella | 1.115 | 1.02 |
| Nigel | 88% bm_george, 12% bm_daniel | 1.00 | 0.98 |
| Keith | 90% bm_fable, 10% bm_lewis | 0.91 | 1.30 |

The original 32-bar instrumental combines walking bass, organ, mallets, reed and brushed drums at 120 BPM. The 18 kitchen sounds use synthesised chirps, filtered noise, pops and pitched percussion. No audio was taken from the reference.

## Playback

The first tap enables Web Audio. Music dips under each line, and pausing stops all playback until the shift resumes. Muting leaves captions and mouth movements active. Only two customers' voices need to be decoded at a time.

## Editing a line

1. Find the character and event in the `lines` table in `src/audio.ts`. Each entry contains the caption, start time and playback duration in seconds.
2. Edit or replace the audio in the matching `public/audio/<character>.mp3`. For a new performance, render the updated script with the voice settings above using `en-gb` at 24 kHz. Resample for the character's pitch and speed, trim pauses, then normalise speech around -16 LUFS.
3. When rebuilding a character's reel, begin with 100 ms of silence, concatenate lines in table order and add 200 ms of silence after each. Start each cue 40 ms before the clip and add 125 ms to its raw length. Export once as 24 kHz mono MP3 at 64 kbps. Update all affected offsets, durations and captions in the table.
4. Run `npm run build` to refresh the offline cache. Check that no neighbouring speech leaks through and that both variants play on repeat visits.

Music and effects use 32 kHz mono MP3 at 80 kbps. The music file loops every 64 seconds. The `effects` table indexes `kitchen.mp3` by start time and duration, also in seconds.


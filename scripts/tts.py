"""Narasi otomatis via edge-tts (layanan tidak resmi, lihat README)."""
import asyncio, json, os, sys
import edge_tts


async def main(path):
    spec = json.load(open(path, encoding="utf-8"))
    for job in spec["jobs"]:
        for attempt in range(1, 4):
            try:
                await edge_tts.Communicate(job["text"], spec["voice"], rate=spec["rate"]).save(job["file"])
                if os.path.getsize(job["file"]) == 0:
                    raise RuntimeError("audio kosong")
                print(f"  TTS {job['id']} selesai")
                break
            except Exception as e:  # jaringan atau layanan menolak
                if attempt == 3:
                    sys.exit(f"TTS gagal pada scene {job['id']}: {e}. Hapus bagian \"tts\" atau pakai rekaman sendiri.")
                await asyncio.sleep(attempt * 3)


asyncio.run(main(sys.argv[1]))

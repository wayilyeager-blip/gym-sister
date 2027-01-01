import struct, zlib, os

def chunk(t, d):
    return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t+d) & 0xffffffff)

def make_png(w, h):
    pixels = bytearray([10, 10, 12] * (w * h))
    accent = bytes([212, 175, 106])
    def put(y1, y2, x1, x2):
        for y in range(y1, y2):
            for x in range(x1, x2):
                idx = (y * w + x) * 3
                pixels[idx:idx+3] = accent
    put(int(h*0.44), int(h*0.56), int(w*0.28), int(w*0.72))
    put(int(h*0.34), int(h*0.66), int(w*0.18), int(w*0.32))
    put(int(h*0.34), int(h*0.66), int(w*0.68), int(w*0.82))
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        raw.extend(pixels[y*w*3:(y+1)*w*3])
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
    idat = chunk(b'IDAT', zlib.compress(bytes(raw), 9))
    iend = chunk(b'IEND', b'')
    return sig + ihdr + idat + iend

out = os.path.join(os.path.expanduser('~'), 'gym-sister', 'icons')
os.makedirs(out, exist_ok=True)
for size, name in [(512,'icon-512.png'), (192,'icon-192.png'), (180,'apple-touch-icon.png')]:
    path = os.path.join(out, name)
    data = make_png(size, size)
    with open(path, 'wb') as f:
        f.write(data)
    print(f'wrote {name}: {size}x{size} - {len(data)} bytes')

import struct, sys, glob, os
import numpy as np
from collections import Counter


def analyze(p):
    b = open(p, 'rb').read()
    n = struct.unpack('<I', b[80:84])[0]
    arr = np.frombuffer(b, dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]), count=n, offset=84)
    pts = np.round(arr['v'], 3)
    edges = {}
    for t in pts:
        for i in range(3):
            a = tuple(t[i]); c = tuple(t[(i + 1) % 3])
            if a == c:
                continue
            k = tuple(sorted([a, c]))
            edges[k] = edges.get(k, 0) + 1
    tri = arr['v'].astype('f8')
    vol = np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])).sum() / 6.0
    cnt = Counter(edges.values())
    return dict(file=os.path.basename(p), facets=n, size=len(b), volume=vol, edge_counts=dict(cnt))


if __name__ == '__main__':
    files = sys.argv[1:] or glob.glob(r'E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband\exports\*.stl')
    for f in files:
        r = analyze(f)
        print("%-34s facets=%5d vol=%9.1f edges=%s" % (r['file'], r['facets'], r['volume'], r['edge_counts']))

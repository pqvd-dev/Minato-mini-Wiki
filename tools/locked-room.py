#!/usr/bin/env python3
"""Minato: work out the A4 locked-room sequence from a run's seed.
Usage: python3 locked-room.py 123456789      (the seed shown in the game)"""
import sys


class NetRandom:
    """The .NET System.Random generator the game uses."""
    MBIG = 2147483647

    def __init__(self, seed):
        sub = self.MBIG if seed == -2**31 else abs(seed)
        mj = 161803398 - sub
        if mj < 0: mj += self.MBIG
        a = [0] * 56; a[55] = mj; mk = 1
        for i in range(1, 55):
            ii = 21 * i % 55; a[ii] = mk; mk = mj - mk
            if mk < 0: mk += self.MBIG
            mj = a[ii]
        for _ in range(4):
            for i in range(1, 56):
                a[i] -= a[1 + (i + 30) % 55]
                if a[i] < 0: a[i] += self.MBIG
        self.a, self.i, self.j = a, 0, 21

    def next(self):
        self.i = self.i % 55 + 1; self.j = self.j % 55 + 1
        r = self.a[self.i] - self.a[self.j]
        if r == self.MBIG: r -= 1
        if r < 0: r += self.MBIG
        self.a[self.i] = r
        return r

    def between(self, lo, hi):
        return int(self.next() * (1.0 / self.MBIG) * (hi - lo)) + lo


ACTIONS = ["CLICK the locked room", "FLAG the locked room", "CLICK the Ancient sigil in your relics"]


def sequence(seed):
    r = NetRandom(seed ^ 0x51A1); keys = [r.next() for _ in range(3)]
    order = sorted(range(3), key=lambda k: keys[k])
    r = NetRandom(seed ^ 0x51DE)
    return [(k, r.between(1, 10)) for k in order]


if __name__ == "__main__":
    if len(sys.argv) != 2 or not sys.argv[1].strip().isdigit(): sys.exit(__doc__)
    for n, (k, times) in enumerate(sequence(int(sys.argv[1])), 1):
        print(f"{n}. {ACTIONS[k]} x{times}   (mural on A{n})")

from math import *

def findE(M, e):
    M = radians(M)
    n = 0
    previous = 0
    E = M
    while abs(E - previous) > 1e-14 and n < 2000:
        previous = E
        E = M + e * sin(E)
        n += 1
    print(f"{n}: {degrees(E)}")

def findE2(M, e):
    M = radians(M)
    n = 0
    previous = 0
    E = M
    while abs(E - previous) > 1e-14 and n < 2000:
        previous = E
        E += (M + e * sin(E) - E) / (1 - e * cos(E))
        n += 1
    print(f"{n}: {degrees(E)}")

def findE3(M, e):
    M = radians(M)
    E = pi / 2
    D = pi / 4
    for n in range(64):
        M1 = E - e * sin(E)
        E += copysign(D, M-M1)
        D /= 2
    E = copysign(E, M)
    print(f"{n + 1}: {degrees(E)}")

M = 90
e = .9
print(f"{M=} {e=}")
findE (M, e)
findE2(M, e)
findE3(M, e)
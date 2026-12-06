# Planetary Positions

A JavaScript project for calculating the positions of planets to a low accuracy 
using realtivly simple methods and input data.

## Sources

The code is based upon methods given by Paul Schlyter, Stockholm, Sweden, 
published on his web site http://stjarnhimlen.se .

As he writes in the introduction:
>These formulae may seem complicated, but I believe this is the
simplest method to compute planetary positions with the fairly good
accuracy of about one arc minute (=1/60 degree).  Any further
simplifications will yield lower accuracy, but of course that may be
ok, depending on the application.
>
>The accuracy requirements are modest: a final position with an error
of no more than 1-2 arc minutes (one arc minute = 1/60 degree).  This
accuracy is in one respect quite optimal: it is the highest accuracy
one can strive for, while still being able to do many
simplifications.  The simplifications made here are:<BR/><BR/>
>
>1: Nutation and aberration are both ignored.<BR/>
2: Planetary aberration (i.e. light travel time) is ignored.<BR/>
3: The difference between Terrestial Time/Ephemeris Time (TT/ET), and
   Universal Time (UT) is ignored.<BR/>
4: Precession is computed in a simplified way, by a simple addition to
   the ecliptic longitude.<BR/>
5: Higher-order terms in the planetary orbital elements are ignored.
   This will give an additional error of up to 2 arc min in 1000 years
   from now. For the Moon, the error will be larger: 7 arc min 1000
   years from now. This error will grow as the square of the time
   from the present.<BR/>
6: Most planetary perturbations are ignored. Only the major perturbation
   terms for the Moon, Jupiter, Saturn, and Uranus, are included.  If
   still lower accuracy is acceptable, these perturbations can be ignored
   as well.<BR/>
7: The largest Uranus-Neptune perturbation is accounted for in the
   orbital elements of these planets.  Therefore, the orbital elements
   of Uranus and Neptune are less accurace, especially in the distant
   past and future.  The elements for these planets should therefore
   only be used for at most a few centuries into the past and the future.<BR/><BR/>

## Project goals

The goal of this project is to impliment the algorithoms first as presented by 
Schlyter, then to extend them with better accuracy.

I have chosen these formula because they are understandable. I want to use as 
few magic numbers as possible. For this reason I have not simply used the 
formulas presented by Jean Meeus in "Astronomical Algorithms", even though they
seem to be the standard. I have checked these methods against Meeus, and when the 
appropriate inputs are used they results are virtually identical.

The plan is to, after commiting a first commit that is an exact implimentation of 
Schlyer's methods, to incorperate higher accuracy following Meens. This is especally
nessecary for the case of the Sun, where even 15 arcseconds means that the 
position of a sundial would be off by a second. So I strive for an accuracy of 7.5 
arcseconds in that case. This reqires that nutation and aberration be taken into account.
Once they are used for the Sun, we might as well use them for the planets as well.
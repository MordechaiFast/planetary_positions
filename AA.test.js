import {brightness, days, daysToDate, diameter, elements, elongation, geocentric,
  geocentricLatitude, heliocentric, localPosition, meanSun, norm, parallaxMoon,
  parallaxPlanet,
  phase, position, precess, precessionCorrection, riseTime, risingTime, settingTime, 
  siderealTime, topocentric, topocentricAltitude} from "./planetaryPositions.js"

const radians = (deg) => deg * Math.PI / 180;
const degrees = (rad) => rad * 180 / Math.PI;
function degMin(decimal) {
  let degrees = Math.trunc(decimal);
  const sign = Math.sign(decimal);
  const decimalDegrees = Math.abs(decimal - degrees);
  degrees = Math.abs(degrees);
  let minutes = Math.round(decimalDegrees * 60);
  if (minutes == 60) { degrees++; minutes = 0; }
  return `${sign == -1 ? '-' : ''}${degrees}°${String(minutes).padStart(2,'0')}'`;
}
function hms(degrees){
    const totalHours = degrees / 15;
    let hours = Math.floor(totalHours);
    let minutes = totalHours - hours;
    minutes *= 60;
    let seconds = ((minutes % 1) * 60);
    seconds = Math.round(seconds);
    minutes = Math.floor(minutes);
    if (seconds == 60) { minutes++; seconds = 0; }
    if (minutes == 60) { hours++; minutes = 0; }
    if (hours == 24)   { hours = 0; }
    return `${String(hours).padStart(2,'0')}h${String(minutes).padStart(2,'0')}m${String(seconds).padStart(2,'0')}s`;
}

test("7.c Calendar date of JD 2436116.31", () => {
  const date = days(2436116.31);
  expect(date).toBeCloseTo(days("1957-10-04T19:24:24Z"));
})

test("11.a rho sin(gLat), rho cos(glat) for 33,21,22;1706", () => {
  const lat = 33+21/60+22/3600;
  const hight = 1706;
  const { rho, gLat } = geocentricLatitude(lat, hight);
  expect(rho * Math.sin(radians(gLat))).toBeCloseTo(.546861);
  expect(rho * Math.cos(radians(gLat))).toBeCloseTo(.836339);
})

test("12.a sidereal time Greenwich 1987-04-10", () => {
  const date = days("1987-04-10");
  expect(hms(siderealTime(date, 0))).toContain("13h10m48s")  // There 46s.1351
})
test("12.b sidereal time Greenwich 1987-04-10 19:21", () => {
  const date = days("1987-04-10T19:21:00Z");
  expect(hms(siderealTime(date, 0))).toContain("08h34m58s")  // There 57s.0896
})

test("13.a equatorial to ecliptical and back", () => {
  const Pollux = {RA: (7+45/60+18.946/3600)*15, dec: 28+1/60+34.26/3600};
  // Longitude: 113.215630 Latitude: 6.684170
  expect(precess(Pollux.RA, Pollux.dec, 0).RA).toBeCloseTo(Pollux.RA);
  expect(precess(Pollux.RA, Pollux.dec, 0).dec).toBeCloseTo(Pollux.dec);
})
test("13.b Venus 1987-04-10 19:21 77,03,56 38,55,17", () => {
  const date = days("1987-04-10T19:21:00Z");
  const long = 77+3/60+56/3600;
  const lat = 38+55/60+17/3600;
  const Venus = position("Venus", date);
  const local = localPosition(Venus.RA, Venus.dec, date, -long, lat);
  expect(local.azimuth - 180).toBeCloseTo(68.0337);
  expect(local.altitude).toBeCloseTo(15.1249);
})

test("15.a Venus 1988-03-20 71,05 42,20 rise transit set", () => {
  const date = days("1988-03-20");
  const long = 71+5/60;
  const lat = 42+20/60;
  const rise = riseTime("Venus", date, -long, lat);
  const transit = riseTime("Venus", date, -long, lat, risingTime, 90);
  const set = riseTime("Venus", date, -long, lat, settingTime);
  expect(daysToDate(rise).toISOString()).toContain("12:25");
  expect(Math.abs(rise)% 1 - .51766).toBeLessThan(1 / (24*60*60));
  expect(daysToDate(transit).toISOString()).toContain("19:40");  // There 41m
  expect(Math.abs(transit) % 1 - .81980).toBeLessThan(1 / (24*60*60));
  expect(daysToDate(set).toISOString()).toContain("02:56");  // There 55m
  expect(Math.abs(set) % 1 - 1.12130).toBeLessThan(1 / (24*60*60));
})

test("21.a precession of Regulus 2000-1978", () => {
  const Regulus = { RA: (10+8/60+22.3/3600)*15, dec: 11+58/60+2/3600 };
  const Regulus1978 = precess(Regulus.RA, Regulus.dec, 0, 1978);
  expect(Regulus1978.RA).toBeCloseTo((10+7/60+12.1/3600)*15);
  expect(hms(Regulus1978.RA)).toContain("12s");
  expect(Regulus1978.dec).toBeCloseTo(12+4/60+31/3600);
  expect(degMin(Regulus1978.dec)).toContain("05'");
})

test("21.b precession of theta Persei 2028-11-13.19", () => {
  const tPersei = { RA: 41.054063, dec: 49.227750 };
  const tPersei2028 = precess(tPersei.RA, tPersei.dec, days("2028-11-13") + .19);
  expect(tPersei2028.RA).toBeCloseTo(41.547214);
  expect(hms(tPersei2028.RA)).toContain("11s");  // There 12s.1
  expect(tPersei2028.dec).toBeCloseTo(49.348483);
  expect(degMin(tPersei2028.dec)).toContain("21'");
  const tPersei2028a = precess(tPersei.RA, tPersei.dec, 0, 2028.867);
  expect(tPersei2028a.RA).toBeCloseTo(tPersei2028.RA);
  expect(tPersei2028a.dec).toBeCloseTo(tPersei2028.dec);
})

test("24.a Comet Klinkenberg", () => {
  const N0 = 45.7481;
  const N1 = N0 - precessionCorrection(0, 1950, 1744);
  expect(Math.abs(N1 - 48.6037)).toBeLessThan(2/60);
})
test("24.b Comet Encke", () => {
  const N0 = 334.0496;
  const N1 = N0 - precessionCorrection(0, 2000, 1950);
  expect(N1).toBeCloseTo(334.7504)
})

test("25.a Sun's position 1992-10-13", () => {
  const date = days(2448908.5);
  expect(meanSun(date)).toBeCloseTo(201.80720);
  expect(elements("Sun", date).M).toBeCloseTo(278.99397);
  expect(elements("Sun", date).e).toBeCloseTo(0.016711668);
  expect(norm(heliocentric("Sun", date).long)).toBeCloseTo(199.90988);
  expect(heliocentric("Sun", date).r).toBeCloseTo(0.99766);
  expect(Math.abs(position("Sun", date).RA - 198.38083)).toBeLessThan(1/240);
  expect(Math.abs(position("Sun", date).dec - -(7+47/60+6/3600))).toBeLessThan(1/240);
  expect(Math.abs(position("Sun", date).RA - (13+13/60+30.749/3600)*15)).toBeLessThan(1/240);
  expect(Math.abs(position("Sun", date).dec - -(7+47/60+1.74/3600))).toBeLessThan(1/240);
})

test("26.a Equitoral rectangular coordinates of the Sun at the epoch of the date", () => {
  const date = days(2448908.5);
  position("Sun", date);  // x =.9379952, y =.3116544, z =.1351215
})
test("26.b For the J2000, 1950, 2044", () => {
  const date = days(2448908.5);
  position("Sun", date, 2000);  // x =-.93739590, y =-.31316793, z =-.19577924
  position("Sun", date, 1950);  // x =-.941487, y =-.302666, z =-.131214
  position("Sun", date, 2044);  // x =-.933680, y =-.322374, z =.139779
})

test("28.a Equation of time 1992-10-13", () => {
  const date = days(2448908.5);
  const L = meanSun(date);
  const RA = position("Sun", date).RA;
  const E = L - RA;
  expect(E).toBeCloseTo(3.427351);
})

test("30.a Equation of Kepler e=.1 M=5", () => {
  let e = .100, M = 5;
  // Copy-paste
  M *= Math.PI / 180;  // In radians
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  let previous = 0
  while (Math.abs(E - previous) > 1e-10) {
      previous = E;
      E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  expect(E * 180/Math.PI).toBeCloseTo(5.554589, 6)
})

test("31.a Mercury elements 2065-06-24", () => {
  const date = days("2065-06-24");
  const { N, i, a, e, w, M } = elements("Mercury", date);
  expect(N).toBeCloseTo(49.107650);
  expect(i).toBeCloseTo(7.006171);
  expect(a).toBeCloseTo(0.387098310);
  expect(e).toBeCloseTo(0.20564510);
  expect(w).toBeCloseTo(29.367732);
  expect(M).toBeCloseTo(125.019319);
})

test("32.a Venus 1992-12-20 heliocentric", () => {
  const date = days("1992-12-20");
  expect(Math.abs(heliocentric("Venus", date).long - 26.11428)).toBeLessThan(1/60);
  expect(heliocentric("Venus", date).lat).toBeCloseTo(-2.62070);
  expect(heliocentric("Venus", date).r).toBeCloseTo(0.724603);
})
test("32.b Heliocentric longitude of Saturn 1999-07-26", () => {
  const date = days("1999-07-26");
  expect(Math.abs(heliocentric("Saturn", date).long - 39.9723901)).toBeLessThan(2/60);
})

test("33.a Venus 1992-12-20 apparent position", () => {
  const date = days("1992-12-20");
  expect(position("Venus", date).RA).toBeCloseTo(316.17291);
  expect(position("Venus", date).dec).toBeCloseTo(-18.88801);
  expect(position("Venus", date).r).toBeCloseTo(0.91084596);
})
test("33.b Geocentric position of Encke 1990-10-06", () => {
  const date = days("1990-10-06");
  const Encke = {
    T : days("1990-10-28") + .54502,
    e : 0.8502196,
    a : 2.2091404,
    w : 186.23352,
    N : 334.75006,
    i :  11.94524,
  };
  expect(Math.abs(position(Encke, date).RA - 158.558965)).toBeLessThan(7.5/60);
  // Much larger differnce!
  expect(Math.abs(position(Encke, date).dec - 19.158496)).toBeLessThan(2/60);
  expect(Math.abs(elongation(Encke, date) - 40.51)).toBeLessThan(2/60);
})

test("34.a Parabolic comet", () => {
  const date = days("1998-08-05");
  const Stonehouse = {
    T: days("1998-04-14") + .4358,
    q: 1.487469,
    e: 1,
  }
  heliocentric(Stonehouse, date);
  // G = 1.132103  Y = 1.382541577 s = 0.6592360
  // v = 66.78862 r = 2.133911
})


test("40.a Topocentric position of Mars 2003-08-28 3:17 Palomar", () => {
  const date = days("2003-08-28T03:17Z");
  const lat = 33+21/60+22/3600;
  const { rho, gLat } = geocentricLatitude(lat);
  expect(rho * Math.sin(gLat * Math.PI/180)).toBeCloseTo(.546861);
  expect(rho * Math.cos(gLat * Math.PI/180)).toBeCloseTo(.836339);
  const long = (7+47/60+27/3600)*-15;
  const Mars = position("Mars", date);
  expect(Mars.RA).toBeCloseTo(339.530208);
  expect(Mars.dec).toBeCloseTo(-15.771083);
  expect(Mars.r).toBeCloseTo(.37276);
  const parallax = parallaxPlanet(Mars.r);
  expect(parallax).toBeCloseTo(23.592/3600, 4);
  const MarsApparent = topocentric(Mars.RA, Mars.dec, parallax, date, long, lat);
  expect(MarsApparent.RA - Mars.RA).toBeCloseTo(.0053917, 4);
  expect(MarsApparent.dec - Mars.dec).toBeCloseTo(-14.1/3600, 4);
})

test("41.a Phase of Venus 1992-12-20", () => {
  const date = days("1992-12-20");
  expect(phase("Venus", date)).toBeCloseTo(.647);
})

test.skip("41.c Magnitude of Venus 1992-12-20. Formula here is different", () => {
  const date = days("1992-12-20");
  expect(brightness("Venus", date)).toBeCloseTo(-3.8);
})

test.skip("41.d Magnitude of Saturn.  Formula here is different", () => {
  const date = days("1992-12-20");
  expect(brightness("Saturn", date)).toBeCloseTo(0.9, 1);
})

test("47.a Moon 1992-04-12", () => {
  const date = days("1992-04-12");
  const Moon = position("Moon", date);
  expect(Math.abs(Moon.RA - 134.688470)).toBeLessThan(2/60);
  expect(Math.abs(Moon.dec - (13+46/60+6/3600))).toBeLessThan(1/60);
})

test("48.a Phase of the Moon 1992-04-12", () => {
  const date = days("1992-04-12");
  expect(phase("Moon", date)).toBeCloseTo(.6802)
})


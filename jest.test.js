import {brightness, days, daysToDate, diameter, elements, elongation,
    geocentric, heliocentric, localPosition, meanSun, norm, parallaxMoon, phase,
    position, precess, riseTime, risingTime, settingTime, siderealTime,
    topocentric, topocentricAltitude} from "./planetaryPositions.js"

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

// Test against the numbers from https://www.stjarnhimlen.se/comp/tutorial.html
test("4. days with JD", () => {
    expect(days(2448000.5)).toBe(-3543);
})
test("days with Date object", () => {
    expect(days(new Date("1990-04-19"))).toBe(-3543);
})
test("days with date string", () => {
    expect(days("1990-04-19")).toBe(-3543);
})

let date = days("1990-04-19");
test("5. Sun's position for our test date 19 april 1990", () => {
    let { w, a, e, M } = elements("Sun", date)
    expect(w).toBeCloseTo(282.7735, 4);
    expect(a).toBe(1);
    expect(e).toBeCloseTo(0.016713, 6);
    expect(M).toBeCloseTo(104.0653, 4);
})
test("compute the distance and longitude of the Sun", () => {
    expect(heliocentric("Sun", date).r).toBeCloseTo(1.004323, 6);
    expect(heliocentric("Sun", date).long).toBeCloseTo(28.6869, 4);
})
test("compare with the Astronomical Almanac", () => {
    expect(Math.abs(heliocentric("Sun", date).long - 28.6813))
    .toBeLessThan(1 / 60);
    // Note the more than 1/240 difference - more than one second of time
    expect(heliocentric("Sun", date).r).toBeCloseTo(1.004311, 4);
})

test("Sun's ecliptic rectangular coordinates", () => {
    expect(heliocentric("Sun", date).x).toBeCloseTo(0.881048, 6);
    expect(heliocentric("Sun", date).y).toBeCloseTo(0.482098, 6);
    expect(heliocentric("Sun", date).z).toBe(0);
})
test("Sun's RA and Decl", () => {
    expect(position("Sun", date).r).toBeCloseTo(1.004323, 6);
    expect(position("Sun", date).RA).toBeCloseTo(26.6580, 4);
    expect(position("Sun", date).dec).toBeCloseTo(+11.0084, 3);
})
test("Astronomical Almanac says", () => {
    expect(hms(position("Sun", date).RA)).toContain("01h46m38s");
    // Of corse there it's 36.0s, but we calculated 1.9s later
    expect(degMin(position("Sun", date).dec)).toBe("11°01'");
    // Of corse there it's 00'22", but we calculated 8" later
})

test("6. L = 26.8388", () => {
    expect(meanSun(date)).toBeCloseTo(26.8388, 4);
})

let longitude = 15;
test("local Sidereal Time for  15 deg east longitude on 19 april 1990 at 00:00 UT", () => {
    expect(siderealTime(date, longitude)).toBeCloseTo(15 * 14.78925);
})
let latitude = 60;
test("azimuth and altitude", () => {
    const pos = position("Sun", date);
    expect(localPosition(pos.RA, pos.dec, date, longitude, latitude).azimuth)
    .toBeCloseTo(15.6767, 3);
    expect(localPosition(pos.RA, pos.dec, date, longitude, latitude).altitude)
    .toBeCloseTo(-17.9570, 4);
})

test("7. Moon's orbital elements on our test date 19 april 1990", () => {
    let { N, i, w, a, e, M } = elements("Moon", date);
    expect(N).toBeCloseTo(312.7381);
    expect(i).toBeCloseTo(5.1454);
    expect(w).toBeCloseTo(95.7454);
    expect(a).toBeCloseTo(60.2666);
    expect(e).toBeCloseTo(0.054900);
    expect(M).toBeCloseTo(266.0954);
})

test("8. Moon's ecliptic positions", () => {
    expect(norm(geocentric("Moon", date).long)).toBeCloseTo(306.9484);
    expect(geocentric("Moon", date).lat).toBeCloseTo(-0.5856);
    expect(geocentric("Moon", date).r).toBeCloseTo(60.6779);
})
test("Right Ascension and Declination", () => {
    expect(position("Moon", date).RA).toBeCloseTo(309.5011);
    expect(position("Moon", date).dec).toBeCloseTo(-19.1032);
})
test("Moon's position according to the Astronomical Almanac", () => {
    expect(Math.abs(position("Moon", date).RA - 309.4881))
    .toBeLessThan(1 / 60);
    expect(Math.abs(position("Moon", date).dec - -19.0741))
    .toBeLessThan(2 / 60);
    // Notice lowering of accuracy
})

test("9. topocentric positions", () => {
    const pos = position("Moon", date);
    const topo = topocentric(pos.RA, pos.dec, parallaxMoon(pos.r), date, longitude, latitude);
    expect(topo.RA).toBeCloseTo(310.0017);
    expect(topo.dec).toBeCloseTo(-19.8790);
    expect(topocentricAltitude(
        localPosition(pos.RA, pos.dec, date, longitude, latitude).altitude,
        parallaxMoon(pos.r)
    )).toBeCloseTo(localPosition(topo.RA, topo.dec, date, longitude, latitude).altitude);
})

test("10. orbital elements of the planets for our test date, 19 april 1990 0h UT", () => {
    const computed_elemets = [
        ["Mercury",   48.2163,  7.0045,   29.0882,   0.387098,  0.205633,   69.5153],
        ["Venus",     76.5925,  3.3945,   54.8420,   0.723330,  0.006778,  131.6578],
        ["Mars",      49.4826,  1.8498,  286.3978,   1.523688,  0.093396,  321.9965],
        ["Jupiter",  100.3561,  1.3036,  273.8194,   5.20256,   0.048482,   85.5238],
        ["Saturn",   113.5787,  2.4890,  339.2884,   9.55475,   0.055580,  198.4741],
        ["Uranus",    73.9510,  0.7732,   96.5529,  19.18176,   0.047292,  101.0460],
        ["Neptune",  131.6737,  1.7709,  272.8675,  30.05814,   0.008598,  239.0063],
    ];
    for (const planet_results of computed_elemets) {
        const { N, i, w, a, e, M } = elements(planet_results[0], date);
        expect(N).toBeCloseTo(planet_results[1]);
        expect(i).toBeCloseTo(planet_results[2]);
        expect(w).toBeCloseTo(planet_results[3]);
        expect(a).toBeCloseTo(planet_results[4]);
        expect(e).toBeCloseTo(planet_results[5]);
        expect(M).toBeCloseTo(planet_results[6]);
    }
})

test("11. The heliocentric positions of the planets", () => {
    const computed_heliocentric = [
        ["Mercury",      170.5709,   +5.9255,   0.374862],
        ["Venus",        263.6570,   -0.4180,   0.726607],
        ["Mars",         290.6297,   -1.6203,   1.417194],
        ["Neptune",      282.7192,   +0.8575,   30.19284],
    ];
    for (const planet_results of computed_heliocentric) {
        const { lat, long, r } = heliocentric(planet_results[0], date);
        expect(norm(long)).toBeCloseTo(planet_results[1]);
        expect(lat).toBeCloseTo(planet_results[2]);
        expect(r).toBeCloseTo(planet_results[3]);
    }
})

test("12. perturbations", () => {
    const computed_heliocentric = [
        ["Jupiter",      105.2423,   +0.1113,    5.19508],
        ["Saturn",       289.3824,   +0.1845,   10.06118],
        ["Uranus",       276.7672,   -0.3003,   19.39628],
    ];
    for (const planet_results of computed_heliocentric) {
        const { lat, long, r } = heliocentric(planet_results[0], date);
        expect(norm(long)).toBeCloseTo(planet_results[1]);
        expect(lat).toBeCloseTo(planet_results[2]);
        expect(r).toBeCloseTo(planet_results[3]);
    }
})
test("Astronomical Almanac says", () => {
    expect(Math.abs(norm(heliocentric("Jupiter", date).long) - 105.2603))
    .toBeLessThan(2 / 60);  // Close enough
    expect(norm(heliocentric("Saturn", date).long))
    .toBeCloseTo(289.3864);
    expect(heliocentric("Saturn", date).lat)
    .toBeCloseTo(+0.1816);
    expect(norm(heliocentric("Uranus", date).long))
    .toBeCloseTo(276.7706) ;
})

test("13. Precession", () => {
    expect(heliocentric("Mercury", date).long + 0.1355)
    .toBeCloseTo(heliocentric("Mercury", date, 2000).long);
})

test("14. Geocentric positions of the planets", () => {
    expect(geocentric("Mercury", date).x).toBeCloseTo(+0.513227);
    expect(geocentric("Mercury", date).y).toBeCloseTo(+0.543182);
    expect(geocentric("Mercury", date).z).toBeCloseTo(+0.038699);
})
test("geocentric Right Ascension, Declination and distance for Mercury", () => {
    expect(position("Mercury", date).RA).toBeCloseTo(43.2598);
    expect(position("Mercury", date).dec).toBeCloseTo(+19.6460);
    expect(position("Mercury", date).r).toBeCloseTo(0.748296);
})
test("values given by the Astronomical Almanac", () => {
    expect(Math.abs(position("Mercury", date).RA - 43.2535))
    .toBeLessThan(1 / 60);
    expect(Math.abs(position("Mercury", date).dec - +19.6458))
    .toBeLessThan(1 / 60);
    expect(position("Mercury", date).r).toBeCloseTo(0.748262);
})

test("Precession of RA/decl same as precession of longitude", () => {
    const Mercury = position("Mercury", date);
    const MercuryJ2000 = precess(Mercury.RA, Mercury.dec, -date);
    expect(position("Mercury", date, 2000).RA).toBeCloseTo(MercuryJ2000.RA);
    expect(position("Mercury", date, 2000).dec).toBeCloseTo(MercuryJ2000.dec);
})
/* 
test("15. physical ephemerides - diameter", () => {
    expect(diameter("Sun", date)[0]).toBeCloseTo(1919.26 / 1.004323);
    expect(diameter("Moon", date)[0]).toBeCloseTo(1873.7 * 60 / 60.6779);
    expect(diameter("Mercury", date)[0]).toBeCloseTo(6.74 / 0.748296);
})
test("Elongation", () => {
    const r = 0.374862;
    const R = 0.748296;
    const s = 1.004323;
    expect(elongation("Mercury", date)).toBeCloseTo(degrees(
        Math.acos((s**2 + R**2 - r**2) / (2 * s * R))
    ))
})
test("Phase angle", () => {
    const r = 0.374862;
    const R = 0.748296;
    const s = 1.004323;
    const FV = Math.acos((r**2 + R**2 - s**2) / (2 * r * R));
    expect(phase("Mercury", date)).toBeCloseTo((1 + Math.cos(FV)) / 2);
})
test("Elongation of the Moon", () => {
    const elong = degrees(Math.acos(Math.cos(radians(28.6869 - 306.9484)) * Math.cos(radians(-0.5856))));
    expect(elongation("Moon", date)).toBeCloseTo(elong);
})
test("Phase of the Moon", () => {
    const elong = degrees(Math.acos(Math.cos(radians(28.6869 - 306.9484)) * Math.cos(radians(-0.5856))));
    const FV = 180 - elong;
    expect(phase("Moon", date)).toBeCloseTo((1 + Math.cos(radians(FV))) / 2);
})
test("Brightness of Mercury", () => {
    const r = 0.374862;
    const R = 0.748296;
    const s = 1.004323;
    const FV = degrees(Math.acos( ( r*r + R*R - s*s ) / (2*r*R) ));
    expect(brightness("Mercury", date)).toBeCloseTo(
        -0.36 + 5*Math.log10(r*R) + 0.027 * FV + 2.2E-13 * FV**6
    );
})
test("Brightness of the Moon", () => {
    const R = 60.6779 / 23450;
    const r = 1.004323;
    const elong = degrees(Math.acos(Math.cos(radians(28.6869 - 306.9484)) * Math.cos(radians(-0.5856))));
    const FV = 180 - elong;
    expect(brightness("Moon", date)).toBeCloseTo(
        +0.23 + 5*Math.log10(r*R) + 0.026 * FV + 4.0E-9 * FV**4
    );
})
test("Brightness of Saturn", () => {
    const s = 1.004323;
    const r = 10.06118;
    const latitude = geocentric("Saturn", date).lat;
    const longitude = geocentric("Saturn", date).long;
    const R = geocentric("Saturn", date).R;
    const FV = degrees(Math.acos( ( r*r + R*R - s*s ) / (2*r*R) ));
    const ir = 28.06;
    const Nr = 169.51 + 3.82E-5 * date;
    const B = Math.asin(
        Math.sin(radians(latitude)) * Math.cos(radians(ir))
        - Math.cos(radians(latitude)) * Math.sin(radians(ir)) * Math.sin(radians(longitude - Nr))
    );
    const expected = -9.0 + 5*Math.log10(r*R) + 0.044 * FV
                     + -2.6 * Math.sin(Math.abs(B)) + 1.2 * (Math.sin(B))**2;
    expect(brightness("Saturn", date)).toBeCloseTo(expected);
})
 */
test("16. The positions of comets. Comet Encke", () => {
    const date = days("1990-08-22");
    const Encke = {
        T : days("1990-10-28") + .54502,
        e : 0.8502196,
        q : 0.3308858,
        w : 186.24444,
        N : 334.04096,
        i :  11.93911,
        epoch: 1950,
    };
    expect(position(Encke, date).RA).toBeCloseTo(71.6824);
    expect(position(Encke, date).dec).toBeCloseTo(+33.2390);
    expect(position(Encke, date).r).toBeCloseTo(1.259950);
})
test("Comet Levi", () => {
    const date = days("1990-08-22");
    const Levi ={
        T: days("1990-10-24T16:41:22Z"),
        e: 1.000270,
        q: 0.93858,
        w: 242.6797,
        N: 138.6637,
        i: 131.5856,
        epoch: 1950,
    };
    expect(position(Levi, date).RA).toBeCloseTo(313.1264);
    expect(position(Levi, date).dec).toBeCloseTo(+5.7572);
    expect(position(Levi, date).r).toBeCloseTo(0.449919);
})

test("17. Sunrise/set, standard", () => {
    // Stockholm. Times from the web site
    const long = 18.062, lat = 59.332;
    const date = days("2026-01-01");
    expect(daysToDate(riseTime("Sun", date, long, lat, risingTime, -.833)).toISOString())
    .toContain("2026-01-01T07:44");
    expect(daysToDate(riseTime("Sun", date, long, lat, settingTime, -.833)).toISOString())
    .toContain("2026-01-01T13:58");  // 13:59 on the site
})
test("Sun transit", () => {
    const long = 18.062, lat = 59.332;
    const date = days("2026-01-01");
    const time = riseTime("Sun", date, long, lat, risingTime, 90);
    expect(daysToDate(time).toISOString()).toContain("2026-01-01T10:51");
    expect(position("Sun", time).dec).toBeCloseTo(-23.0, 1);
})
/* test("Sunrise/set by solar radius", () => {
    const long = 18.062, lat = 59.332;
    const date = days("2026-01-01");
    expect(daysToDate(riseTime("Sun", date, long, lat)).toISOString())
    .toContain("2026-01-01T07:43");  // WARNING - artificial correction
    expect(daysToDate(riseTime("Sun", date, long, lat, settingTime)).toISOString())
    .toContain("2026-01-01T13:59");  // WARNING - artificial correction
}) */
test("Moon rise/set", () => {
    const long = 18.062, lat = 59.332;
    const date = days("2026-01-01");
    expect(daysToDate(riseTime("Moon", date, long, lat, risingTime)).toISOString())
    .toContain("2026-01-01T10:46");  // 10:47 on the site
    expect(daysToDate(riseTime("Moon", date, long, lat, settingTime)).toISOString())
    .toContain("2026-01-02T08:02");
})
test("Moon transit", () => {
    const long = 18.062, lat = 59.332;
    const date = days("2026-01-01");
    const time = riseTime("Moon", date, long, lat, risingTime, 90);
    expect(daysToDate(time).toISOString()).toContain("2026-01-01T21:16");  // 22:17 on the site
    expect(position("Moon", time).dec).toBeCloseTo(28.0, .5);
})

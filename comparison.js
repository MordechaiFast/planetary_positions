// Day count from Y2K given JS Date or Julian Day
function days(date) {
    if (date instanceof Date) {
        const epoch = new Date("2000-01-01T00:00:00Z");
        const diff = date - epoch;
        return diff / (1000 * 60 * 60 * 24) + 1;
    } else if (typeof date === "string") {
        return days(new Date(date));
    } else {  // Assume date is a Julian Day
        return date - 2451543.5;
    }
}
function daysToDate(days) {
    const unixEpochDay = -10956;
    const msPerDay = 1000 * 60 * 60 * 24;
    const ms = (days - unixEpochDay) * msPerDay;
    return new Date(ms);
}

const norm = (deg) => deg >= 0 ? deg % 360 : deg % 360 + 360;
const normHA = (deg) => {
    deg %= 360;
    if (deg <= -180)
        return deg + 360;
    if (deg > 180)
        return deg - 360;
    return deg;
};
const sin = (deg) => Math.sin(deg * Math.PI / 180);
const cos = (deg) => Math.cos(deg * Math.PI / 180);
const tan = (deg) => Math.tan(deg * Math.PI / 180);
const asin = (x) => (180 / Math.PI) * Math.asin(x);
const acos = (x) => (180 / Math.PI) * Math.acos(x);
const atan = (x) => (180 / Math.PI) * Math.atan(x);
const atan2 = (x, y) => (180 / Math.PI) * Math.atan2(x, y);

const ORBITAL_ELEMENTS = {
  Sun: {
    N: [0, 0],
    i: [0, 0],
    w: [282.9404, 4.70935e-5],
    a: [1.0, 0],
    e: [0.016709, -1.151e-9],
    M: [356.0470, 0.9856002585]
  },
  Moon : {
    N: [125.1228, -0.0529538083],
    i: [5.1454, 0],
    w: [318.0634, 0.1643573223],
    a: [60.2666, 0],
    e: [0.054900, 0],
    M: [115.3654, 13.0649929509]
  },
};
const elements = (planet, days) => {
    if (planet == "Meens") {
        const JD = days + 2451543.5;
        const T = (JD - 2451545) / 36525;
        const L = 280.46646 + 36000.76983*T + 0.0003032*T**2;
        const M = 357.52911 + 35999.05029*T - 0.0001537*T**2;
        const e = 0.016708634 - 0.000042037*T + 0.0000001267*T**2;
        return {
            N: 0,
            i: 0,
            w: norm(L - M),
            a: 1.000001018,
            e,
            M: norm(M)
        };
    }
    planet = ORBITAL_ELEMENTS[planet];
    return {
        N: planet.N[0] + planet.N[1] * days,
        i: planet.i[0] + planet.i[1] * days,
        w: norm(planet.w[0] + planet.w[1] * days),
        a: planet.a[0] + planet.a[1] * days,
        e: planet.e[0] + planet.e[1] * days,
        M: norm(planet.M[0] + planet.M[1] * days)
    };
};
// obliquity of the ecliptic (ε) (angle of the ecliptic to the equator)
const preciseObliquity = (days) => {
    const JD = days + 2451543.5;
    const T = (JD - 2451545) / 36525;
    const obliquity = 23 + 26/60 + (21.448 - 46.8150*T + 0.00059*T**2 - 0.001813*T**3)/3600;
    const Nm = 125.04 - 1934.136 * T;
    return obliquity + 0.00256 * cos(Nm)
}
const eclipticObliquity = (days) => 23.4393 - 3.563e-7 * days;  // in degrees


function heliocentric(planet, date) {
    // Orbital elements
    let { N, i, w, a, e, M } = elements(planet, date);
    M *= Math.PI / 180;  // In radians
    
    // Orbital longitude and distance - Equation of Kepler
    let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    let previous = 0
    while (Math.abs(E - previous) > 1e-10) {
        previous = E;
        E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    
    const xv = a * (Math.cos(E) - e);
    const yv = a * (1 - e**2)**.5 * Math.sin(E);
    
    const v = atan2(yv, xv);
    let r = (xv**2 + yv**2)**.5;
   
    // Heliocentric ecliptic coordinates (geocentric for the Moon)
    let x = r * (cos(N) * cos(v + w) - sin(N) * sin(v + w) * cos(i));
    let y = r * (sin(N) * cos(v + w) + cos(N) * sin(v + w) * cos(i));
    let z = r * sin(v + w) * sin(i);
    
    let longitude = atan2(y, x);
    let latitude = atan2(z, (x**2 + y**2)**.5);

    return { x, y, z, long: longitude, lat: latitude, r };
}    

function geocentric(planet, date) {
    let {
        x: xHeliocentric, y: yHeliocentric, z:zHeliocentric,
        long: longitude, lat: latitude, r
    } = heliocentric(planet, date);

    let distance;
    if (planet === "Meens") {
        // Correct for nutation and aberration
        const JD = date + 2451543.5;
        const T = (JD - 2451545) / 36525;
        const Nm = 125.04 - 1934.136 * T;
        longitude -= 0.00569 + 0.00478 * sin(Nm)

        const x = r * cos(longitude) * cos(latitude);
        const y = r * sin(longitude) * cos(latitude);
        const z = r * sin(latitude);
        longitude = atan2(y, x);
        latitude = atan2(z, (x**2 + y**2)**.5);
        distance = (x**2 + y**2 + z**2)**.5;
    } else if (planet === "Sun"  || planet === "Moon") {
        distance = r;
    } else {
        const {x: xSun, y: ySun} = heliocentric("Sun", date, epoch);
        const x = xHeliocentric + xSun;
        const y = yHeliocentric + ySun;
        const z = zHeliocentric;
        longitude = atan2(y, x);
        latitude = atan2(z, (x**2 + y**2)**.5);
        distance = (x**2 + y**2 + z**2)**.5;
    }

    return {
        r,  // Planet's heliocentric distance
        long: longitude,  // Geocentric ecliptic
        lat: latitude,
        R: distance,  // Planet's geocentric distance
    };
}
function position(planet, date, epoch){
    let { long: longitude, lat: latitude, R } = geocentric(planet, date);

    if (epoch !== undefined) {
        longitude += precessionCorrection(date, epoch);
    }

    return { r: R, ...equitorial(longitude, latitude, date, !epoch, planet) };
}

const K = 20.49552 / 3600; // Constant of aberration
function equitorial(longitude, latitude, date, observed, planet) {
    let obliquity = eclipticObliquity(date);
    if (planet == "Meens") {
        obliquity = preciseObliquity(date);
    } else
    if (observed) {
        // aberration correction
        const { e, w } = elements("Sun", date);
        const SunLong = heliocentric("Sun", date).long;
        longitude += K * (e * cos(w - longitude) - cos(SunLong - longitude)) / cos(latitude);
        latitude += K * -sin(latitude * (sin(SunLong - longitude) - e * sin(w - longitude)));
        // nutation corection
        const MoonNode = elements("Moon", date).N
        longitude += -17.2/3600 * sin(MoonNode);
        obliquity += 9.2/3600 * cos(MoonNode);
    }
    // Ecliptic rectangular coordinates
    const xEcliptic = cos(longitude) * cos(latitude);
    const yEcliptic = sin(longitude) * cos(latitude);
    const zEcliptic = sin(latitude);
    // Equatorial rectangular coordinates
    const xEquatorial = xEcliptic;
    const yEquatorial = yEcliptic * cos(obliquity) - zEcliptic * sin(obliquity);
    const zEquatorial = yEcliptic * sin(obliquity) + zEcliptic * cos(obliquity);

    const rightAscension = atan2(yEquatorial, xEquatorial);
    const declination = atan2(zEquatorial, (xEquatorial**2 + yEquatorial**2)**.5);

    return {
        RA: norm(rightAscension),
        dec: declination
    };
}

const radToDeg = a => a * (180 / Math.PI);
const degToRad = a => a * (Math.PI / 180);
/***********************************************************************
 * Calculates the Declination, Right Ascension, and distance
 * @param {number} days
 * @returns {object} declination, rightAscension in degrees
 * 
 * Source: "Astronomical Algorithms" by Jean Meeus, 1998, p. 147, 163-165
 ***********************************************************************/
function SunPosition(days) {
  /**Centuries since the J2000.0 epoch */
  const JD = days + 2451543.5;
  const T = (JD - 2451545) / 36525;
	
  /**Mean obliquity of the ecliptic */
  const e0 = 23.0 + 26.0/60 + (
    21.448 - T*(46.8150 + T*(0.00059 - T*(0.001813)))
  )/3600;
	
  /**Longitude of the ascending node of the moon */
  let omega = 125.04 - 1934.136 * T;
  omega = degToRad(omega);
	
  /**Corrected obliquity of the ecliptic */
  let epsilon = e0 + 0.00256 * Math.cos(omega);
  epsilon = degToRad(epsilon);
	
  /**Geometric Mean Longitude of the Sun */
  let L0 = 280.46646 + T * (36000.76983 + 0.0003032 * T);
	
  /**Geometric Mean Anomaly of the Sun */
  let M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  M = degToRad(M);
  const sinM = Math.sin(M);
  const sin2M = Math.sin(M+M);
  const sin3M = Math.sin(M+M+M);
  
  /**Equation of center for the sun */
  let C = sinM * (1.914602 - T * (0.004817 + 0.000014 * T))
        + sin2M * (0.019993 - 0.000101 * T)
        + sin3M * 0.000289;
	
  /**True longitude of the Sun */
  const O = L0 + C;
	
  /**Apparent longitude of the Sun */
  let lambda = O - 0.00569 - 0.00478 * Math.sin(omega);
  lambda = degToRad(lambda);
	
  /**Apparent declination of the Sun */
  const delta = Math.asin(Math.sin(epsilon) * Math.sin(lambda));
	
  /**Apparent right ascension of the Sun*/
  const alpha = Math.atan2(
    Math.cos(epsilon) * Math.sin(lambda),
    Math.cos(lambda)
  );
    
  /**Eccentricity of earth's orbit */
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);

  /**Sun's radius vector in astronomical units */
  C = degToRad(C);
  const R = (1.000001018 * (1 - e**2)) / (1 + e * Math.cos(M + C));

  return {
    distance: R,
    rightAscension: norm(radToDeg(alpha)),
    declination: radToDeg(delta),
  };
}


function angularDifference(first, second) {
    const difference = normHA(first - second);
    return Math.abs(difference) * 3600;
}

/**
 * Compare the Sun calculations over a range of dates or a supplied date list.
 *
 * @param {number|Date|string|number[]|Date[]|string[]} startDays - Starting day
 *   in Y2K days, or an array of dates/days to compare.
 * @param {number|Date|string} endDays - Ending day in Y2K days.
 * @param {number} intervalDays - Number of days between samples (default 1).
 * @param {number} intervalHours - Additional hours between samples (default 0).
 * @returns {object} Sample count and maximum/average pairwise differences.
 */
function compareSunPositions(startDays, endDays, intervalDays = 1, intervalHours = 0) {
    let samples;
    if (Array.isArray(startDays)) {
        samples = startDays.map(date => days(date));
    } else {
        const start = startDays;
        const end = endDays || start;
        const step = intervalDays + intervalHours / 24;

        if (!Number.isFinite(step) || step <= 0)
            throw new RangeError("The comparison interval must be greater than zero.");

        samples = [];
        for (let date = start; date <= end; date += step)
            samples.push(date);
    }

    const methods = [
        {
            name: "SunPosition",
            calculate(date) {
                const result = SunPosition(date);
                return { rightAscension: result.rightAscension, declination: result.declination, distance: result.distance };
            }
        },
        {
            name: "positionMeens",
            calculate(date) {
                const result = position("Meens", date);
                return { rightAscension: result.RA, declination: result.dec, distance: result.r };
            }
        },
        {
            name: "positionSun",
            calculate(date) {
                const result = position("Sun", date);
                return { rightAscension: result.RA, declination: result.dec, distance: result.r };
            }
        }
    ];

    const differences = {};
    const maximum = {};
    const minimum = {};
    const average = {};

    for (let firstIndex = 0; firstIndex < methods.length; firstIndex++) {
        for (let secondIndex = firstIndex + 1; secondIndex < methods.length; secondIndex++) {
            const first = methods[firstIndex];
            const second = methods[secondIndex];
            const pair = `${first.name}_vs_${second.name}`;
            differences[pair] = {
                rightAscension: [], declination: [], distance: []
            };

            for (const date of samples) {
                const firstResult = first.calculate(date);
                const secondResult = second.calculate(date);
                differences[pair].rightAscension.push(angularDifference(firstResult.rightAscension, secondResult.rightAscension));
                differences[pair].declination.push(Math.abs(firstResult.declination - secondResult.declination));
                differences[pair].distance.push(Math.abs(firstResult.distance - secondResult.distance));
            }

            const summarize = field => {
                const values = differences[pair][field];
                const sum = values.reduce((total, value) => total + value, 0);
                const maximumValue = values.length ? Math.max(...values) : 0;
                const maximumIndex = values.indexOf(maximumValue);
                const minimumValue = values.length ? Math.min(...values) : 0;
                const minimumIndex = values.indexOf(minimumValue);
                return {
                    maximum: maximumValue,
                    maximumAt: maximumIndex >= 0 ? samples[maximumIndex] : null,
                    minimum: minimumValue,
                    minimumAt: minimumIndex >= 0 ? samples[minimumIndex] : null,
                    average: values.length ? sum / values.length : 0
                };
            };

            maximum[pair] = {
                rightAscension: summarize("rightAscension").maximum,
                rightAscensionAt: daysToDate(summarize("rightAscension").maximumAt),
                declination: summarize("declination").maximum,
                declinationAt: daysToDate(summarize("declination").maximumAt),
                distance: summarize("distance").maximum,
                distanceAt: daysToDate(summarize("distance").maximumAt)
            };
            minimum[pair] = {
                rightAscension: summarize("rightAscension").minimum,
                rightAscensionAt: daysToDate(summarize("rightAscension").minimumAt),
                declination: summarize("declination").minimum,
                declinationAt: daysToDate(summarize("declination").minimumAt),
                distance: summarize("distance").minimum,
                distanceAt: daysToDate(summarize("distance").minimumAt)
            };
            average[pair] = {
                rightAscension: summarize("rightAscension").average,
                declination: summarize("declination").average,
                distance: summarize("distance").average
            };
        }
    }

    return {
        sampleCount: samples.length,
        startDate: daysToDate(startDays),
        endDate: daysToDate(endDays),
        maximumDifferences: maximum,
        minimumDifferences: minimum,
        averageDifferences: average
    };
}

let date = days("1992-10-13")
console.log(daysToDate(date))
console.log("SunPosition:", SunPosition(date))
console.log("position:", position("Sun", date))
console.log(compareSunPositions(days("1900-01-01"), days("2099-12-31")))

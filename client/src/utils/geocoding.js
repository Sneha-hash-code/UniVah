import { locationList } from "../data/locations";

const EARTH_RADIUS_MILES = 3958.8;

export function haversineMiles(posA, posB) {
  if (!Array.isArray(posA) || !Array.isArray(posB)) return null;
  const [lat1, lon1] = posA;
  const [lat2, lon2] = posB;
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lon1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lon2)
  ) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(a));
}

export function matchKnownLocation(query) {
  if (!query || typeof query !== "string") return null;
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  // 1. Exact full name match
  const exact = locationList.find(
    (loc) => loc.name.toLowerCase() === normalized
  );
  if (exact) return exact;

  // 2. Specific landmark/alias matches first (prefer non-City before City)
  const prioritized = [...locationList].sort((a, b) => {
    if (a.category !== "City" && b.category === "City") return -1;
    if (a.category === "City" && b.category !== "City") return 1;
    return b.name.length - a.name.length;
  });

  const aliasMatch = prioritized.find((loc) =>
    loc.aliases?.some(
      (alias) => normalized.includes(alias) || alias.includes(normalized)
    )
  );
  if (aliasMatch) return aliasMatch;

  // 3. Name / city substring fallback
  return (
    prioritized.find(
      (loc) =>
        loc.name.toLowerCase().includes(normalized) ||
        normalized.includes(loc.name.split(",")[0].toLowerCase())
    ) || null
  );
}

export function filterKnownLocations(query) {
  const normalized = (query || "").trim().toLowerCase();
  if (!normalized) {
    // Show key landmarks and cities first
    return locationList.slice(0, 10);
  }

  return locationList.filter((loc) => {
    if (loc.name.toLowerCase().includes(normalized)) return true;
    if (loc.city.toLowerCase().includes(normalized)) return true;
    if (loc.category.toLowerCase().includes(normalized)) return true;
    return loc.aliases?.some((alias) => alias.includes(normalized));
  });
}

export function coordsObjectToTuple(coords) {
  if (
    coords &&
    Number.isFinite(Number(coords.lat)) &&
    Number.isFinite(Number(coords.lng))
  ) {
    return [Number(coords.lat), Number(coords.lng)];
  }
  return null;
}

export function resolvePlacePosition(text, explicitCoords) {
  const fromExplicit = coordsObjectToTuple(explicitCoords);
  if (fromExplicit) return fromExplicit;
  const known = matchKnownLocation(text);
  return known ? known.position : null;
}

function formatNominatimName(item) {
  const addr = item.address || {};
  const primary =
    item.name ||
    [addr.house_number, addr.road].filter(Boolean).join(" ") ||
    addr.amenity ||
    addr.shop ||
    addr.university ||
    item.display_name?.split(",")[0];
  const city =
    addr.city || addr.town || addr.village || addr.hamlet || addr.county || "";
  const state = addr.state === "Louisiana" ? "LA" : addr.state || "";

  const parts = [primary, city, state].filter(Boolean);
  // Deduplicate adjacent identical segments (e.g., Ruston, Ruston, LA)
  const deduped = parts.filter(
    (part, idx) =>
      idx === 0 || part.toLowerCase() !== parts[idx - 1].toLowerCase()
  );
  return deduped.join(", ") || item.display_name;
}

export async function searchAddressSuggestions(query, signal) {
  const trimmed = (query || "").trim();
  if (trimmed.length < 3) return [];

  const params = new URLSearchParams({
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
    countrycodes: "us",
    viewbox: "-94.4,33.1,-90.9,30.1",
    q: trimmed,
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    {
      signal,
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) return [];
  const results = await response.json();
  if (!Array.isArray(results)) return [];

  return results
    .map((item) => {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      const name = formatNominatimName(item);
      return {
        name,
        subtitle: item.display_name,
        category: "Address",
        position: [lat, lon],
        source: "osm",
      };
    })
    .filter(Boolean);
}

export async function reverseGeocodePosition(lat, lng) {
  const nearest = findNearestKnownLocation([lat, lng]);
  try {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(lat),
      lon: String(lng),
      zoom: "17",
      addressdetails: "1",
    });
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      { headers: { Accept: "application/json" } }
    );
    if (!response.ok) throw new Error("Reverse geocode failed");
    const data = await response.json();
    const formatted = formatNominatimName(data);
    if (formatted) return formatted;
  } catch {
    // Fallback to nearest curated campus/city place
  }

  if (nearest && nearest.distanceMiles <= 8) {
    return `Near ${nearest.location.name}`;
  }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

export function findNearestKnownLocation(position) {
  if (!Array.isArray(position)) return null;
  let best = null;
  for (const loc of locationList) {
    const dist = haversineMiles(position, loc.position);
    if (dist !== null && (!best || dist < best.distanceMiles)) {
      best = { location: loc, distanceMiles: dist };
    }
  }
  return best;
}

export function doesRideLocationMatch(
  rideText,
  rideCoords,
  searchText,
  searchCoords,
  radiusMiles = 15
) {
  const normalizedSearch = (searchText || "").trim().toLowerCase();
  const normalizedRide = (rideText || "").trim().toLowerCase();

  if (!normalizedSearch && !searchCoords) {
    return { matched: true, exact: true, distanceMiles: null };
  }

  // 1. Direct text match
  if (
    normalizedSearch &&
    (normalizedRide.includes(normalizedSearch) ||
      normalizedSearch.includes(normalizedRide))
  ) {
    return { matched: true, exact: true, distanceMiles: 0 };
  }

  // 2. City token match (e.g. searching "Louisiana Tech University, Ruston, LA" matches "Ruston, LA")
  const searchKnown = matchKnownLocation(searchText);
  const rideKnown = matchKnownLocation(rideText);
  if (
    searchKnown &&
    rideKnown &&
    searchKnown.city.toLowerCase() === rideKnown.city.toLowerCase()
  ) {
    const dist = haversineMiles(
      searchCoords || searchKnown.position,
      coordsObjectToTuple(rideCoords) || rideKnown.position
    );
    return { matched: true, exact: false, distanceMiles: dist };
  }

  // 3. Coordinate proximity match
  const resolvedSearchPos =
    searchCoords || (searchKnown ? searchKnown.position : null);
  const resolvedRidePos =
    coordsObjectToTuple(rideCoords) || (rideKnown ? rideKnown.position : null);

  if (resolvedSearchPos && resolvedRidePos) {
    const dist = haversineMiles(resolvedSearchPos, resolvedRidePos);
    if (dist !== null && dist <= radiusMiles) {
      return { matched: true, exact: dist < 1, distanceMiles: dist };
    }
  }

  return { matched: false, exact: false, distanceMiles: null };
}

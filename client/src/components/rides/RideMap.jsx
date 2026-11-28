import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { locations } from "../../data/locations";

const DEFAULT_PICKUP = locations["Ruston, LA"];
const DEFAULT_DESTINATION = locations["Monroe, LA"];

function createPinIcon(fill, label) {
  return L.divIcon({
    className: "custom-univah-pin",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:${fill};border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.28);color:#ffffff;font-family:Inter,sans-serif;font-size:11px;font-weight:700;">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

const pickupIcon = createPinIcon("#1B365D", "A");
const destinationIcon = createPinIcon("#1F6E43", "B");

function matchLocationByName(query) {
  if (!query || typeof query !== "string") return null;
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  // Exact key match first
  const exact = Object.values(locations).find(
    (item) => item.name.toLowerCase() === normalized
  );
  if (exact) return exact;

  // Match longer city names first (e.g. "west monroe" before "monroe")
  const sorted = Object.values(locations).sort(
    (a, b) => b.name.length - a.name.length
  );
  return (
    sorted.find((item) => {
      const city = item.name.split(",")[0].toLowerCase();
      return normalized.includes(city) || city.includes(normalized);
    }) || null
  );
}

function resolveLocation(loc, defaultLoc) {
  if (!loc) return defaultLoc;
  if (typeof loc === "string") {
    const matched = matchLocationByName(loc);
    return matched || { name: loc, position: defaultLoc.position };
  }
  if (typeof loc === "object") {
    if (
      Array.isArray(loc.position) &&
      loc.position.length === 2 &&
      typeof loc.position[0] === "number" &&
      typeof loc.position[1] === "number"
    ) {
      const matched = loc.name ? matchLocationByName(loc.name) : null;
      return matched || loc;
    }
    if (loc.name) {
      return matchLocationByName(loc.name) || { name: loc.name, position: defaultLoc.position };
    }
  }
  return defaultLoc;
}

function FitRouteBounds({ pickupPos, destPos }) {
  const map = useMap();

  useEffect(() => {
    if (!pickupPos || !destPos) return;
    const samePoint =
      pickupPos[0] === destPos[0] && pickupPos[1] === destPos[1];
    if (samePoint) {
      map.setView(pickupPos, 11);
      return;
    }
    const bounds = L.latLngBounds([pickupPos, destPos]);
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 12 });
  }, [map, pickupPos, destPos]);

  return null;
}

function RideMap({ pickup, destination, heightClass = "h-80" }) {
  const resolvedPickup = resolveLocation(pickup, DEFAULT_PICKUP);
  const resolvedDestination = resolveLocation(destination, DEFAULT_DESTINATION);

  const center = [
    (resolvedPickup.position[0] + resolvedDestination.position[0]) / 2,
    (resolvedPickup.position[1] + resolvedDestination.position[1]) / 2,
  ];

  const route = [resolvedPickup.position, resolvedDestination.position];

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
      <MapContainer
        center={center}
        zoom={10}
        scrollWheelZoom={false}
        className={`${heightClass} w-full`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitRouteBounds
          pickupPos={resolvedPickup.position}
          destPos={resolvedDestination.position}
        />

        <Polyline
          positions={route}
          pathOptions={{
            color: "#1B365D",
            weight: 4,
            dashArray: "8 6",
            opacity: 0.85,
          }}
        />

        <Marker position={resolvedPickup.position} icon={pickupIcon}>
          <Popup>
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Pickup
            </span>
            <br />
            <strong className="text-sm text-zinc-900">{resolvedPickup.name}</strong>
          </Popup>
        </Marker>

        <Marker position={resolvedDestination.position} icon={destinationIcon}>
          <Popup>
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Destination
            </span>
            <br />
            <strong className="text-sm text-zinc-900">
              {resolvedDestination.name}
            </strong>
          </Popup>
        </Marker>
      </MapContainer>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-4 py-2.5 text-xs text-zinc-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-navy" />
            <span>{resolvedPickup.name}</span>
          </span>
          <span className="text-zinc-300">→</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-pine" />
            <span>{resolvedDestination.name}</span>
          </span>
        </div>
        <span className="text-zinc-400">Approximate corridor</span>
      </div>
    </div>
  );
}

export default RideMap;

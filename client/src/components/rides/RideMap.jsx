import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { locations } from "../../data/locations";
import {
  matchKnownLocation,
  resolvePlacePosition,
} from "../../utils/geocoding";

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

function createRideDotIcon(price) {
  return L.divIcon({
    className: "custom-univah-ride-pin",
    html: `<div style="display:inline-flex;align-items:center;justify-content:center;padding:2px 7px;border-radius:9999px;background:#ffffff;border:2px solid #1B365D;box-shadow:0 2px 6px rgba(0,0,0,0.2);color:#1B365D;font-family:Inter,sans-serif;font-size:11px;font-weight:700;white-space:nowrap;">$${price}</div>`,
    iconSize: [40, 24],
    iconAnchor: [20, 12],
    popupAnchor: [0, -12],
  });
}

const pickupIcon = createPinIcon("#1B365D", "A");
const destinationIcon = createPinIcon("#1F6E43", "B");

function resolveLocation(loc, explicitCoords, defaultLoc) {
  if (Array.isArray(explicitCoords) && explicitCoords.length === 2) {
    const label =
      typeof loc === "string" ? loc : loc?.name || defaultLoc.name;
    return { name: label, position: explicitCoords };
  }
  if (!loc) return defaultLoc;
  if (typeof loc === "string") {
    const matched = matchKnownLocation(loc);
    return matched || { name: loc, position: defaultLoc.position };
  }
  if (typeof loc === "object") {
    if (
      Array.isArray(loc.position) &&
      loc.position.length === 2 &&
      typeof loc.position[0] === "number" &&
      typeof loc.position[1] === "number"
    ) {
      return loc;
    }
    if (loc.name) {
      return (
        matchKnownLocation(loc.name) || {
          name: loc.name,
          position: defaultLoc.position,
        }
      );
    }
  }
  return defaultLoc;
}

function FitRouteBounds({ pickupPos, destPos, skipAutoFit }) {
  const map = useMap();

  useEffect(() => {
    if (skipAutoFit || !pickupPos || !destPos) return;
    const samePoint =
      pickupPos[0] === destPos[0] && pickupPos[1] === destPos[1];
    if (samePoint) {
      map.setView(pickupPos, 13);
      return;
    }
    const bounds = L.latLngBounds([pickupPos, destPos]);
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
  }, [map, pickupPos, destPos, skipAutoFit]);

  return null;
}

function MapClickHandler({ pickMode, onMapSelect }) {
  useMapEvents({
    click(e) {
      if (!pickMode || !onMapSelect) return;
      onMapSelect(pickMode, [e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function RideMap({
  pickup,
  destination,
  pickupCoords = null,
  destinationCoords = null,
  pickMode = null,
  onMapSelect,
  rides = [],
  heightClass = "h-80",
}) {
  const navigate = useNavigate();

  const resolvedPickup = resolveLocation(pickup, pickupCoords, DEFAULT_PICKUP);
  const resolvedDestination = resolveLocation(
    destination,
    destinationCoords,
    DEFAULT_DESTINATION
  );

  const center = [
    (resolvedPickup.position[0] + resolvedDestination.position[0]) / 2,
    (resolvedPickup.position[1] + resolvedDestination.position[1]) / 2,
  ];

  const route = [resolvedPickup.position, resolvedDestination.position];

  const rideMarkers = (rides || [])
    .map((ride) => {
      const pos = resolvePlacePosition(ride.from, ride.fromCoordinates);
      if (!pos) return null;
      return { ride, pos };
    })
    .filter(Boolean);

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
      {pickMode && (
        <div className="flex items-center justify-between border-b border-navy/20 bg-navy px-3.5 py-2 text-xs font-medium text-white">
          <span>
            Click anywhere on the map to set{" "}
            <strong className="font-semibold">
              {pickMode === "pickup" ? "Pickup (A)" : "Destination (B)"}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => onMapSelect && onMapSelect(null, null)}
            className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold hover:bg-white/25"
          >
            Done
          </button>
        </div>
      )}

      <div className={pickMode ? "cursor-crosshair" : ""}>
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
            skipAutoFit={Boolean(pickMode)}
          />

          <MapClickHandler pickMode={pickMode} onMapSelect={onMapSelect} />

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
                Pickup (A)
              </span>
              <br />
              <strong className="text-sm text-zinc-900">
                {resolvedPickup.name}
              </strong>
            </Popup>
          </Marker>

          <Marker
            position={resolvedDestination.position}
            icon={destinationIcon}
          >
            <Popup>
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Destination (B)
              </span>
              <br />
              <strong className="text-sm text-zinc-900">
                {resolvedDestination.name}
              </strong>
            </Popup>
          </Marker>

          {rideMarkers.map(({ ride, pos }, idx) => (
            <Marker
              key={ride._id || ride.id || idx}
              position={pos}
              icon={createRideDotIcon(ride.price)}
            >
              <Popup>
                <div className="min-w-44 space-y-1.5 text-xs">
                  <p className="font-semibold text-zinc-900">
                    {ride.from} → {ride.to}
                  </p>
                  <p className="text-zinc-600">
                    {ride.driver?.name || "Student Driver"} • $
                    {ride.price}/seat
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/ride/${ride._id || ride.id}`)}
                    className="mt-1 inline-block font-semibold text-navy underline"
                  >
                    View Ride Details →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-4 py-2.5 text-xs text-zinc-600">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-navy" />
            <span className="max-w-44 truncate">{resolvedPickup.name}</span>
          </span>
          <span className="text-zinc-300">→</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-pine" />
            <span className="max-w-44 truncate">
              {resolvedDestination.name}
            </span>
          </span>
        </div>
        {rideMarkers.length > 0 ? (
          <span className="text-zinc-500">
            {rideMarkers.length} ride pin{rideMarkers.length === 1 ? "" : "s"} on
            map
          </span>
        ) : (
          <span className="text-zinc-400">Approximate corridor</span>
        )}
      </div>
    </div>
  );
}

export default RideMap;

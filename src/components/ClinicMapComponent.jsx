import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom SVG Pin for modern medical map markers
const locationIcon = new L.DivIcon({
  className: "custom-leaflet-marker",
  html: `
    <div style="background-color: #2563eb; color: white; width: 34px; height: 34px; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(37,99,235,0.4); border: 2px solid white;">
      <svg style="width: 18px; height: 18px; fill: white;" viewBox="0 0 24 24">
        <path d="M19 10.5V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v4.5C3.34 11.78 2.25 13.76 2.25 16c0 3.31 2.69 6 6 6h7.5c3.31 0 6-2.69 6-6 0-2.24-1.09-4.22-2.75-5.5zM11 7h2v3h3v2h-3v3h-2v-3H8v-2h3V7z"/>
      </svg>
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
  popupAnchor: [0, -20],
});

const ClinicMapComponent = ({ clinicData = [] }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || !clinicData.length) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const defaultLat = clinicData[0]?.lat || 30.7333;
    const defaultLng = clinicData[0]?.long || 76.7794;

    const map = L.map(mapRef.current, {
      scrollWheelZoom: false,
    }).setView([defaultLat, defaultLng], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    const markers = [];

    clinicData.forEach((clinic) => {
      if (!clinic.lat || !clinic.long) return;

      const doctorName = clinic.doctorId?.name
        ? `Dr. ${clinic.doctorId.name}`
        : "Consultant Physician";

      const popupContent = `
        <div style="font-family: sans-serif; padding: 4px; min-width: 180px;">
          <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 800; color: #0f172a;">${clinic.name}</h4>
          <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 600; color: #2563eb;">${doctorName}</p>
          <p style="margin: 0 0 8px 0; font-size: 11px; color: #64748b;">${clinic.address}, ${clinic.city || ""}</p>
          <a href="/about-clinic/${clinic._id}" style="display: inline-block; background-color: #2563eb; color: white; padding: 4px 10px; border-radius: 8px; font-size: 10px; font-weight: 700; text-decoration: none;">View Clinic →</a>
        </div>
      `;

      const marker = L.marker([clinic.lat, clinic.long], { icon: locationIcon })
        .addTo(map)
        .bindPopup(popupContent);

      markers.push([clinic.lat, clinic.long]);
    });

    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers);
      map.fitBounds(bounds, { padding: [40, 40] });
    }

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [clinicData]);

  return (
    <div
      ref={mapRef}
      id="map"
      className="w-full h-[420px] md:h-[480px] bg-slate-100 z-0"
    />
  );
};

export default ClinicMapComponent;

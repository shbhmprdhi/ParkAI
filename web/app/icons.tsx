const paths = {
  parking:
    "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M10 17V7h3a3 3 0 1 1 0 6h-3",
  cash: "M3 5h18v14H3Z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M6 12h.5m11 0h.5",
  entry: "M13 3h7v18h-7M3 12h12m-5-5 5 5-5 5",
  plus: "M12 4v16M4 12h16",
  Overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Operations: "M4 7h16m-5-5 5 5-5 5 M20 17H4m5-5-5 5 5 5",
  Reports: "M3 3v18h18 M7 16v-5m5 5V6m5 10V9",
  Evidence: "M3 7h18v14H3z M8 7l2-4h4l2 4 M9 14a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  Devices: "M3 4h18v12H3z M8 21h8m-4-5v5",
  Access: "M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6",
  "Data Vault": "M3 7h18v14H3z M5 3h14v4 M9 12h6",
  Settings: "M4 6h16M4 12h16M4 18h16 M8 3v6m8 0v6m-6 0v6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11",
  car: "M5 17v3m14-3v3M3 17h18v-6l-3-6H6l-3 6zM3 11h18M7 14h2m6 0h2",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

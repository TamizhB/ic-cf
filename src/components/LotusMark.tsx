export default function LotusMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={className}
      role="img"
      aria-label="Yazhini lotus"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="#8E9B4C" strokeWidth="1.1" strokeLinejoin="round">
        <path d="M24 4c5 9 5 18 0 26-5-8-5-17 0-26Z" fill="#D9C584" />
        <path d="M23 31C14 27 9 20 8 11c9 4 14 11 15 20Z" fill="#C7B36C" />
        <path d="M25 31c9-4 14-11 15-20-9 4-14 11-15 20Z" fill="#C7B36C" />
        <path d="M23 31C12 31 6 27 3 21c9-1 16 3 20 10Z" fill="#A7B45E" />
        <path d="M25 31c11 0 17-4 20-10-9-1-16 3-20 10Z" fill="#A7B45E" />
        <path d="M7 33c9 5 25 5 34 0" stroke="#8E9B4C" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <circle cx="24" cy="31" r="1.6" fill="#B08A4A" />
    </svg>
  );
}

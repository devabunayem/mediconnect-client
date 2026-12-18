"use client";

/**
 * Specialty-matched, continuously animated medical vector icons for MediConnect departments.
 * Uses currentColor so icons adapt cleanly on both light cards and Cobalt hover backgrounds.
 */
export function DepartmentAnimatedIcon({
  department,
  className = "h-6 w-6",
}: {
  department: string;
  className?: string;
}) {
  const key = department.toLowerCase();

  if (key.includes("cardio")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 27.2C16 27.2 5 20.1 5 12.2C5 8.5 7.9 5.5 11.4 5.5C13.6 5.5 15.4 6.6 16 8.2C16.6 6.6 18.4 5.5 20.6 5.5C24.1 5.5 27 8.5 27 12.2C27 20.1 16 27.2 16 27.2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          className="mc-anim-heartbeat origin-center"
        />
        <path
          d="M8.5 15.5H12.2L14.2 11.5L17.4 19.2L19.6 15.5H23.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mc-anim-ecg"
        />
      </svg>
    );
  }

  if (key.includes("derma")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 5C19.5 10.5 23 14.5 23 19.2C23 23.2 19.9 26.5 16 26.5C12.1 26.5 9 23.2 9 19.2C9 14.5 12.5 10.5 16 5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 6.5V10.5M22.5 8.5H26.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          className="mc-anim-sparkle origin-center"
        />
        <path
          d="M6.5 9.5V12.5M5 11H8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="mc-anim-sparkle-delay origin-center"
        />
      </svg>
    );
  }

  if (key.includes("neuro")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M12.5 6.5C9.4 6.5 7 9 7 12C5.6 13 5 14.8 5.5 16.6C5 18.8 6.4 21.3 8.8 22C9.5 24 11.4 25.5 13.8 25.5H15.5V6.5H12.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 6.5C22.6 6.5 25 9 25 12C26.4 13 27 14.8 26.5 16.6C27 18.8 25.6 21.3 23.2 22C22.5 24 20.6 25.5 18.2 25.5H16.5V6.5H19.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="11.5" cy="13.5" r="1.5" fill="currentColor" className="mc-anim-synapse" />
        <circle
          cx="20.5"
          cy="17.5"
          r="1.5"
          fill="currentColor"
          className="mc-anim-synapse-delay"
        />
      </svg>
    );
  }

  if (key.includes("ortho")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <g className="mc-anim-rock origin-center">
          <path
            d="M10.2 6.8C8.6 5.6 6.2 6.4 5.7 8.4C5.3 9.8 6 11.2 7.2 11.8C6 12.6 5.6 14.2 6.4 15.5C7.3 17 9.4 17.3 10.7 16.2L17.4 22.9C16.3 24.2 16.6 26.3 18.1 27.2C19.4 28 21 27.6 21.8 26.4C22.4 27.6 23.8 28.3 25.2 27.9C27.2 27.4 28 25 26.8 23.4C26 22.3 24.6 21.9 23.4 22.4C23.9 21.2 23.5 19.8 22.4 19L15.7 12.3C16.8 11 16.5 8.9 15 8C13.7 7.2 12.1 7.6 11.3 8.8C11.3 8.1 10.9 7.3 10.2 6.8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  if (key.includes("pedia")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <g className="mc-anim-cradle origin-center">
          <circle cx="16" cy="17" r="9.5" stroke="currentColor" strokeWidth="2" />
          <path
            d="M16 7.5C16 5.5 17.5 4.5 19 5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12.8" cy="16" r="1.2" fill="currentColor" />
          <circle cx="19.2" cy="16" r="1.2" fill="currentColor" />
          <path
            d="M13 20C14 21.5 18 21.5 19 20"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  // General Medicine (Animated Stethoscope)
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 6V13C8 16.9 11.1 20 15 20C18.9 20 22 16.9 22 13V6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15 20V23.5C15 25.7 16.8 27.5 19 27.5H21.5C23.7 27.5 25.5 25.7 25.5 23.5V19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="25.5"
        cy="16.5"
        r="2.6"
        stroke="currentColor"
        strokeWidth="2"
        className="mc-anim-heartbeat origin-center"
      />
    </svg>
  );
}

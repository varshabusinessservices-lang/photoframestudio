export interface FoundationShellProps {
  appName: string;
  eyebrow: string;
  title: string;
  description: string;
  details: string[];
}

export function FoundationShell({
  appName,
  eyebrow,
  title,
  description,
  details,
}: FoundationShellProps) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "48px 20px",
      }}
    >
      <section
        style={{
          width: "min(100%, 760px)",
          border: "1px solid #d8dde6",
          borderRadius: 8,
          background: "#ffffff",
          padding: 32,
          boxShadow: "0 16px 40px rgba(20, 24, 31, 0.08)",
        }}
        aria-label={`${appName} foundation status`}
      >
        <p
          style={{
            margin: "0 0 12px",
            color: "#4d5a6d",
            fontSize: 14,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 0,
          }}
        >
          {eyebrow}
        </p>
        <h1
          style={{
            margin: "0 0 12px",
            fontSize: 36,
            lineHeight: 1.15,
            letterSpacing: 0,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: "0 0 24px",
            color: "#4a5363",
            fontSize: 16,
            lineHeight: 1.6,
          }}
        >
          {description}
        </p>
        <ul
          style={{
            display: "grid",
            gap: 10,
            margin: 0,
            padding: 0,
            listStyle: "none",
          }}
        >
          {details.map((detail) => (
            <li
              key={detail}
              style={{
                border: "1px solid #e1e5ec",
                borderRadius: 6,
                padding: "12px 14px",
                color: "#222936",
                background: "#fafbfc",
              }}
            >
              {detail}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}


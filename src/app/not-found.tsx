export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <div style={{ padding: "4rem 1rem", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Page not found</h1>
      <p><a href="/">Go home</a></p>
    </div>
  );
}

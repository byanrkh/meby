const handles = ["byanrkh", "_emtayu"];

export default function Header() {
  return (
    <header className="flex justify-between text-sm text-muted">
      {handles.map((handle) => (
        <a
          key={handle}
          href={`https://instagram.com/${handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        >
          @{handle}
        </a>
      ))}
    </header>
  );
}

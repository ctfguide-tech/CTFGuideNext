export function Footer() {
  return (
    <footer suppressHydrationWarning className="w-full px-4 py-8 text-center text-sm text-neutral-400">
      &copy; {new Date().getFullYear()} CTFGuide
    </footer>
  );
}

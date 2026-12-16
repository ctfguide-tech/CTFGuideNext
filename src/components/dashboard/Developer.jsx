import { Container } from '@/components/Container';

export function Developer() {
  return (
    <Container
      style={{ backgroundColor: '#161716' }}
      className="hidden max-w-6xl rounded-lg text-2xl"
    >
      <h1 className="text-white">Developer Menu</h1>
      <label htmlFor="developer-api-endpoint" className="mt-4 block text-sm font-medium text-neutral-300">
        API Endpoint
      </label>
      <input
        id="developer-api-endpoint"
        placeholder="https://api.ctfguide.com"
        className="mt-1 px-2"
      />
      <button type="button" aria-label="Submit API endpoint" />
    </Container>
  );
}

import Link from 'next/link';
export default function NotFound() {
  return <main className="page narrow"><h1>Not found</h1><p>That lesson or exercise does not exist. <Link href="/">Back to the tracks</Link>.</p></main>;
}

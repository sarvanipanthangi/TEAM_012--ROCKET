import { Link } from '../lib/router.jsx';
export default function NotFound() {
  return (
    <div className="page"><div className="empty">
      <h1>Page not found</h1>
      <p>That link doesn’t lead anywhere.</p>
      <Link to="/" className="btn btn--solid">Back to home</Link>
    </div></div>
  );
}

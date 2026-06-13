import { redirect } from 'next/navigation';

/**
 * Root Not Found Handler
 * 
 * If a user hits a non-existent route without a locale prefix,
 * we redirect them to the default locale's dashboard or 404.
 */
export default function RootNotFound() {
  // Redirect to the English 404 or dashboard
  redirect('/en');
}

import { redirect } from 'next/navigation'

// Home now redirects to projects list (group chat hub)
export default function HomePage() {
  redirect('/projects')
}

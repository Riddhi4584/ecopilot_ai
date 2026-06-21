import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { supabase } from '#/lib/supabase'
import { AppSidebar } from '#/components/layout/AppSidebar'
import { TopBar } from '#/components/layout/TopBar'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      throw redirect({ to: '/auth', search: { redirect: location.href } })
    }
    return { session, user: session.user }
  },
  component: AuthenticatedLayout,
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="glass-card p-8 max-w-md text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-[var(--ink)] mb-2">Something went wrong</h2>
        <p className="text-[var(--ink-subtle)] mb-4">{(error as Error).message}</p>
        <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
      </div>
    </div>
  ),
})

function AuthenticatedLayout() {
  return (
    <div className="flex min-h-screen bg-[var(--bg-base)]">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main
          id="main-content"
          role="main"
          className="flex-1 overflow-auto"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

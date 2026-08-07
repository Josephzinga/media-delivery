import { createRouter, RouterProvider } from '@tanstack/react-router'
import { useUserStore } from "@/store/user.store"
import { getRouter } from './router'



export default function App() {
  const { isAuthenticated, user } = useUserStore()
  const router = getRouter()

  return (
  <RouterProvider router={router} context={{ isAuthenticated, user }} />
  )
}
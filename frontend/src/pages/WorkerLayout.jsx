import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

export default function WorkerLayout() {
  return (
    <div className="shell student">
      <Navbar
        variant="student"
        links={[
          { to: '/worker', label: 'My Works' },
          { to: '/worker/profile', label: 'My Profile' },
        ]}
      />
      <main className="content" style={{ maxWidth: '100%', width: '100%', padding: 0, margin: 0 }}>
        <Outlet />
      </main>
    </div>
  )
}

const studentNavigationItems = [
  { id: 'home', label: 'Home', icon: '⌂', href: '/dashboard' },
  // { id: 'friends', label: 'Friends', icon: '♧', href: '/dashboard' },
  { id: 'settings', label: 'Profile and settings', icon: '⚙', href: '/dashboard' },
]

function Sidebar({ navigate, userType, userRole }) {
  const isModerator =
    userType === 'STUDENT' &&
    (userRole === 'MODERATOR' || userRole === 'ADMIN')

  const navigationItems = studentNavigationItems.map((item) =>
    item.id === 'friends' && isModerator
      ? { ...item, label: 'Admin' }
      : item
  )

  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">STUDENT</p>

      {navigationItems.map((item, idx) => (
        <a
          key={item.id}
          href={item.href}
          onClick={(e) => {
            if (navigate) {
              e.preventDefault()
              navigate(item.href)
            }
          }}
          className={`nav-item ${idx === 0 ? 'active' : ''}`}
          
        >
          <span>{item.icon}</span>
          {item.label}
        </a>
      ))}
      

      {/* <div className="switch-views">
        <p>Switch views to see how admins use LearnHub:</p>

        {userRole === 'ADMIN' && (
          <a
            href="/403"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault()
                navigate('/403')
              }
            }}
          >
            Admin dashboard
          </a>
        )}
      </div> */}
    </nav>
  )
}

export default Sidebar



// const studentNavigationItems = [
//   { id: 'home', label: 'Home', icon: '⌂', href: '/dashboard' },
//   // { id: 'lessons', label: 'My lessons', icon: '▤', href: '/dashboard' },
//   { id: 'friends', label: 'Friends', icon: '♧', href: '/dashboard' },
//   { id: 'settings', label: 'Profile and settings', icon: '⚙', href: '/dashboard' },
// ]

// function Sidebar({ navigate, userType }) {
//   return (
//     <nav className="sidebar" aria-label="Main navigation">
//       <p className="sidebar-label">STUDENT</p>

//       {studentNavigationItems.map((item, idx) => (
//         <a
//           key={item.id}
//           href={item.href}
//           onClick={(e) => {
//             if (navigate) {
//               e.preventDefault()
//               navigate(item.href)
//             }
//           }}
//           className={`nav-item ${idx === 0 ? 'active' : ''}`}
//         >
//           <span>{item.icon}</span>
//           {item.label}
//         </a>
//       ))}

//       <div className="switch-views">
//         <p>Switch views to see how admins use LearnHub:</p>

//         {userType === 'ADMIN' && (
//           <a
//             href="/403"
//             onClick={(e) => {
//               if (navigate) {
//                 e.preventDefault()
//                 navigate('/403')
//               }
//             }}
//           >
//             Admin dashboard
//           </a>
//         )}
//       </div>
//     </nav>
//   )
// }

// export default Sidebar
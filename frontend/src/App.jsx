import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

import StudentHome from './components/StudentHome'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <StudentHome />
    </>
  )
}

export default App

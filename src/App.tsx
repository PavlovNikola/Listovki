import { useState } from 'react'
import Index from './website'
import Test from './website/test'

function App() {
  const [isTesting, setIsTesting] = useState(false)

  return isTesting
    ? <Test onHome={() => setIsTesting(false)} />
    : <Index onStart={() => setIsTesting(true)} />
}

export default App

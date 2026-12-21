import { BrowserRouter } from 'react-router-dom'
import { CateringProvider } from './context/CateringContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'

function App() {
  return (
    <CateringProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </CateringProvider>
  )
}

export default App

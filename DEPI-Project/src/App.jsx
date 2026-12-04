import './App.css'
import { Route, Routes, useParams } from 'react-router-dom'
import Home from './Home.jsx'
import CreatePortfolio from './CreatePortfolio.jsx'
import PortfolioPage from './Portfolio.jsx'

const PortfolioRoute = () => {
  const { slug } = useParams()
  return <PortfolioPage slug={slug} />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/CreatePortfolio" element={<CreatePortfolio />} />
      <Route path="/preview" element={<CreatePortfolio />} />
      <Route path="/portfolio/:slug" element={<PortfolioRoute />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}

export default App

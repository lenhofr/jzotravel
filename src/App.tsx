import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import BlogIndex from './pages/BlogIndex'
import BlogPost from './pages/BlogPost'
import PageMeta from './components/PageMeta'
import ScrollToTop from './components/ScrollToTop'

/** The router is supplied by main.tsx in the browser and entry-server.tsx in the build. */
export default function App() {
  return (
    <>
      <ScrollToTop />
      <PageMeta />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </>
  )
}

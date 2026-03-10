import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import ProductList from './components/ProductList'
import ProductDetail from './components/ProductDetail'
import Layout from './layout/Layout'
import QuoteRequest from './components/QuoteRequest'
import StorefrontHome from './pages/StorefrontHome'
import { useStoreConfig } from './hooks/useStoreConfig'

export default function App() {
	const { config, isLoading } = useStoreConfig();

	return (
		<BrowserRouter>
			<Routes>
				<Route path="/login" element={<Login />} />
				<Route path="/register" element={<Register />} />

				<Route element={<Layout config={config} />}>
					{/* Public Storefront Routes */}
					<Route path="/home" element={<StorefrontHome />} />
					<Route path="/products" element={<ProductList />} />
					<Route path="/products/:id" element={<ProductDetail />} />

					{/* Protected Routes (Implicitly handled by Layout or components) */}
					<Route path="/dashboard" element={<Dashboard />} />
					<Route path="/request-quote" element={<QuoteRequest />} />
					<Route path="/orders" element={<div>Orders Page (Soon)</div>} />
					<Route path="/profile" element={<div>Profile Page (Soon)</div>} />
				</Route>

				<Route path="/" element={<Navigate to="/home" replace />} />
			</Routes>
		</BrowserRouter>
	)
}


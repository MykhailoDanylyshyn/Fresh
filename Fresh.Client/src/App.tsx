import "./App.css";
import { ProductPage } from "./pages/ProductPage";

export default function App() {
  return <ProductPage productId={1} apiBaseUrl="http://localhost:5082" />;
}
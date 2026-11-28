import Header from "./components/Header/Header";
import AppRoutes from "./routes/AppRoutes";

function App() {
    return (
        <>
            <Header cartCount={0} />
            <AppRoutes />
        </>
    );
}

export default App;
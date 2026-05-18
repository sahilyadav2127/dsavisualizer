import {BrowserRouter,Routes,Route} from "react-router";
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Visualizer from './pages/Visualizer.jsx';
import RaceMode from './pages/RaceMode.jsx';
import About from './pages/About.jsx';
import './styles/global.css';

export default function App()
{
    return(
        <>
            <BrowserRouter>

                <Navbar/>

                <main>
                    <Routes>
                        <Route path="/" element={<Home/>}></Route>
                        <Route path="/visualizer" element={<Visualizer/>}></Route>
                        <Route path="/race" element={<RaceMode/>}></Route>
                        <Route path="/about" element={<About/>}></Route>
                    </Routes>
                </main>
            </BrowserRouter>
        </>
    )
}
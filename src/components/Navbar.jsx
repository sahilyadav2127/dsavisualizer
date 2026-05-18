import { NavLink,useNavigate} from "react-router";
import { useState } from "react";
import '../styles/Navbar.css';

export default function Navbar()
{
    const navigate = useNavigate()
    const [isDark, setIsDark] = useState(true);
    const toggleTheme = () => {
        setIsDark(!isDark);
        document.body.classList.toggle('light-mode');
    };
    return(
        <>
            <nav id="navbar">

                {/*                         LOGO   DIV                                                  */}
                <div id="navbarlogo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                    <span>
                        DSA Visualizer
                    </span>
                </div>



                {/*                         PAGES  */}
                <div id="navbarlinks">
                    <NavLink to="/">Home</NavLink>
                    <NavLink to="/visualizer">Visualizer</NavLink>
                    <NavLink to="/race">Race Mode</NavLink>
                    <NavLink to="/about">About</NavLink>
                </div>



                {/*                         TOGGEL        THEME    */}
                <div id="navbarbutton">
                    <button onClick={toggleTheme} style={{ cursor: 'pointer', background: 'none', border: 'none' }}>
                        {isDark ? '🌙' : '☀️'}
                    </button>
                </div>



            </nav>
        </>
    )
}
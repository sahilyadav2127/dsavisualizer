import { useNavigate } from 'react-router';
import '../styles/Home.css';


export default function Home()
{
    const navigate = useNavigate();
    return(
        <>
            {/*                       HOME HEAD SECTION */}
            <section id='homehead'>
                <div className="badge">● INTERACTIVE DSA LEARNING PLATFORM</div>
                
                <h1 className="hero-title">
                    Visualize <span className="highlight-text">Algorithms</span><br />
                    Like Never Before
                </h1>
                
                <p className="hero-subtitle">
                    Step-by-step animated visualizations of sorting, searching and graph algorithms. Learn DSA the visual way.
                </p>
                
                <div className="hero-buttons">
                    <button className="startvisualizingbutton" onClick={() => navigate('/visualizer')}>
                        ▶ Start Visualizing
                    </button>
                    <button className="algorithmrace" onClick={() => navigate('/race')}>
                        ➔ Algorithm Race
                    </button>
                </div>
            </section>
              
            {/*                        HOME LEARN SECTION  */}
            <section id='homelearn'>
                <h3>What You'll Learn</h3>
                <div className="learn-grid">
                    <ul>
                        <li>✔️ Bubble, Quick, Merge & more</li>
                        <li>✔️ BFS, DFS Graph traversal</li>
                        <li>✔️ Live pseudocode steps</li>
                    </ul>
                    <ul>
                        <li>✔️ Binary & Linear Search</li>
                        <li>✔️ Time & Space complexity</li>
                        <li>✔️ Algorithm race & compare</li>
                    </ul>
                </div>
            </section>
        </>
    )
}
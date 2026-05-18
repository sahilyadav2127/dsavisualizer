import '../styles/About.css'; 

export default function About() {
    return (
        <div className="about-container">
            
            {/* 1. HEADER SECTION */}
            <div className="about-header">
                <h1 className="about-title">About <span className="highlight">DSA Visualizer</span></h1>
                <p className="about-subtitle">
                    An interactive platform to make Data Structures & Algorithms easy through beautiful visualizations.
                </p>
            </div>

            {/* 2. THREE INFO CARDS */}
            <div className="info-cards-container">
                {/* Features Card */}
                <div className="info-card">
                    <div className="icon blue">📊</div>
                    <h3>Features</h3>
                    <ul>
                        <li>9+ algorithm visualizations</li>
                        <li>Live pseudocode highlighting</li>
                        <li>Algorithm Race mode</li>
                        <li>Play, Pause, Stop, Step</li>
                    </ul>
                </div>

                {/* Technology Card */}
                <div className="info-card">
                    <div className="icon green">💻</div>
                    <h3>Technology</h3>
                    <ul>
                        <li>HTML5 & CSS3</li>
                        <li>React.js & React Router</li>
                        <li>CSS variables theming</li>
                    </ul>
                </div>

                {/* Algorithms Card */}
                <div className="info-card">
                    <div className="icon orange">⭐</div>
                    <h3>Algorithms</h3>
                    <ul>
                        <li>Bubble, Selection Sort, Insertion</li>
                        <li>Binary & Linear Search</li>
                        <li>Tree Traversal</li>
                    </ul>
                </div>
            </div>

            {/* 3. PROFILE CARD */}
            <div className="profile-card">
                <div className="profile-avatar">
                    <span>SY</span> 
                </div>
                <div className="profile-info">
                    <h2>Sahil Yadav</h2>
                    <h4 className="profile-role">Frontend Developer & DSA Enthusiast</h4>
                    <p>
                        Passionate about creating beautiful and intuitive user interfaces that make complex algorithms easy to understand. Built this Visualizer to help students learn DSA visually.
                    </p>
                    {/* Skills Tags */}
                    <div className="skills-tags">
                        <span>JavaScript</span>
                        <span>DSA</span>
                        <span>React.js</span>
                        <span>Algorithm Visualization</span>
                        <span>CSS</span>
                    </div>
                </div>
            </div>

            {/* 4. GET IN TOUCH  */}
            <div className="about-footer">
                <h2>Get in Touch</h2>
                <p>Have questions, suggestions or want to collaborate? Reach out!</p>
                
                <div className="social-links">
                    <a href="https://github.com/sahilyadav2127" target="_blank" rel="noreferrer">GitHub</a>
                    <a href="https://www.linkedin.com/in/sahil-yadav-542a26354/" target="_blank" rel="noreferrer">LinkedIn</a>
                    <a href="mailto:sahilyadav2127@gmail.com">Email</a>
                    <a href="https://twitter.com" target="_blank" rel="noreferrer">Twitter / X</a>
                </div>
            </div>

        </div>
    );
}
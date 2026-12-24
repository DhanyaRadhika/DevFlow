import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Bug,
  FolderKanban,
  Users,
  Zap,
  ShieldCheck,
  ChartNoAxesCombined,
  ListChecks,
} from "lucide-react";
import "./LandingPage.css";

function LandingPage({ onLogin, onRegister }) {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "features", "about"];

      let current = "home";

      sections.forEach((section) => {
        const element = document.getElementById(section);

        if (element && window.scrollY >= element.offsetTop - 160) {
          current = section;
        }
      });

      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: FolderKanban,
      title: "Project Management",
      description:
        "Organize projects, manage deadlines and keep your team aligned.",
    },
    {
      icon: CheckCircle2,
      title: "Task Tracking",
      description:
        "Create tasks, assign responsibilities and track progress easily.",
    },
    {
      icon: Bug,
      title: "Bug Management",
      description:
        "Report, prioritize and resolve software issues efficiently.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Bring developers, testers and team leads together.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Access",
      description: "Manage workspace access with controlled user permissions.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Progress Insights",
      description:
        "Monitor project activity and understand your team's progress.",
    },
  ];

  const highlights = [
    {
      icon: FolderKanban,
      title: "Projects",
      description: "Organize every project",
    },
    {
      icon: ListChecks,
      title: "Tasks",
      description: "Track every assignment",
    },
    {
      icon: Bug,
      title: "Bugs",
      description: "Resolve issues efficiently",
    },
    {
      icon: Users,
      title: "Team",
      description: "Work better together",
    },
  ];

  return (
    <div className="landing-page">
      <div className="landing-background-glow"></div>

      <header className="landing-navbar">
        <a href="#home" className="landing-brand">
          <span className="landing-logo">D</span>
          <span>DevFlow</span>
        </a>

        <nav className="landing-nav-links">
          {["home", "features", "about"].map((section) => (
            <a
              key={section}
              href={`#${section}`}
              className={activeSection === section ? "nav-active" : ""}
            >
              {section.charAt(0).toUpperCase() + section.slice(1)}
            </a>
          ))}
        </nav>

        <div className="landing-nav-actions">
          <button className="landing-login" onClick={onLogin}>
            Login
          </button>

          <button className="landing-register" onClick={onRegister}>
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="home">
          <div className="hero-content">
            <div className="hero-badge">
              <Zap size={15} />
              Smart Team Collaboration Platform
            </div>

            <h1>
              Manage Projects.
              <br />
              Track Tasks.
              <br />
              <span>Deliver Better.</span>
            </h1>

            <p>
              Bring your entire development workflow together. Manage projects,
              track tasks, report bugs and collaborate with your team using
              DevFlow.
            </p>

            <div className="hero-buttons">
              <button className="hero-primary" onClick={onRegister}>
                Get Started <ArrowRight size={18} />
              </button>

              <button className="hero-secondary" onClick={onLogin}>
                Sign In
              </button>
            </div>

            <div className="hero-trust">
              <ShieldCheck size={17} />
              Organized. Collaborative. Productive.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="dashboard-preview">
              <div className="preview-top">
                <div className="preview-brand">
                  <span>D</span> DevFlow
                </div>
                <div className="preview-dots">
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
              </div>

              <div className="preview-body">
                <div className="preview-sidebar">
                  <div className="preview-side-active"></div>
                  <div></div>
                  <div></div>
                  <div></div>
                  <div></div>
                </div>

                <div className="preview-main">
                  <div className="preview-heading">
                    <div>
                      <small>WORKSPACE OVERVIEW</small>
                      <h3>Dashboard</h3>
                    </div>
                    <span className="preview-avatar">D</span>
                  </div>

                  <div className="preview-stats">
                    <div>
                      <small>Projects</small>
                      <strong>12</strong>
                      <span>Active projects</span>
                    </div>
                    <div>
                      <small>Tasks</small>
                      <strong>48</strong>
                      <span>Total tasks</span>
                    </div>
                  </div>

                  <div className="preview-task-heading">
                    <strong>Recent Tasks</strong>
                    <small>View all</small>
                  </div>

                  <div className="preview-task">
                    <span className="task-check">✓</span>
                    <div>
                      <strong>Design dashboard</strong>
                      <small>UI Development</small>
                    </div>
                    <span className="task-status">Done</span>
                  </div>

                  <div className="preview-task">
                    <span className="task-check pending">•</span>
                    <div>
                      <strong>Fix login issues</strong>
                      <small>Authentication</small>
                    </div>
                    <span className="task-status progress">In Progress</span>
                  </div>

                  <div className="preview-task">
                    <span className="task-check pending">•</span>
                    <div>
                      <strong>Test API integration</strong>
                      <small>Backend Testing</small>
                    </div>
                    <span className="task-status review">Review</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="floating-card floating-top">
              <CheckCircle2 size={19} />
              <div>
                <strong>Task completed</strong>
                <small>Great team progress!</small>
              </div>
            </div>

            <div className="floating-card floating-bottom">
              <Users size={19} />
              <div>
                <strong>Team collaboration</strong>
                <small>Everything in one place</small>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-highlights">
          <div className="section-heading">
            <span>YOUR WORKSPACE AT A GLANCE</span>
            <h2>Everything in one place</h2>
            <p>Manage your development workflow from a single workspace.</p>
          </div>

          <div className="highlight-grid">
            {highlights.map((item) => {
              const Icon = item.icon;

              return (
                <div className="highlight-card" key={item.title}>
                  <div className="highlight-icon">
                    <Icon size={25} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="landing-features" id="features">
          <div className="section-heading">
            <span>WHAT DEVFLOW OFFERS</span>
            <h2>Everything your team needs</h2>
            <p>
              Simplify your workflow with tools designed for modern software
              development teams.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="landing-cta" id="about">
          <div>
            <span>READY TO GET STARTED?</span>
            <h2>Make teamwork flow with DevFlow.</h2>
            <p>
              Start managing your projects and collaborating with your team
              today.
            </p>
          </div>

          <button onClick={onRegister}>
            Create Your Account <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-brand">
          <span className="landing-logo">D</span>
          DevFlow
        </div>
        <p>© 2026 DevFlow. Teamwork made simpler.</p>
      </footer>
    </div>
  );
}

export default LandingPage;

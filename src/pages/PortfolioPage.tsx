import AdventureScene from '../components/AdventureScene';
import {
  about,
  currentRole,
  earlierRoles,
  featuredProjects,
  hero,
  identity,
  moreProjects,
  proof,
  solve,
} from '../data/portfolioData';

const external = { target: '_blank', rel: 'noopener noreferrer' };

function PortfolioPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <a className="wordmark" href="#top">{identity.name}</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-text">
            <h1>{hero.headline}</h1>
            <p>{hero.intro}</p>
            <div className="actions">
              <a className="button" href={`mailto:${identity.email}`}>Email me</a>
              <a className="link" href={identity.resume} download="YashDorshetwar_Resume.pdf">Download resume</a>
            </div>
          </div>
          <img
            className="hero-photo"
            src="/images/hero.webp"
            width={1600}
            height={1200}
            alt="Yash standing in a gap between two tall rock walls, one hand on the stone"
          />
        </section>

        <section className="solve" id="solve">
          <AdventureScene />
          <h2 data-text>{solve.headline}</h2>
        </section>

        <section className="wrap" aria-label="Highlights">
          <dl className="proof">
            {proof.map((item) => (
              <div key={item.figure}>
                <dt>{item.figure}</dt>
                <dd>{item.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap section" id="work">
          <h2>Work</h2>
          <article className="current">
            <p className="statement">{currentRole.statement}</p>
            <div>
              <h3>{currentRole.company}</h3>
              <p className="meta">{currentRole.role}, {currentRole.period}</p>
              <p>{currentRole.detail}</p>
            </div>
          </article>
          <ol className="steps" aria-label="How the platform makes a video">
            {currentRole.steps.map((step) => (
              <li key={step.name}>
                <h4>{step.name}</h4>
                <p>{step.detail}</p>
                <p className="meta">{step.tool}</p>
              </li>
            ))}
          </ol>
          <p className="result">{currentRole.result}</p>
          <ul className="rows">
            {earlierRoles.map((job) => (
              <li key={job.company}>
                <div>
                  <h3>{job.company}</h3>
                  <p className="meta">{job.role}, {job.period}</p>
                </div>
                <p>{job.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="projects section" id="projects">
          <div className="wrap">
            <h2>Projects</h2>
            <div className="featured">
              {featuredProjects.map((project) => (
                <article key={project.id}>
                  <div className={`visual visual-${project.id}`}>
                    {project.id === 'dsync' ? (
                      <>
                        <img src="/images/dsync-map.webp" alt="DsYnc live map screen" loading="lazy" />
                        <img src="/images/dsync-replay.webp" alt="DsYnc trip replay screen" loading="lazy" />
                      </>
                    ) : (
                      <img src="/images/afterhours.webp" alt="Illustration of a group of friends waving" loading="lazy" />
                    )}
                  </div>
                  <h3>{project.name}</h3>
                  <p>{project.detail}</p>
                  <p className="meta">{project.tools}</p>
                  <p className="links">
                    <a className="link" href={project.url} {...external}>Visit {project.name}</a>
                    <a className="link" href={project.code} aria-label={`${project.name} code on GitHub`} {...external}>Code</a>
                  </p>
                </article>
              ))}
            </div>
            <ul className="rows">
              {moreProjects.map((project) => (
                <li key={project.name}>
                  <div>
                    <h3>{project.name}</h3>
                    <p className="meta">{project.tools}</p>
                  </div>
                  <div>
                    <p>{project.detail}</p>
                    {project.code && (
                      <a className="link" href={project.code} aria-label={`${project.name} code on GitHub`} {...external}>Code</a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wrap section about" id="about">
          <div className="about-text">
            <h2>About</h2>
            <p className="statement">{about.text}</p>
            <dl>
              <div>
                <dt>Education</dt>
                {about.education.map((item) => (
                  <dd key={item.degree}>{item.degree}<span>{item.school}</span></dd>
                ))}
              </div>
              {about.skills.map((skill) => (
                <div key={skill.group}>
                  <dt>{skill.group}</dt>
                  <dd>{skill.items}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="photos">
            <img className="photo-wide" src="/images/red-rock.webp" alt="Yash standing on red rock in front of a sandstone butte under a blue sky" loading="lazy" />
            <img src="/images/summit.webp" alt="Yash sitting on a summit rock above a desert valley" loading="lazy" />
            <img src="/images/canyon.webp" alt="Sandstone spire against a deep blue sky" loading="lazy" />
          </div>
        </section>
      </main>

      <footer className="contact" id="contact">
        <div className="wrap">
          <h2>Have a role in mind? Say hello.</h2>
          <a className="email" href={`mailto:${identity.email}`}>{identity.email}</a>
          <p className="links">
            <a className="link" href={identity.linkedin} {...external}>LinkedIn</a>
            <a className="link" href={identity.github} {...external}>GitHub</a>
            <a className="link" href={identity.resume} download="YashDorshetwar_Resume.pdf">Resume</a>
          </p>
        </div>
      </footer>
    </>
  );
}

export default PortfolioPage;

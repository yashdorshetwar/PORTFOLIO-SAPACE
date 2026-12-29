import AdventureScene from '../components/AdventureScene';
import Window from '../components/Window';
import { about, identity, intro, planNotice, projects, years } from '../data/portfolioData';
import { useDrift } from '../hooks/useDrift';

type Project = { name: string; detail: string; tools: string; url?: string; code?: string };

function ProjectText({ project }: { project: Project }) {
  return (
    <div className="window-text">
      <p>{project.detail}</p>
      <p className="tools">{project.tools}</p>
      {(project.url || project.code) && (
        <p className="links">
          {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer">Visit {project.name}</a>}
          {project.code && (
            <a href={project.code} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} code on GitHub`}>Code</a>
          )}
        </p>
      )}
    </div>
  );
}

function PortfolioPage() {
  useDrift();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <main id="main">
        <section className="plaza" id="top">
          <AdventureScene />
          <div className="intro" data-text>
            <h1><span className="name">{identity.name}</span> <span className="role">AI Engineer</span></h1>
            <p className="lead">{intro.lead}</p>
            <p>{intro.detail}</p>
          </div>
        </section>

        <section className="stage" id="work">
          <h2>Work</h2>
          <div className="windows">
            <Window name={planNotice.title} className="w-plan" depth={30}>
              <div className="window-text">
                <p className="statement">{planNotice.statement}</p>
                <dl className="facts">
                  {planNotice.facts.map((fact) => (
                    <div key={fact.figure}><dt>{fact.figure}</dt><dd>{fact.label}</dd></div>
                  ))}
                </dl>
                <ol className="steps">
                  {planNotice.steps.map((step) => (
                    <li key={step.name}><strong>{step.name}</strong>{step.detail}<span className="tools">{step.tool}</span></li>
                  ))}
                </ol>
                <p>{planNotice.note}</p>
              </div>
            </Window>

            <Window name={projects.dsync.name} className="w-dsync" depth={90}>
              <div className="phones">
                <img src="/images/dsync-map.webp" alt="DsYnc live map screen" width={560} height={1219} loading="lazy" />
                <img src="/images/dsync-replay.webp" alt="DsYnc trip replay screen" width={560} height={1212} loading="lazy" />
              </div>
              <ProjectText project={projects.dsync} />
            </Window>

            <Window name={projects.afterhours.name} className="w-after" depth={50}>
              <img src="/images/afterhours-site.webp" alt="AfterHours home page: Make real friends after work" width={1200} height={528} loading="lazy" />
              <ProjectText project={projects.afterhours} />
            </Window>

            <Window name={projects.gradops.name} className="w-grad" depth={100}>
              <img src="/images/gradops-site.webp" alt="GradOps home page: Early-career jobs for recent graduates" width={1200} height={592} loading="lazy" />
              <ProjectText project={projects.gradops} />
            </Window>

            <Window name={projects.counter.name} className="w-counter" depth={40}>
              <ProjectText project={projects.counter} />
            </Window>

            <Window name={projects.goods.name} className="w-goods" depth={80}>
              <ProjectText project={projects.goods} />
            </Window>
          </div>
        </section>

        <section className="years" id="experience">
          <h2>Experience</h2>
          <ul>
            {years.map((item, i) => (
              <li key={item.title}>
                <span className={`year${years[i - 1]?.year === item.year ? ' repeat' : ''}`}>{item.year}</span>
                <div><h3>{item.title}</h3><p>{item.detail}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="about" id="about">
          <div>
            <h2>About</h2>
            <p className="statement">{about.text}</p>
            <dl className="skills">
              {about.skills.map((skill) => (
                <div key={skill.group}><dt>{skill.group}</dt><dd>{skill.items}</dd></div>
              ))}
            </dl>
          </div>
          <div className="photos">
            <img className="p-gap" data-depth={30} src="/images/rock-gap.webp" alt="Yash standing in a gap between two tall rock walls, one hand on the stone" width={1600} height={1200} loading="lazy" />
            <img className="p-red" data-depth={70} src="/images/red-rock.webp" alt="Yash standing on red rock in front of a sandstone butte under a blue sky" width={1024} height={768} loading="lazy" />
            <img className="p-summit" data-depth={110} src="/images/summit.webp" alt="Yash sitting on a summit rock above a desert valley" width={800} height={1739} loading="lazy" />
          </div>
        </section>

        <section className="contact" id="contact">
          <h2>Say hello.</h2>
          <a className="email" href={`mailto:${identity.email}`}>{identity.email}</a>
          <p className="links">
            <a href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={identity.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={identity.resume} download="YashDorshetwar_Resume.pdf">Download resume</a>
          </p>
        </section>
      </main>

      <nav className="dock" aria-label="Main">
        <a href="#work">Work</a>
        <a href="#experience">Experience</a>
        <a href="#about">About</a>
        <a href={identity.resume} download="YashDorshetwar_Resume.pdf">Resume</a>
        <a className="dock-mail" href={`mailto:${identity.email}`}>Email me</a>
      </nav>
    </>
  );
}

export default PortfolioPage;

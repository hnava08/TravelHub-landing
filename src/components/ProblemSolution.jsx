import { motion } from 'framer-motion';
import Reveal from './Reveal';
import { useI18n } from '../context/I18nContext';
import { siteImages } from '../config/siteImages';
import './ProblemSolution.css';

export default function ProblemSolution() {
  const { t } = useI18n();
  const section = t('landing.problem');

  return (
    <section className="problem-solution" id="problema">
      <div className="container">
        <Reveal className="problem-solution__header" as="header">
          <span className="section-label">{section.sectionLabel}</span>
          <h2 className="section-title">{section.title}</h2>
          <p className="section-subtitle">{section.subtitle}</p>
        </Reveal>

        <div className="problem-solution__grid">
          <Reveal direction="left" delay={0.05}>
            <motion.article
              className="problem-solution__card problem-solution__card--pain"
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
            >
              <figure className="problem-solution__figure">
                <img
                  src={siteImages.problema}
                  alt={section.painImageAlt}
                  width={600}
                  height={400}
                  loading="lazy"
                />
              </figure>
              <div className="problem-solution__body">
                <h3>{section.painTitle}</h3>
                <ul>
                  {section.painPoints.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          </Reveal>

          <Reveal direction="fade" delay={0.15}>
            <span className="problem-solution__connector" aria-hidden="true">
              →
            </span>
          </Reveal>

          <Reveal direction="right" delay={0.1}>
            <motion.article
              className="problem-solution__card problem-solution__card--solution"
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
            >
              <figure className="problem-solution__figure">
                <img
                  src={siteImages.solucion}
                  alt={section.solutionImageAlt}
                  width={600}
                  height={400}
                  loading="lazy"
                />
              </figure>
              <div className="problem-solution__body">
                <h3>{section.solutionTitle}</h3>
                <ul>
                  {section.solutions.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

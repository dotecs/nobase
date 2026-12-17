import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiBookOpen, FiCalendar, FiCheckCircle, FiCheckSquare, FiHelpCircle, FiMessageCircle, FiRefreshCw, FiVideo } from 'react-icons/fi';
import type { transferLanding } from '@/content/courses/transfer-math';
import { contact } from '@/content/contact';
import { getPricingContent } from '@/content/pricing';
import type { Cohort, Course } from '@/lib/database.types';
import PricingPlans from '@/components/pricing/PricingPlans';
import LandingActions from './LandingActions';
import styles from './TrainingLanding.module.css';
import local from './TransferLanding.module.css';
import glass from '@/styles/glass.module.css';
import scene from '@/components/home/Scene.module.css';

type Content = typeof transferLanding;
function Heading({ lines, children }: { lines: string[]; children?: ReactNode }) {
  return <div className={styles.heading}>
    <h2>{lines.map((line, i) => <span key={line} className={i ? styles.blue : undefined}>{line}</span>)}</h2>
    {children}
  </div>;
}
function Actions({ content }: { content: Content }) {
  return <div className={styles.actions}>
    <Link className={styles.primary} href={content.links.pricing}>{content.cta.primary}<span aria-hidden="true">›</span></Link>
    <Link className={styles.secondary} href={content.links.free}>{content.cta.free}<span aria-hidden="true">›</span></Link>
  </div>;
}
function Section({ id, children, backdrop = false }: { id: string; children: ReactNode; backdrop?: boolean }) {
  return <section id={id} className={`${styles.section} ${backdrop ? `${styles.sceneSection} ${scene.backdrop}` : ''}`}>
    <div className={styles.container}>{children}</div>
  </section>;
}

export default function TransferLanding({ content: c, course, cohorts, enrolledIds, isLoggedIn, preview = false }: {
  content: Content; course: Course; cohorts: Cohort[]; enrolledIds: string[]; isLoggedIn: boolean; preview?: boolean;
}) {
  const evidenceIcons = [FiBookOpen, FiVideo, FiCalendar];
  const learningIcons = [FiBookOpen, FiRefreshCw, FiCheckSquare];
  const supportIcons = [FiCalendar, FiVideo, FiMessageCircle];
  const instructor = c.instructor;
  return <main className={`${styles.page} ${local.page}`} style={{ '--landing-background': `url("${c.background}")` } as CSSProperties}>
    <section id="top" className={`${styles.section} ${styles.hero}`}>
      <div className={styles.container}>
        <div className={local.heroCopy}>
          <p className={styles.eyebrow}>{c.hero.eyebrow}</p>
          <h1>{c.hero.title.map((line, i) => <span key={line} className={i ? styles.blue : undefined}>{line}</span>)}</h1>
          <p className={styles.copy}>{c.hero.description.map(line => <span key={line}>{line}</span>)}</p>
          <Actions content={c} />
        </div>
        <div className={styles.three}>{c.hero.evidence.map((item, i) => {
          const Icon = evidenceIcons[i];
          return <div className={styles.evidence} key={item.title}><Icon aria-hidden="true" /><div><h3>{item.title}</h3><p>{item.text}</p></div></div>;
        })}</div>
      </div>
    </section>

    <Section id="overview">
      <Heading lines={c.overview.title} />
      <div className={`${styles.chips} ${local.chips}`}>{c.overview.questions.map(q => <p key={q}><FiHelpCircle aria-hidden="true" />{q}</p>)}</div>
      <p className={styles.copy}>{c.overview.description}</p>
      <h3 className={styles.subheading}>{c.overview.subtitle}</h3>
      <div className={styles.four}>{c.overview.audience.map(text => <article className={styles.card} key={text}><FiCheckCircle aria-hidden="true" /><h3>{text}</h3></article>)}</div>
      <p className={styles.strip}>{c.overview.strip}</p>
    </Section>

    <Section id="curriculum">
      <p className={styles.eyebrow}>{c.curriculum.eyebrow}</p>
      <Heading lines={c.curriculum.title}><p>{c.curriculum.description}</p></Heading>
      <table className={local.subjects}>
        <thead><tr>{c.curriculum.columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{c.curriculum.subjects.map(subject => <tr key={subject.order} className={subject.available ? local.available : undefined}>
          <td>{subject.order}</td><th scope="row">{subject.name}</th><td><span className={subject.available ? local.status : undefined}>{subject.status}</span></td>
        </tr>)}</tbody>
      </table>
      <div className={`${styles.actions} ${local.subjectsAction}`}><Link className={styles.secondary} href={c.links.subjects}>{c.cta.subjects}<span aria-hidden="true">›</span></Link></div>
      <div className={`${styles.three} ${styles.steps}`}>{c.curriculum.steps.map((item, i) => {
        const Icon = learningIcons[i];
        return <article className={styles.card} key={item.title}><Icon aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></article>;
      })}</div>
      <p className={styles.note}>{c.curriculum.note}</p>
    </Section>

    <Section id="abilities">
      <Heading lines={c.abilities.title}><p>{c.abilities.description}</p></Heading>
      <div className={styles.two}>{c.abilities.items.map(item => <article className={styles.card} key={item.id}>
        <h3>{item.subject}</h3><p className={local.ability}><FiCheckCircle aria-hidden="true" />{item.text}</p>
      </article>)}</div>
    </Section>

    <Section id="support" backdrop>
      <Heading lines={c.support.title}><p>{c.support.description.map(line => <span key={line}>{line}</span>)}</p></Heading>
      <div className={styles.two}>
        <ol className={styles.supportSteps}>{c.support.steps.map((item, i) => {
          const Icon = supportIcons[i];
          return <li className={styles.evidence} key={item.title}><Icon aria-hidden="true" /><div><h3>{item.title}</h3><p>{item.text}</p></div></li>;
        })}</ol>
        <Image className={styles.illustration} src={c.support.asset} alt="" width={1000} height={667} sizes="(max-width: 700px) 90vw, 45vw" />
      </div>
      <div className={styles.two}>{c.support.plans.map((plan, i) => <article key={plan.title} className={`${styles.card} ${styles.glassCard} ${i ? glass.glassFlat : glass.glass}`}>
        <Image src={plan.icon} width={72} height={72} alt="" /><h3>{plan.title}</h3><p>{plan.text}</p>
      </article>)}</div>
      <div className={styles.actions}><Link className={styles.secondary} href={c.links.compare}>{c.cta.compare}<span aria-hidden="true">›</span></Link></div>
      <p className={styles.note}>{c.support.note}</p>
    </Section>

    <Section id="instructor" backdrop>
      <Heading lines={instructor.title} />
      <article className={`${styles.card} ${styles.instructor} ${styles.glassCard} ${glass.glass}`}>
        <div className={styles.portrait}><Image src={instructor.asset} alt={instructor.alt} width={480} height={480} sizes="(max-width: 700px) 160px, 240px" /></div>
        <div><h3>{instructor.name}</h3><p>{instructor.education}</p><p>{instructor.credentials}</p><p>{instructor.description}</p></div>
      </article>
    </Section>

    <Section id="value">
      <Heading lines={c.value.title} />
      <div className={styles.three}>{c.value.items.map(item => <article className={styles.card} key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      <p className={styles.note}>{c.value.note}</p>
    </Section>

    <Section id="plans">
      <Heading lines={c.plans.title}><p>{c.plans.description}</p></Heading>
      <PricingPlans course={course} cohorts={cohorts} enrolledIds={enrolledIds} content={getPricingContent(course.slug)} isLoggedIn={isLoggedIn} preview={preview} />
    </Section>

    <Section id="faq">
      <Heading lines={c.faq.title} />
      <div className={styles.faq}>{c.faq.items.map((item, i) => <details name="transfer-faq" key={item.q} open={i === 0}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
      <div className={styles.closing}><div><Heading lines={c.faq.closing}><p>{c.faq.description}</p></Heading><Actions content={c} /></div></div>
    </Section>
    <LandingActions primary={{ href: c.links.pricing, label: c.cta.primary }} talk={{ href: contact.href, label: contact.floatingLabel }} />
  </main>;
}

'use client';
import { useEffect,useRef } from 'react';
import styles from './subject.module.css';
export function SubjectJourney({children}:{children:React.ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const element=root.current;if(!element)return;
  const sections=element.querySelectorAll<HTMLElement>('[data-scene]');
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.setAttribute('data-visible','true');observer.unobserve(entry.target);}});},{threshold:.08});
  sections.forEach(section=>observer.observe(section));
  element.setAttribute('data-enhanced','true');
  return()=>observer.disconnect();
 },[]);
 return <div ref={root} className={styles.journey}>{children}</div>;
}

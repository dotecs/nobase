import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {LessonThumbnail,thumbCrop,thumbTitleSize} from '@/components/learn/lesson/LessonThumbnail';
import {CourseSidebar} from '@/components/studio/CourseSidebar';
import {studioDemo} from './studio-demo';
import type {LessonRoute} from './route';

const thumb={cover:'/learn/professors/rio/cover-v1.webp',professor:'리오 벨렌',subject:'기본 함수'};

describe('강의 썸네일 포맷',()=>{
 it('커버 위에 시리즈 표시와 굵은 제목을 얹는다',()=>{
  const html=renderToStaticMarkup(<LessonThumbnail lessonId="rm-21" title="일차함수" thumb={thumb}/>);
  for(const text of ['data-lesson-thumb="rm-21"','data-cover="true"','cover-v1.webp','기본 함수','일차함수','aria-hidden="true"'])expect(html).toContain(text);
 });
 it('표시를 따로 주면 과목 이름 대신 쓰고, 상태는 오른쪽 아래에 적는다',()=>{
  const html=renderToStaticMarkup(<LessonThumbnail lessonId="rm-21" title="일차함수" thumb={thumb} badge="21강" state="done" meta="4:53"/>);
  expect(html).toContain('21강');expect(html).not.toContain('기본 함수');expect(html).toContain('완료');expect(html).not.toContain('4:53');
  expect(renderToStaticMarkup(<LessonThumbnail lessonId="a" title="t" state="soon"/>)).toContain('준비 중');
 });
 it('커버가 없어도 같은 배치로 그린다',()=>{
  const html=renderToStaticMarkup(<LessonThumbnail lessonId="x" title="커버 없는 강의"/>);
  expect(html).toContain('data-cover="false"');expect(html).toContain('커버 없는 강의');expect(html).not.toContain('<img');
 });
 it('대단원 그림이 있으면 커버 대신 쓰고, 자르지 않는다',()=>{
  const html=renderToStaticMarkup(<LessonThumbnail lessonId="rm-21" title="일차함수" thumb={{...thumb,unit:'/learn/units/func-01-v1.webp'}}/>);
  expect(html).toContain('data-art="unit"');expect(html).toContain('func-01-v1.webp');expect(html).not.toContain('cover-v1.webp');expect(html).not.toContain('scale(');
 });
 it('강의마다 커버를 자르는 자리가 다르고, 같은 강의는 늘 같다',()=>{
  expect(thumbCrop('rm-21')).toEqual(thumbCrop('rm-21'));
  const crops=new Set(['rm-01','rm-02','rm-03','rm-04','rm-05','rm-06'].map(id=>JSON.stringify(thumbCrop(id))));expect(crops.size).toBeGreaterThan(4);
  for(const id of ['a','rm-21','func-02-06']){const crop=thumbCrop(id);expect(crop.x).toBeGreaterThanOrEqual(0);expect(crop.x).toBeLessThanOrEqual(100);expect(crop.zoom).toBeGreaterThanOrEqual(1.3);expect(crop.zoom).toBeLessThanOrEqual(1.8);}
 });
 it('제목이 짧을수록 글자를 키운다',()=>{
  expect([thumbTitleSize('로그'),thumbTitleSize('축과 최대·최소'),thumbTitleSize('절댓값과 기호 없애기'),thumbTitleSize('문제풀이: 포물선과 직선이 만나지 않을 조건')]).toEqual(['xl','lg','md','sm']);
 });
 it('색을 직접 적지 않고 토큰만 쓴다',()=>{expect(readFileSync('components/learn/lesson/thumbnail.module.css','utf8')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
});

describe('강의 목록에 쓰기',()=>{
 it('추천 카드는 썸네일 + 제목·교수·이유로 그린다',()=>{
  const route:LessonRoute={personal:true,goal:null,gains:[],skipped:[{lessonId:'rm-04',title:'건너뛴 강의',thumb}],
   cards:[{lessonId:'rm-02',title:'부등식의 기초',abilities:['부등식 풀기'],reason:{kind:'repair',text:'전에 막혔던 곳이에요. 이것부터 다시 잡아요'},available:true,thumb},{lessonId:'rm-03',title:'절댓값 방정식',abilities:[],reason:{kind:'goal',text:'목표까지 가는 길에 꼭 필요해요'},available:false}]};
  const html=renderToStaticMarkup(<CourseSidebar lesson={studioDemo} route={route}/>);
  expect((html.match(/data-lesson-thumb=/g)??[])).toHaveLength(3);expect(html).toContain('리오 벨렌');expect(html).toContain('이것부터 다시 잡아요');
  expect(html).toContain('data-lesson-thumb="rm-03" data-state="soon"');expect(html).toContain('data-lesson-thumb="rm-04" data-state="done"');
 });
 it('무료 강의 목록도 같은 썸네일을 쓴다',()=>{
  const source=readFileSync('app/(main)/free/page.tsx','utf8');expect(source).toContain('LessonThumbnail');expect(source).toContain('lessonThumbs');
 });
});

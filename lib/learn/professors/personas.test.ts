import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import master from '../../../content/curricula/master.json';
import {personaBodySchema,personaToBody,professorRowSchema,rowToPersona,rowToProfessor} from './personas';
import {professorRowsFixture} from './fixture';

const migration=readFileSync('supabase/migrations/067_learn_professors.sql','utf8');
it('seeds eight valid personas, one per core subject',()=>{
 const bodies=[...migration.matchAll(/\$j\$([\s\S]*?)\$j\$/g)].map(match=>JSON.parse(match[1]));
 expect(bodies).toHaveLength(8);
 for(const body of bodies)expect(personaBodySchema.safeParse(body).success).toBe(true);
 const subjects=[...migration.matchAll(/^\('([a-z]+)','([a-z]+)',/gm)].map(match=>match[2]).sort();
 expect(subjects).toEqual(master.subjects.filter(subject=>!subject.optional).map(subject=>subject.id).sort());
});
it('round-trips a row through the admin edit shape',()=>{
 const row=professorRowsFixture()[0],persona=rowToPersona(row);
 expect(persona).toMatchObject({id:'maren',name:'마렌 토브',registered:true,gender:'female'});
 expect(personaToBody(persona)).toEqual(row.persona);
});
it('turns a row into the registry shape without empty assets',()=>{
 expect(rowToProfessor(professorRowsFixture()[0])).toEqual({id:'maren',name:'마렌 토브',subject_ids:['basic'],intro:'첫 줄부터'});
});
it('rejects a row with an unknown gender',()=>{
 const row=professorRowsFixture()[0];
 expect(professorRowSchema.safeParse({...row,persona:{...row.persona,gender:'other'}}).success).toBe(false);
});

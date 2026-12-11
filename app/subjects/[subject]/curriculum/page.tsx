import { notFound,redirect } from 'next/navigation';
import { subjectPanel } from '@/lib/learn/subjects';
export default async function CurriculumPage({params}:{params:Promise<{subject:string}>}){
 const {subject}=await params;if(!subjectPanel(subject))notFound();
 redirect('/subjects/'+subject+'#abilities');
}


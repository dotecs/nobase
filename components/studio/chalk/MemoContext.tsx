'use client';
import {createContext,useContext} from 'react';
/** 손글씨에서 개념 카드를 여는 길. 강의 화면(StudioViewer)이 넣어 준다. 없으면 손글씨는 눌리지 않는다. */
export const MemoConceptContext=createContext<((conceptId:string)=>void)|undefined>(undefined);
export const useMemoConcept=()=>useContext(MemoConceptContext);

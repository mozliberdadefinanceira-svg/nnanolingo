import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClassOneLesson } from '@/components/ClassOneLesson';
import { LEVELS } from '@/lib/content';
import * as speech from '@/lib/speech';
vi.mock('@/components/ClassOneRepetition', async () => {
  const {useEffect}=await import('react');
  return {ClassOneRepetition:({onEnd}:{onEnd:()=>void})=>{useEffect(()=>onEnd(),[]);return null;}};
});
beforeEach(()=>{
 localStorage.clear();
 vi.spyOn(speech,'speakSequence').mockImplementation((_parts,callbacks)=>{queueMicrotask(()=>callbacks?.onEnd?.());return ()=>{};});
 vi.spyOn(speech,'speak').mockImplementation(()=>{});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe('short teaching groups',()=>{
 it('pauses Class 7 ordinals after three items without finishing or skipping the lesson',async()=>{
  const topic=LEVELS.find(l=>l.n===7)?.topics.find(t=>t.id==='7.4');if(!topic)throw new Error('Missing ordinals');
  const finish=vi.fn();render(<ClassOneLesson topic={topic} locale="mz" returning onFinish={finish}/>);
  fireEvent.click(screen.getByRole('button',{name:'Começar aula com voz'}));
  await screen.findByRole('heading',{name:'Um pequeno bloco de cada vez'});
  expect(finish).not.toHaveBeenCalled();
  expect(document.querySelector('[data-class-one-lesson]')).toHaveAttribute('data-phase','break');
  fireEvent.click(screen.getByRole('button',{name:'Continuar o próximo bloco'}));
  await screen.findByRole('heading',{name:'Um pequeno bloco de cada vez'});
  expect(finish).not.toHaveBeenCalled();
 });
});

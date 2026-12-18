// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/i18n';
import { Button } from '../src/ui/Button';
import { PredictPanel } from '../src/ui/PredictPanel';
import { Rako } from '../src/mascot';
import { PicturePad } from '../src/ui/PicturePad';
import { QUIZZES } from '../src/curriculum/quizzes';

afterEach(cleanup);

describe('shared UI', () => {
  it('Button fires onClick', () => {
    const fn = vi.fn();
    render(<Button onClick={fn}>Go</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(fn).toHaveBeenCalledOnce();
  });

  it('PicturePad completes after three taps', () => {
    const done = vi.fn();
    render(<PicturePad onComplete={done} />);
    const pics = screen.getAllByRole('button');
    fireEvent.click(pics[0]);
    fireEvent.click(pics[1]);
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(pics[2]);
    expect(done).toHaveBeenCalledWith(['0', '1', '2']);
  });

  it('PredictPanel reports whether the chosen option is correct', () => {
    const q = QUIZZES[0].questions[0];
    if (q.kind !== 'predict') throw new Error('expected predict question');
    const onAnswer = vi.fn();
    render(<PredictPanel spec={q.spec} predict={q.predict} onAnswer={onAnswer} />);
    const radios = screen.getAllByRole('radio');
    fireEvent.click(radios[q.predict.answer]);
    fireEvent.click(screen.getByRole('button', { name: /Periksa/i }));
    expect(onAnswer).toHaveBeenCalledWith(true, q.predict.answer);
  });

  it('Rako renders an svg without strokes', () => {
    const { container } = render(<Rako pose="wave" />);
    expect(container.querySelector('svg')).toBeTruthy();
    expect(container.innerHTML).not.toMatch(/stroke/);
  });
});

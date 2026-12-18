import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Cond, Expr, Program, Stmt } from '../engine/types';
import { BLOCK_COLORS } from '../blocks/theme';

/** Lightweight, read-only block rendering from an AST (used for hints, predict questions, quiz options). */
export function MiniBlocks({ program, compact = false }: { program: Program; compact?: boolean }) {
  const { t } = useTranslation();
  const expr = (e: Expr | undefined): string =>
    !e ? '0' : e.t === 'num' ? String(e.v) : e.t === 'var' ? t(`blocks.var.${e.name}`) : t('blocks.param');
  const cond = (c: Cond): string =>
    c.k === 'sensor' ? t(`blocks.sensor.${c.name}`) : `${t(`blocks.var.${c.v}`)} ${c.op} ${c.n}`;
  const fill = (tpl: string, ...a: string[]) => tpl.replace('%1', a[0] ?? '').replace('%2', a[1] ?? '');

  const row = (s: Stmt, i: number): ReactNode => {
    const wrap = (color: string, label: string, kids?: Stmt[], extra?: ReactNode) => (
      <li key={i} className="list-none">
        <div
          className={`rounded-2xl px-3 py-1 font-display font-semibold text-white ${compact ? 'text-xs' : 'text-sm'}`}
          style={{ background: color }}
        >
          {label}
        </div>
        {kids && (
          <ul
            className="m-0 ml-4 mt-1 flex flex-col gap-1 border-l-4 border-white/40 p-0 pl-2"
            style={{ borderColor: color }}
          >
            {kids.map(row)}
          </ul>
        )}
        {extra}
      </li>
    );
    switch (s.t) {
      case 'forward':
        return wrap(BLOCK_COLORS.move, t('blocks.forward'));
      case 'forwardN':
        return wrap(BLOCK_COLORS.move, fill(t('blocks.forwardN'), expr(s.n)));
      case 'left':
        return wrap(BLOCK_COLORS.move, t('blocks.left'));
      case 'right':
        return wrap(BLOCK_COLORS.move, t('blocks.right'));
      case 'collect':
        return wrap(BLOCK_COLORS.move, t('blocks.collect'));
      case 'repeat':
        return wrap(BLOCK_COLORS.loop, fill(t('blocks.repeat'), expr(s.n)), s.body);
      case 'untilNest':
        return wrap(BLOCK_COLORS.loop, t('blocks.untilNest'), s.body);
      case 'if':
        return wrap(
          BLOCK_COLORS.cond,
          fill(t('blocks.if'), cond(s.cond)),
          s.then,
          s.else ? <div className="mt-1">{wrap(BLOCK_COLORS.cond, t('blocks.else'), s.else)}</div> : null,
        );
      case 'fd':
        return wrap(BLOCK_COLORS.draw, fill(t('blocks.fd'), expr(s.n)));
      case 'turn':
        return wrap(BLOCK_COLORS.draw, fill(t('blocks.turn'), expr(s.n)));
      case 'color':
        return wrap(BLOCK_COLORS.draw, fill(t('blocks.color'), t(`blocks.colors.${s.c}`)));
      case 'pen':
        return wrap(BLOCK_COLORS.draw, s.down ? t('blocks.penDown') : t('blocks.penUp'));
      case 'def':
        return wrap(BLOCK_COLORS.fn, fill(s.param ? t('blocks.defP') : t('blocks.def'), s.name), s.body);
      case 'call':
        return wrap(
          BLOCK_COLORS.fn,
          s.arg ? fill(t('blocks.callP'), s.name, expr(s.arg)) : fill(t('blocks.call'), s.name),
        );
      case 'set':
        return wrap(BLOCK_COLORS.variable, fill(t('blocks.set'), t(`blocks.var.${s.v}`), expr(s.e)));
      case 'change':
        return wrap(BLOCK_COLORS.variable, fill(t('blocks.change'), t(`blocks.var.${s.v}`), expr(s.e)));
    }
  };
  return <ul className="m-0 flex flex-col gap-1 p-0">{program.map(row)}</ul>;
}

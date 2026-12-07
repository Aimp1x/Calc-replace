'use strict';

const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, neg: 3, '^': 4 };
const RIGHT_ASSOC = new Set(['^', 'neg']);

function tokenize(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/\d/.test(ch)) {
      const str = /^\d+(?:\.\d+)?/.exec(text.slice(i))[0];
      tokens.push({ type: 'num', value: Number(str) });
      i += str.length;
    } else if ('+-*/%^'.includes(ch)) {
      tokens.push({ type: 'op', op: ch });
      i++;
    } else if (ch === '(') {
      tokens.push({ type: 'lp' });
      i++;
    } else if (ch === ')') {
      tokens.push({ type: 'rp' });
      i++;
    } else {
      throw new Error(`Недопустимый символ «${ch}»`);
    }
  }
  return tokens;
}

function toRpn(tokens) {
  const output = [];
  const stack = [];
  let expectOperand = true;

  for (const t of tokens) {
    if (t.type === 'num') {
      if (!expectOperand) {
        throw new Error('Пропущен оператор');
      }
      output.push(t);
      expectOperand = false;
    } else if (t.type === 'lp') {
      if (!expectOperand) {
        throw new Error('Пропущен оператор перед «(»');
      }
      stack.push(t);
    } else if (t.type === 'rp') {
      if (expectOperand) {
        throw new Error('Ожидалось выражение перед «)»');
      }
      while (stack.length && stack[stack.length - 1].type !== 'lp') {
        output.push(stack.pop());
      }
      if (!stack.length) {
        throw new Error('Лишняя закрывающая скобка');
      }
      stack.pop();
    } else if (expectOperand) {
      
      if (t.op !== '-') {
        throw new Error(`Неожиданный оператор «${t.op}»`);
      }
      stack.push({ type: 'op', op: 'neg' });
    } else {
      while (stack.length) {
        const top = stack[stack.length - 1];
        if (top.type !== 'op') {
          break;
        }
        const higher =
          PRECEDENCE[top.op] > PRECEDENCE[t.op] ||
          (PRECEDENCE[top.op] === PRECEDENCE[t.op] && !RIGHT_ASSOC.has(t.op));
        if (!higher) {
          break;
        }
        output.push(stack.pop());
      }
      stack.push(t);
      expectOperand = true;
    }
  }

  if (expectOperand) {
    throw new Error('Выражение неполное');
  }
  while (stack.length) {
    const top = stack.pop();
    if (top.type === 'lp') {
      throw new Error('Не закрыта скобка');
    }
    output.push(top);
  }
  return output;
}

function evalRpn(rpn) {
  const stack = [];
  for (const t of rpn) {
    if (t.type === 'num') {
      stack.push(t.value);
    } else if (t.op === 'neg') {
      stack.push(-stack.pop());
    } else {
      const b = stack.pop();
      const a = stack.pop();
      if ((t.op === '/' || t.op === '%') && b === 0) {
        throw new Error('Деление на ноль');
      }
      const result = { '+': a + b, '-': a - b, '*': a * b, '/': a / b, '%': a % b, '^': a ** b }[t.op];
      if (!Number.isFinite(result)) {
        throw new Error('Результат не определён или слишком велик');
      }
      stack.push(result);
    }
  }
  return stack[0];
}

function format(value) {
  const rounded = Number(value.toPrecision(12));
  return String(rounded === 0 ? 0 : rounded);
}

function calculate(selected) {
  const tokens = tokenize(selected);
  if (tokens.length <= 1) {
    return null;
  }
  return format(evalRpn(toRpn(tokens)));
}

module.exports = { calculate, tokenize, toRpn, evalRpn, format };

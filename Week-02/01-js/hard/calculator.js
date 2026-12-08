class Calculator {
  constructor() { this.result = 0; }
  add(value) { this.result += this.#number(value); return this; }
  subtract(value) { this.result -= this.#number(value); return this; }
  multiply(value) { this.result *= this.#number(value); return this; }
  divide(value) { const n = this.#number(value); if (n === 0) throw new Error('Division by zero'); this.result /= n; return this; }
  clear() { this.result = 0; return this; }
  getResult() { return this.result; }
  #number(value) { if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Invalid number'); return value; }
  calculate(expression) {
    if (typeof expression !== 'string' || !expression.trim()) throw new Error('Invalid expression');
    const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/]|\s+|./g) || [];
    const filtered = tokens.filter(token => !/^\s+$/.test(token));
    if (filtered.join('') !== expression.replace(/\s+/g, '')) throw new Error('Invalid expression');
    let index = 0;
    const parsePrimary = () => {
      const token = filtered[index++];
      if (token === '+' || token === '-') { const value = parsePrimary(); return token === '-' ? -value : value; }
      if (token === '(') { const value = parseExpression(); if (filtered[index++] !== ')') throw new Error('Mismatched parentheses'); return value; }
      if (!token || !/^\d+(?:\.\d+)?$/.test(token)) throw new Error('Invalid expression');
      return Number(token);
    };
    const parseTerm = () => {
      let value = parsePrimary();
      while (filtered[index] === '*' || filtered[index] === '/') {
        const operator = filtered[index++]; const right = parsePrimary();
        if (operator === '/' && right === 0) throw new Error('Division by zero');
        value = operator === '*' ? value * right : value / right;
      }
      return value;
    };
    const parseExpression = () => {
      let value = parseTerm();
      while (filtered[index] === '+' || filtered[index] === '-') {
        const operator = filtered[index++]; const right = parseTerm();
        value = operator === '+' ? value + right : value - right;
      }
      return value;
    };
    const value = parseExpression();
    if (index !== filtered.length || !Number.isFinite(value)) throw new Error('Invalid expression');
    this.result = value;
    return this.result;
  }
}
module.exports = Calculator;

// グラフ描画用の式パーサとサンプリング。
// eval() / Function() は使わず、字句解析＋再帰下降パーサで安全に評価する。
// 三角関数はラジアン（RAD）固定。電卓本体の DEG/RAD 設定とは連動しない。

export type AstNode =
  | { type: "number"; value: number }
  | { type: "variable" }
  | { type: "unary"; op: "-"; operand: AstNode }
  | { type: "binary"; op: "+" | "-" | "*" | "/" | "^"; left: AstNode; right: AstNode }
  | { type: "call"; name: string; arg: AstNode };

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  // log は常用対数（電卓の log と同じ）、ln は自然対数
  log: Math.log10,
  ln: Math.log,
  sqrt: Math.sqrt,
  exp: Math.exp,
  abs: Math.abs,
};

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

type Token =
  | { type: "number"; value: number }
  | { type: "ident"; name: string }
  | { type: "op"; value: "+" | "-" | "*" | "/" | "^" | "(" | ")" };

const tokenize = (input: string): Token[] => {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === " " || ch === "\t") {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let dotSeen = false;
      while (j < input.length && /[0-9.]/.test(input[j])) {
        if (input[j] === ".") {
          if (dotSeen) throw new Error("数値の形式が正しくありません");
          dotSeen = true;
        }
        j += 1;
      }
      const value = Number(input.slice(i, j));
      if (Number.isNaN(value)) throw new Error("数値の形式が正しくありません");
      tokens.push({ type: "number", value });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < input.length && /[a-zA-Z]/.test(input[j])) j += 1;
      tokens.push({ type: "ident", name: input.slice(i, j).toLowerCase() });
      i = j;
      continue;
    }
    if ("+-*/^()".includes(ch)) {
      tokens.push({ type: "op", value: ch as Token extends { value: infer V } ? V : never });
      i += 1;
      continue;
    }
    throw new Error(`使えない文字があります: ${ch}`);
  }
  return tokens;
};

class Parser {
  private pos = 0;

  constructor(private tokens: Token[]) {}

  parse(): AstNode {
    if (this.tokens.length === 0) throw new Error("式が空です");
    const node = this.parseExpression();
    if (this.pos < this.tokens.length) {
      throw new Error("式の末尾に解釈できない部分があります");
    }
    return node;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consumeOp(value: string): boolean {
    const t = this.peek();
    if (t?.type === "op" && t.value === value) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  // 加減
  private parseExpression(): AstNode {
    let node = this.parseTerm();
    for (;;) {
      if (this.consumeOp("+")) {
        node = { type: "binary", op: "+", left: node, right: this.parseTerm() };
      } else if (this.consumeOp("-")) {
        node = { type: "binary", op: "-", left: node, right: this.parseTerm() };
      } else {
        return node;
      }
    }
  }

  // 乗除（暗黙の乗算 2x, 2(x+1), (x)(x) も扱う）
  private parseTerm(): AstNode {
    let node = this.parseUnary();
    for (;;) {
      if (this.consumeOp("*")) {
        node = { type: "binary", op: "*", left: node, right: this.parseUnary() };
      } else if (this.consumeOp("/")) {
        node = { type: "binary", op: "/", left: node, right: this.parseUnary() };
      } else if (this.startsPrimary()) {
        node = { type: "binary", op: "*", left: node, right: this.parseUnary() };
      } else {
        return node;
      }
    }
  }

  private startsPrimary(): boolean {
    const t = this.peek();
    return (
      t?.type === "number" ||
      t?.type === "ident" ||
      (t?.type === "op" && t.value === "(")
    );
  }

  private parseUnary(): AstNode {
    if (this.consumeOp("-")) {
      return { type: "unary", op: "-", operand: this.parseUnary() };
    }
    if (this.consumeOp("+")) {
      return this.parseUnary();
    }
    return this.parsePower();
  }

  // 累乗（右結合。2^-2 のように指数側の符号も許す）
  private parsePower(): AstNode {
    const base = this.parsePrimary();
    if (this.consumeOp("^")) {
      return { type: "binary", op: "^", left: base, right: this.parseUnary() };
    }
    return base;
  }

  private parsePrimary(): AstNode {
    const t = this.peek();
    if (!t) throw new Error("式が途中で終わっています");
    if (t.type === "number") {
      this.pos += 1;
      return { type: "number", value: t.value };
    }
    if (t.type === "op" && t.value === "(") {
      this.pos += 1;
      const node = this.parseExpression();
      if (!this.consumeOp(")")) throw new Error("閉じ括弧がありません");
      return node;
    }
    if (t.type === "ident") {
      this.pos += 1;
      const name = t.name;
      if (name === "x") return { type: "variable" };
      if (name in CONSTANTS) return { type: "number", value: CONSTANTS[name] };
      if (name in FUNCTIONS) {
        if (!this.consumeOp("(")) {
          throw new Error(`関数 ${name} の後には ( が必要です`);
        }
        const arg = this.parseExpression();
        if (!this.consumeOp(")")) throw new Error("閉じ括弧がありません");
        return { type: "call", name, arg };
      }
      throw new Error(`未知の名前です: ${name}`);
    }
    throw new Error("式の形式が正しくありません");
  }
}

/** 式文字列を AST にパースする。不正な式では Error を投げる */
export const parseGraphExpression = (input: string): AstNode => {
  return new Parser(tokenize(input)).parse();
};

export const evaluateAst = (node: AstNode, x: number): number => {
  switch (node.type) {
    case "number":
      return node.value;
    case "variable":
      return x;
    case "unary":
      return -evaluateAst(node.operand, x);
    case "call":
      return FUNCTIONS[node.name](evaluateAst(node.arg, x));
    case "binary": {
      const l = evaluateAst(node.left, x);
      const r = evaluateAst(node.right, x);
      switch (node.op) {
        case "+":
          return l + r;
        case "-":
          return l - r;
        case "*":
          return l * r;
        case "/":
          return l / r;
        case "^":
          return Math.pow(l, r);
      }
    }
  }
};

/** 式文字列を x の値で評価する（テスト・単発評価用） */
export const evaluateGraphExpression = (input: string, x: number): number => {
  return evaluateAst(parseGraphExpression(input), x);
};

export type GraphPoint = { x: number; y: number };

export const DEFAULT_SAMPLE_COUNT = 200;

/**
 * xMin〜xMax を count 分割してサンプリングする。
 * y が NaN / ±Infinity の点は null にし、描画側で線を切れるようにする。
 */
export const sampleGraph = (
  ast: AstNode,
  xMin: number,
  xMax: number,
  count: number = DEFAULT_SAMPLE_COUNT
): (GraphPoint | null)[] => {
  if (!Number.isFinite(xMin) || !Number.isFinite(xMax) || xMin >= xMax) {
    throw new Error("x の範囲が正しくありません");
  }
  if (!Number.isInteger(count) || count < 2) {
    throw new Error("サンプリング点数が正しくありません");
  }
  const points: (GraphPoint | null)[] = [];
  for (let i = 0; i < count; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / (count - 1);
    const y = evaluateAst(ast, x);
    points.push(Number.isFinite(y) ? { x, y } : null);
  }
  return points;
};

/** null を区切りに、連続した点のまとまり（線分）へ分ける */
export const buildGraphSegments = (
  points: (GraphPoint | null)[]
): GraphPoint[][] => {
  const segments: GraphPoint[][] = [];
  let current: GraphPoint[] = [];
  for (const p of points) {
    if (p) {
      current.push(p);
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length > 0) segments.push(current);
  return segments;
};

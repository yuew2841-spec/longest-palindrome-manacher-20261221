// Longest palindromic substring length, one answer per input line.
//
// Contract (make.fun grader): the single test file is /input/<id>.in and
// answers go to /output/<id>.out with the same id. Outside a container,
// grade-local passes those directories as MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR instead, so both are read with /input and /output
// as fallbacks. Standard input is closed; standard output is not graded.
//
// Input: printable ASCII (codes 32-126), every line ends with LF,
// including the last; an empty line is a real line whose answer is 0,
// and nothing after the final LF is a line. Characters are compared
// exactly as written: case, spaces and punctuation all count.
//
// Algorithm: Manacher's algorithm in its two-array form (odd radii d1,
// even radii d2) over the raw bytes of each line. This is linear time
// per line and uses no sentinel characters, so lines containing ^, #
// or $ cannot confuse it.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Length of the longest palindromic substring of buf[start..end).
function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;

  let best = 1;

  // Odd-length palindromes: d1[i] = radius count around centre i,
  // so the palindrome spans [i - d1[i] + 1, i + d1[i]) and its
  // length is 2 * d1[i] - 1.
  const d1 = new Int32Array(n);
  let left = 0;
  let right = -1; // current rightmost odd palindrome is [left, right]
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }

  // The whole line is already an odd palindrome: nothing can beat it.
  if (best === n) return best;

  // Even-length palindromes: d2[i] = radius around the gap before i,
  // so the palindrome spans [i - d2[i], i + d2[i]) and its length
  // is 2 * d2[i].
  const d2 = new Int32Array(n);
  left = 0;
  right = -1; // current rightmost even palindrome is [left, right]
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

function main(): void {
  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  if (names.length === 0) return;
  names.sort();
  const inName = names[0];
  const id = inName.slice(0, -".in".length);
  const data = readFileSync(join(inputDir, inName));

  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // LF terminates a line; an empty line has lineStart === i.
      answers.push(String(longestPalindrome(data, lineStart, i)));
      lineStart = i + 1;
    }
  }
  // Per the contract the file ends with LF, so lineStart === data.length
  // here and there is no extra line. If a final line somehow lacks its
  // LF, still answer it rather than dropping it.
  if (lineStart < data.length) {
    answers.push(String(longestPalindrome(data, lineStart, data.length)));
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, id + ".out"),
    answers.length === 0 ? "" : answers.join("\n") + "\n",
  );
}

main();

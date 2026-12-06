const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dictionaryDir = path.join(root, 'vendor', 'opencc');

function dictionary(name) {
  return fs.readFileSync(path.join(dictionaryDir, name), 'utf8').trimEnd().split(/\r?\n/).map(line => {
    const [original, choices] = line.split('\t');
    return [original, choices.split(' ')[0]];
  });
}

function createSimplifier(characters, phrases) {
  const points = Array.from(characters);
  const characterMap = new Map();
  for (let i = 0; i < points.length; i += 2) characterMap.set(points[i], points[i + 1]);

  const byFirstCharacter = new Map();
  for (const [source, target] of phrases) {
    const first = String.fromCodePoint(source.codePointAt(0));
    if (!byFirstCharacter.has(first)) byFirstCharacter.set(first, []);
    byFirstCharacter.get(first).push([source, target]);
  }
  for (const candidates of byFirstCharacter.values()) candidates.sort((a, b) => b[0].length - a[0].length);

  return function simplify(text) {
    let result = '';
    for (let index = 0; index < text.length;) {
      const character = String.fromCodePoint(text.codePointAt(index));
      const phrase = byFirstCharacter.get(character)?.find(([source]) => text.startsWith(source, index));
      if (phrase) {
        result += phrase[1];
        index += phrase[0].length;
      } else {
        result += characterMap.get(character) ?? character;
        index += character.length;
      }
    }
    return result;
  };
}

const characters = dictionary('TSCharacters.txt');
if (characters.some(pair => pair.some(text => Array.from(text).length !== 1))) {
  throw new Error('Expected one code point per entry in the OpenCC character table');
}
const characterPairs = characters.flat().join('');
const phrases = dictionary('TSPhrases.txt');
const license = fs.readFileSync(path.join(dictionaryDir, 'LICENSE'), 'utf8');
const [input = 'timedtext.js', output = 'timedtext-simplified.js'] = process.argv.slice(2);
const main = fs.readFileSync(path.resolve(root, input), 'utf8');
const bundle = `/* Includes OpenCC ver.1.1.9 TSCharacters and TSPhrases, compiled for this script.
https://github.com/BYVoid/OpenCC/tree/ver.1.1.9
${license}
*/
(function () {
  const simplifyCaptionText = (${createSimplifier.toString()})(${JSON.stringify(characterPairs)}, ${JSON.stringify(phrases)});
${main}
})();
`;

fs.writeFileSync(path.resolve(root, output), bundle);

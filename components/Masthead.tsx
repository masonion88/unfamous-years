/**
 * The cut-out masthead (DESIGN.md, Components > Masthead). Each letter is its
 * own box; boxes alternate light and ink, restarting light at each word, and
 * the Y is the page's one red accent. Each word is a nowrap unit, so a line
 * can only break between "Unfamous" and "Years". The tilts are a fixed
 * sequence in app/components.css, never random.
 */
const WORDS = ["Unfamous", "Years"];

function letterClass(word: number, letter: number): string {
  if (word === 1 && letter === 0) return "masthead-letter masthead-letter-accent";
  return letter % 2 === 0 ? "masthead-letter" : "masthead-letter masthead-letter-inverse";
}

export function Masthead() {
  return (
    <h1 className="masthead">
      <span className="visually-hidden">Unfamous Years</span>
      <span className="masthead-words" aria-hidden="true">
        {WORDS.map((word, w) => (
          <span key={word} className="masthead-word">
            {[...word].map((letter, l) => (
              <span key={l} className={letterClass(w, l)}>
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}

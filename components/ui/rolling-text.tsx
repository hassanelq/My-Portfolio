// Renders a formatted value so that each digit rolls in when it changes, like a ticker.
// Every character gets a key made of its position counted from the right and its value:
// when a digit changes, only that character remounts, and its CSS entrance animation
// (.roll-digit in app/motion.css) plays. The element's text is exactly `text`, so screen
// readers, copy-paste and text queries see the plain value.
export function RollingText({ text }: { text: string }) {
  const chars = Array.from(text);
  return (
    <>
      {chars.map((char, i) => {
        const key = `${chars.length - i}:${char}`;
        return /\d/.test(char) ? (
          <span key={key} className="roll-digit">
            {char}
          </span>
        ) : (
          <span key={key}>{char}</span>
        );
      })}
    </>
  );
}
